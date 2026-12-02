import {NextRequest,NextResponse} from "next/server";
import {cookies} from "next/headers";
import type Stripe from "stripe";
import crypto from "node:crypto";
import {checkoutEnabled,checkoutMode,manualProcurementEnabled,manualProcurementProduct,manualShippingFor,pricedCheckout,revalidateProduct,resolveShipping,type CheckoutProduct,type Region} from "@/lib/commerce/checkout";
import {etsyProductPrice} from "@/lib/commerce/etsy-pricing";
import {stripeClient} from "@/lib/commerce/stripe";
import {convertMoney,countryCurrency} from "@/lib/commerce/currency";

export const runtime="nodejs";
export const maxDuration=60;

type CartItem=Partial<CheckoutProduct>&{productId?:string;quantity?:number;supplierPrice?:number;variantLabel?:string};
type PaymentPreference="now"|"klarna";

function normalizeCartProduct(raw:CartItem):CheckoutProduct{
 const id=String(raw.id||raw.productId||"").trim();
 return{
  ...raw,
  id,
  title:String(raw.title||"").trim(),
  price:Number(raw.price),
  currency:String(raw.currency||"EUR").trim().toUpperCase(),
  url:String(raw.url||"").trim(),
  variantId:raw.variantId?String(raw.variantId):undefined,
 } as CheckoutProduct;
}

export async function POST(req:NextRequest){
 try{
  if(!checkoutEnabled())throw new Error("CHECKOUT_DISABLED");
  const body=await req.json() as {items?:CartItem[];region?:Region;paymentPreference?:PaymentPreference},items=Array.isArray(body.items)?body.items:[],region=body.region,paymentPreference:PaymentPreference=body.paymentPreference==="klarna"?"klarna":"now";
  if(!items.length)throw new Error("BAG_EMPTY");
  if(items.length>20)throw new Error("TOO_MANY_BAG_ITEMS");
  if(!region?.country)throw new Error("REGION_REQUIRED");
  
  const currency=countryCurrency(region.country);
  const prepared=[] as Array<{product:CheckoutProduct;quantity:number;customerPrice:number;shipping:{amount:number;currency:string;country:string;source?:string};variantLabel?:string;sourceCurrency:string}>;
  for(const raw of items){
   if(String(raw.source||"")==="shopify-global-catalog"){
    const id=String(raw.id||raw.productId||""),title=String(raw.title||"").trim().slice(0,240),quantity=Math.max(1,Math.min(10,Math.floor(Number(raw.quantity)||1)));
    if(!id||!title)throw new Error("INVALID_PRODUCT");
    const origin=process.env.NEXT_PUBLIC_APP_URL||"https://ynotworld.app";
    const lookup=new URL("/api/catalog",origin);lookup.search=new URLSearchParams({q:title,country:region.country,source:"shopify"}).toString();
    const response=await fetch(lookup,{cache:"no-store",signal:AbortSignal.timeout(30000)});if(!response.ok)throw new Error("CATALOG_TEMPORARILY_UNAVAILABLE");
    const data=await response.json(),found=(Array.isArray(data.products)?data.products:[]).find((p:any)=>String(p.id)===id);
    if(!found)throw new Error("PRODUCT_NOT_AVAILABLE_FOR_DESTINATION");
    const variant=raw.variantId?(Array.isArray(found.variants)?found.variants:[]).find((v:any)=>String(v.id)===String(raw.variantId)&&v.available!==false):null;
    if(raw.variantId&&!variant)throw new Error("VARIANT_NOT_AVAILABLE");
    const selected=variant||found,sourceCurrency=String(selected.currency||found.currency||"EUR").toUpperCase(),retail=Number(selected.retailPrice??selected.price),cost=Number(selected.supplierPrice??found.supplierPrice);
    if(!Number.isFinite(retail)||retail<=0||!Number.isFinite(cost)||cost<=0||retail<=cost)throw new Error("PRODUCT_PRICE_NOT_VERIFIED");
    const product=manualProcurementProduct({id,title:String(found.title),brand:found.brand,price:cost,currency:sourceCurrency,url:String(selected.url||found.url),image:selected.image||found.image,source:"shopify-global-catalog",variantId:variant?String(variant.id):undefined,category:raw.category});
    const customerPrice=await convertMoney(retail,sourceCurrency,currency);

    // YNOT handles procurement and delivery; no unverified shipping surcharge is charged.
    prepared.push({product,quantity,customerPrice,shipping:{amount:0,currency,country:region.country,source:"operator"},variantLabel:variant?String(variant.label||""):undefined,sourceCurrency});continue;
   }
   const input=normalizeCartProduct(raw),quantity=Math.max(1,Math.min(10,Math.floor(Number(raw.quantity)||1))),operatorFlow=checkoutMode(input).mode==="merchant";
   if(operatorFlow&&!manualProcurementEnabled())throw new Error("MERCHANT_CHECKOUT_ONLY");
   const product=operatorFlow?manualProcurementProduct(input):await revalidateProduct(input),base=pricedCheckout(product),isEtsy=String(product.source||"").toLowerCase()==="etsy",etsy=isEtsy?etsyProductPrice(product.price):null,rawCustomerPrice=etsy?.ynotProductPrice??base.luminaPrice;
   if(!operatorFlow&&!isEtsy&&base.state!=="buy-with-lumina")throw new Error("PRODUCT_NOT_AVAILABLE_FOR_YNOT_CHECKOUT");
   const shippingRaw=operatorFlow?manualShippingFor(product,region):await resolveShipping(product,region),sourceCurrency=String(product.currency||raw.currency||"EUR").toUpperCase(),shippingCurrency=String(shippingRaw.currency||sourceCurrency).toUpperCase();
   const [customerPrice,shippingAmount]=await Promise.all([convertMoney(rawCustomerPrice,sourceCurrency,currency),convertMoney(Number(shippingRaw.amount||0),shippingCurrency,currency)]);
   const shipping={...shippingRaw,amount:shippingAmount,currency};
   prepared.push({product,quantity,customerPrice,shipping,variantLabel:raw.variantLabel,sourceCurrency});
  }
  const refreshed=prepared.map((p,i)=>({index:i,price:Math.round(p.customerPrice*100)/100,currency,quantity:p.quantity}));
  const changed=refreshed.some((p,i)=>!Number.isFinite(Number(items[i].price))||Math.round(Number(items[i].price)*100)!==Math.round(p.price*100)||String(items[i].currency||"EUR").toUpperCase()!==currency);
  if(changed)return NextResponse.json({error:"PRICE_UPDATED",items:refreshed,subtotal:Math.round(prepared.reduce((sum,p)=>sum+Math.round(p.customerPrice*100)*p.quantity,0))/100,shipping:Math.round(prepared.reduce((sum,p)=>sum+p.shipping.amount*p.quantity,0)*100)/100,currency},{status:409});
  const lineItems:Stripe.Checkout.SessionCreateParams.LineItem[]=prepared.map(({product,quantity,customerPrice,variantLabel})=>({quantity,price_data:{currency:currency.toLowerCase(),unit_amount:Math.round(customerPrice*100),product_data:{name:variantLabel?`${product.title} — ${variantLabel}`:product.title,images:product.image?[product.image]:undefined,metadata:{ynotProductId:product.id.slice(0,200),variantId:product.variantId||"",supplierUrl:product.url.slice(0,500),supplierPrice:String(product.price),supplierCurrency:product.currency}}}}));
  const shippingTotal=prepared.reduce((sum,item)=>sum+Number(item.shipping.amount||0)*item.quantity,0);
  if(shippingTotal>0)lineItems.push({quantity:1,price_data:{currency:currency.toLowerCase(),unit_amount:Math.round(shippingTotal*100),product_data:{name:`Shipping reserve to ${region.country}`}}});
  const subtotal=prepared.reduce((sum,item)=>sum+item.customerPrice*item.quantity,0),total=subtotal+shippingTotal,checkoutRef=crypto.randomUUID(),summary=prepared.map(item=>`${item.product.id}:${item.product.variantId||"default"}:${item.quantity}`).join("|").slice(0,430),jar=await cookies(),creatorId=jar.get("ynot-creator-id")?.value||"",creatorRef=jar.get("ynot-creator-ref")?.value||"",creatorProductId=jar.get("ynot-creator-product")?.value||"";
  const stripe=stripeClient(),origin=process.env.NEXT_PUBLIC_APP_URL||req.nextUrl.origin,suffix=crypto.randomBytes(12).toString("base64url").replace(/[^a-z]/gi,"").toLowerCase().padEnd(8,"x").slice(0,8),metadata={ynotFlow:"multi_item_manual_procurement",orderStatus:"awaiting_customer_authorization",itemCount:String(prepared.length),bagSummary:summary,checkoutRef,shippingCountry:region.country,checkoutCurrency:currency,total:String(Math.round(total*100)/100),subtotalCents:String(Math.round(subtotal*100)),creatorId,creatorRef,creatorProductId,paymentPreference};
  const sessionParams:Stripe.Checkout.SessionCreateParams={mode:"payment",integration_identifier:`ynot${suffix}`,line_items:lineItems,billing_address_collection:"required",shipping_address_collection:{allowed_countries:[region.country as any]},phone_number_collection:{enabled:true},payment_intent_data:{capture_method:"manual",metadata},success_url:`${origin}/?checkout=pending&session_id={CHECKOUT_SESSION_ID}`,cancel_url:`${origin}/?checkout=cancelled`,metadata};
  // Card and Klarna both support manual authorization and capture; Stripe filters eligibility.
  sessionParams.payment_method_types=["card","klarna"];
  const session=await stripe.checkout.sessions.create(sessionParams);
  return NextResponse.json({url:session.url,total:Math.round(total*100)/100,currency,itemCount:prepared.length,shipping:shippingTotal,paymentPreference});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to start bag checkout"},{status:400})}
}
