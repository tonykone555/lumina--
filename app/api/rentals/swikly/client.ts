// Server-side only. No mutation operations are enabled.
export async function verifySwiklyAuthentication(): Promise<{ok:boolean;status:number;reason?:string}> {
  const key = process.env.SWIKLY_API_KEY?.trim();
  const secret = process.env.SWIKLY_API_SECRET?.trim();
  const environment = process.env.SWIKLY_ENV?.trim().toLowerCase();
  if (!key) return {ok:false,status:0,reason:"missing_key"};
  // Only the production hostname is verified in the official documentation.
  if (environment !== "production" && environment !== "live") return {ok:false,status:0,reason:"unverified_environment"};
  const url = "https://api.v2.swikly.com/v1/me";
  const methods: Record<string,string>[] = [{Authorization:"Bearer "+key}];
  if(secret) methods.push({API_KEY:key,API_SECRET:secret});
  try {
    let status=0;
    for(const headers of methods){
      const response=await fetch(url,{method:"GET",headers:{...headers,Accept:"application/json"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
      status=response.status;
      if(response.ok){
        const body:unknown=await response.json();
        if(typeof body==="object" && body!==null && "user" in body) return {ok:true,status};
        return {ok:false,status,reason:"unexpected_response"};
      }
      await response.body?.cancel();
      if(status!==401 && status!==403) break;
    }
    return {ok:false,status,reason:"provider_rejected"};
  } catch {
    return {ok:false,status:0,reason:"connection_failed"};
  }
}
