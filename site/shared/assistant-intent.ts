export const intents = ["search","hours","address","delivery","departments","services","benefits","contact","cart","price","availability","greeting","medical","unknown"] as const;
export type Intent = typeof intents[number];
export type IntentResult = {intent:Intent; term:string};
export function parseIntent(value:unknown):IntentResult|null {
  if(!value || typeof value!=="object")return null;
  const v=value as Record<string,unknown>;
  if(typeof v.intent!=="string"||!intents.includes(v.intent as Intent)||typeof v.term!=="string"||v.term.length>80)return null;
  return {intent:v.intent as Intent,term:v.term.trim()};
}
// Only an explicitly named term already present in the message may be used.
// The model cannot invent a product name, price, quantity, link or diagnosis.
export function groundedTerm(question:string,term:string):boolean{
  const n=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const q=n(question), t=n(term);
  return t.length>=3 && (" "+q+" ").includes(" "+t+" ");
}
