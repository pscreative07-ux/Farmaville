/** Pure catalog consultation rules; no browser, network, pricing authority or checkout side effects. */
export const normalizeText = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export function matchesProductQuery(product: {code: string; name: string; laboratory: string; group: string}, query: string): boolean {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  const searchable = normalizeText([product.code, product.name, product.laboratory, product.group].join(" "));
  return tokens.every(token => searchable.includes(token));
}


export type SearchScope = { term:string; maxCents?:number; minCents?:number; size?:string; fps?:number; volumeMl?:number; weightG?:number; order?:"price" };
type Item = {code:string;name:string;laboratory:string;group:string;price?:number};
export function parseSearch(raw:string):SearchScope{
 let term=normalizeText(raw).replace(/[?!;:]/g," ").trim();
 let maxCents:number|undefined,minCents:number|undefined;
 const toCents=(value:string)=>Math.round(Number(value.replace(",", "."))*100);
 const range=term.match(/\b(?:entre|de)\s*(?:r\$\s*)?(\d{1,5}(?:[,.]\d{1,2})?)\s*(?:reais?|real)?\s*(?:e|a)\s*(?:r\$\s*)?(\d{1,5}(?:[,.]\d{1,2})?)\s*(?:reais?|real)\b/);
 if(range){minCents=toCents(range[1]);maxCents=toCents(range[2]);term=term.replace(range[0]," ")}
 if(!range){const between=term.match(/\bentre\s*(?:r\$\s*)?(\d{1,5}(?:[,.]\d{1,2})?)\s*e\s*(?:r\$\s*)?(\d{1,5}(?:[,.]\d{1,2})?)(?![\d,.])(?:\s*reais?)?/);if(between){minCents=toCents(between[1]);maxCents=toCents(between[2]);term=term.replace(between[0]," ")}}
 const budget=term.match(/\b(?:de )?ate\s*(?:r\$\s*)?(\d{1,5}(?:[,.]\d{1,2})?)\s*(?:reais|real)?/);
 if(budget){maxCents=toCents(budget[1]);term=term.replace(budget[0]," ")}
 const sort=/\b(mais barat[oa]s?|menor preco)\b/.test(term);
 term=term.replace(/\b(mais barat[oa]s?|menor preco)\b/g," ").replace(/^(?:oi |ola )?(?:agora )?(?:vcs tem |vc tem |voces tem |voce tem |voces teriam |voce teria |tem |teria |estou procurando por |estou procurando |procuro por |procuro |preciso de |quero comprar |quero ver |quero |gostaria de comprar |gostaria de saber o preco d[oea] |gostaria de |quanto custa |qual o preco d[oea] |preco d[oea] |valor d[oea] |buscar |pesquisar |mostre |mostrar |me mostre |me mostra )/,"").replace(/^(um |uma |uns |umas |os |as |o |a )/,"").replace(/\b(por favor|obrigado|obrigada)\s*$/,"").trim();
 // Treat sizes, sun protection factors and package quantities as attributes,
 // not substrings of a name, price or internal SKU.
 const sizePattern = /\b(?:tamanho|tam)\s*[:.]?\s*(xxg|xg|eg|gg|gd|g|m|p|rn)\b/;
 const directSize = /\b(xxg|xg|eg|gg|gd|g|m|p|rn)\b/;
 let size=term.match(sizePattern)?.[1];
 if(size)term=term.replace(sizePattern," ");
 else if(/\bfraldas?\b/.test(term)){size=term.match(directSize)?.[1];if(size)term=term.replace(directSize," ")}
 const fpsPattern=/\b(?:fps|spf)\s*(\d{1,3})\b/;
 const fps=term.match(fpsPattern)?.[1];
 if(fps)term=term.replace(fpsPattern," ");
 const volumePattern=/\b(\d{1,5})\s*ml\b/;
 const volume=term.match(volumePattern)?.[1];
 if(volume)term=term.replace(volumePattern," ");
 const weightPattern=/\b(\d{1,5}(?:[,.]\d+)?)\s*(?:grs?|g)\b/;
 const weight=term.match(weightPattern)?.[1];
 if(weight)term=term.replace(weightPattern," ");
 term=term.replace(/\b(?:de|com)\s*$/,"").trim();
 term=term.replace(/\b(sabonetes|fraldas|shampoos|condicionadores|protetores)\b/g,w=>({sabonetes:"sabonete",fraldas:"fralda",shampoos:"shampoo",condicionadores:"condicionador",protetores:"protetor"}[w]??w));
 return {term:term.replace(/\s+/g," ").trim(),maxCents,minCents,size,fps:fps?Number(fps):undefined,volumeMl:volume?Number(volume):undefined,weightG:weight?Number(weight.replace(",", ".")):undefined,order:sort?"price":undefined};
}
export function selectSearch<T extends Item>(items:T[],scope:SearchScope):T[]{
 const {term,maxCents,minCents,size,fps,volumeMl,weightG,order}=scope;
 if(!term || term.length<2)return [];
 const found=items.filter(p=>{
  if(!matchesProductQuery(p,term))return false;
  if(minCents!==undefined&&!(typeof p.price==="number"&&p.price>0&&Math.round(p.price*100)>=minCents))return false;
  if(maxCents!==undefined&&!(typeof p.price==="number"&&p.price>0&&Math.round(p.price*100)<=maxCents))return false;
  // Use whole size markings in the product name; do not mistake XG for G.
  const label=normalizeText(p.name+" "+p.laboratory);
  if(size&&(normalizeText(p.group)!=="fraldas"||!new RegExp("\\b"+size+"\\b","i").test(p.name)))return false;
  if(fps!==undefined&&!new RegExp("\\b(?:fps|spf)\\s*"+fps+"(?!\\d)").test(label))return false;
  if(volumeMl!==undefined&&!Array.from(label.matchAll(/(?<![\d.,])(\d+)\s*ml/g),m=>Number(m[1])).includes(volumeMl))return false;
  if(weightG!==undefined&&!Array.from(label.matchAll(/(?<![\d.,])(\d+(?:[,.]\d+)?)\s*(?:grs?|g)(?![a-z])/g),m=>Number(m[1].replace(",","."))).includes(weightG))return false;
  return true;
 });
 return order==="price"?found.sort((a,b)=>(a.price&&a.price>0?a.price:Infinity)-(b.price&&b.price>0?b.price:Infinity)):found;
}
export const hasSearchConstraints=(s:SearchScope)=>s.maxCents!==undefined||s.minCents!==undefined||s.size!==undefined||s.fps!==undefined||s.volumeMl!==undefined||s.weightG!==undefined;
export function describeSearchConstraints(s:SearchScope):string{
 return [s.size&&"tamanho "+s.size.toUpperCase(),s.fps!==undefined&&"FPS "+s.fps,s.volumeMl!==undefined&&s.volumeMl+" ml",s.weightG!==undefined&&s.weightG+" g",s.minCents!==undefined&&"a partir de "+money(s.minCents),s.maxCents!==undefined&&"até "+money(s.maxCents)].filter(Boolean).join(", ");
}
export const money=(cents:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(cents/100);
