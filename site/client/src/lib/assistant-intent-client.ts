export async function assistantAIAvailable(signal:AbortSignal):Promise<boolean>{
  try{const response=await fetch("/api/assistant-intent",{signal,cache:"no-store"});return response.ok&&(await response.json()).enabled===true}catch{return false}
}
export async function classifyOnServer(question:string,signal:AbortSignal):Promise<unknown>{
  try{const response=await fetch("/api/assistant-intent",{method:"POST",signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({question})});return response.ok?await response.json():null}catch{return null}
}
