import {NextRequest,NextResponse} from "next/server";
import {checkoutEnabled,manualProcurementProduct,signQuote,type CheckoutProduct,type Region} from "@/lib/commerce/checkout";
import {klarnaPreview} from "@/lib/commerce/etsy-pricing";
import {convertMoney,countryCurrency} from "@/lib/commerce/currency";

export const runtime="nodejs";

export async function POST(req:NextRequest){
 try{
  if(!checkoutEnabled())return NextResponse.json({error:"YNOT checkout is not enabled yet"},{status:503});
  const body=await req.json() as CheckoutProduct&{region?:Region;quantity?:number},region=body.region;
  if(!region?.country)throw new Error("REGION_REQUIRED");
  const quantity=Math.max(1,Math.min(10,Math.floor(Number(body.quantity)||1))),id=String(body.id||""),title=String(body.title||"").trim().slice(0,240);
  if(!id||!title)throw Error("INVALID_PRODUCT");
  const lookup=new URL("/api/catalog",process.env.NEXT_PUBLIC_APP_URL||"https://ynotworld.app");
  lookup.search=new URLSearchParams({q:title,country:region.country,source:String(body.source||"").toLowerCase()==="channel3"?"channel3":id.startsWith("gid://shopify/")||String(body.source||"").includes("shopify")?"shopify":"all"}).toString();
  const response=await fetch(lookup,{cache:"no-store",signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error("CATALOG_TEMPORARILY_UNAVAILABLE");
  const data=await response.json(),found=(Array.isArray(data.products)?data.products:[]).find((p:any)=>String(p.id)===id);
  if(!found)throw Error("PRODUCT_NOT_AVAILABLE_FOR_DESTINATION");
  const variant=body.variantId?(Array.isArray(found.variants)?found.variants:[]).find((v:any)=>String(v.id)===String(body.variantId)&&v.available!==false):null;
  if(body.variantId&&!variant)throw Error("VARIANT_NOT_AVAILABLE");
  const selected=variant||found,sourceCurrency=String(selected.currency||found.currency||"EUR").toUpperCase(),sourceCustomerPrice=Number(selected.retailPrice??selected.price),cost=Number(selected.supplierPrice??found.supplierPrice);
  if(!Number.isFinite(sourceCustomerPrice)||!Number.isFinite(cost)||cost<=0||sourceCustomerPrice<=cost)throw Error("PRODUCT_PRICE_NOT_VERIFIED");
  const product=manualProcurementProduct({id,title:String(found.title),brand:found.brand,price:cost,currency:sourceCurrency,url:String(selected.url||found.url),image:selected.image||found.image,source:String(found.source||"ynot-catalogue"),variantId:variant?String(variant.id):undefined,category:body.category});
  const checkoutCurrency=countryCurrency(region.country),customerPrice=await convertMoney(sourceCustomerPrice,sourceCurrency,checkoutCurrency),shippingAmount=0,rawShipping={amount:0,currency:checkoutCurrency,country:region.country,source:"operator"};
  const shipping={...rawShipping,amount:shippingAmount,currency:checkoutCurrency},expiresAt=Date.now()+5*60_000,total=Math.round((customerPrice*quantity+shipping.amount)*100)/100;
  const marginPct=Math.round((sourceCustomerPrice-cost)/sourceCustomerPrice*10000)/100;
  const token=signQuote({product,region,shipping,quantity,supplierPrice:product.price,price:customerPrice,sourcePrice:sourceCustomerPrice,sourceCurrency,checkoutCurrency,cost:product.price,marginPct,fulfillment:"operator_approval",expiresAt});
  return NextResponse.json({mode:"ynot",fulfillment:"operator_approval",product:{...product,price:customerPrice,supplierPrice:product.price,retailPrice:customerPrice,currency:checkoutCurrency},price:customerPrice,currency:checkoutCurrency,sourceCurrency,shipping,total,quantity,marginPct,klarna:klarnaPreview(total,region.country,checkoutCurrency),expiresAt,token});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Checkout validation failed"},{status:400})}
}
