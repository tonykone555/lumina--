const excludedIds=new Set(["gid://shopify/p/5sqd5jwESnOZBIYnT6reSz","gid://shopify/p/48u1fJVhbtQOA6AgcYD9mo","gid://shopify/p/4BhjXaX9S5f4KU9Miihpph"]);
export function excludedStudioProduct(p:{id?:string;title?:string}){
 const title=String(p.title||"").toLowerCase();
 return excludedIds.has(String(p.id||""))||/scandinavian\s+macaron.*pendant|trendy\s+macaron\s+res[iı]n.*lamp|french\s+glass\s+(?:floral\s+pendant|pendant\s+floral)/i.test(title);
}
