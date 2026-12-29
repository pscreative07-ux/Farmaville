import { normalizeText, matchesProductQuery } from "./signature-catalog.ts";
export type SearchScope = { term:string; maxCents?:number; size?:string; order?:"price" };
type Item = {code:string;name:string;laboratory:string;group:string;price?:number};
export function parseSearch(raw:string):SearchScope{
 let term=normalizeText(raw).replace(/[?!;:]/g," ").trim();
 let maxCents:number|undefined;
 const budget=term.match(/\b(?:de )?ate\s*(?:r\$\s*)?(\d{1,5}(?:[,.]\d{1,2})?)\s*(?:reais|real)?/);
 if(budget){maxCents=Math.round(Number(budget[1].replace(",","."))*100);term=term.replace(budget[0]," ")}
 const sort=/\b(mais barat[oa]s?|menor preco)\b/.test(term);
 term=term.replace(/\b(mais barat[oa]s?|menor preco)\b/g," ").replace(/^(?:oi |ola )?(?:agora )?(?:vcs tem |vc tem |voces tem |voce tem |voces teriam |voce teria |tem |teria |estou procurando por |estou procurando |procuro por |procuro |preciso de |quero comprar |quero ver |quero |gostaria de comprar |gostaria de saber o preco d[oea] |gostaria de |quanto custa |qual o preco d[oea] |preco d[oea] |valor d[oea] |buscar |pesquisar )/,"").replace(/^(um |uma |uns |umas )/,"").replace(/\b(por favor|obrigado|obrigada)\s*$/,"").trim();
 const size=term.match(/\b(?:fraldas?)\b.*?\b(?:tamanho|tam)\s*(xxg|xg|eg|gg|g|m|p|rn)\b/)?.[1];
 if(size)term=term.replace(/\b(?:tamanho|tam)\s*(xxg|xg|eg|gg|g|m|p|rn)\b/," ").trim();
 term=term.replace(/\b(sabonetes|fraldas|shampoos|condicionadores|protetores)\b/g,w=>({sabonetes:"sabonete",fraldas:"fralda",shampoos:"shampoo",condicionadores:"condicionador",protetores:"protetor"}[w]??w));
 return {term:term.replace(/\s+/g," "),maxCents,size,order:sort?"price":undefined};
}
export function selectSearch<T extends Item>(items:T[],scope:SearchScope):T[]{
 const {term,maxCents,size,order}=scope;
 if(!term || term.length<2)return [];
 const found=items.filter(p=>{
  if(!matchesProductQuery(p,term))return false;
  if(maxCents!==undefined&&!(typeof p.price==="number"&&p.price>0&&Math.round(p.price*100)<=maxCents))return false;
  // Use whole size markings in the product name; do not mistake XG for G.
  if(size&&!new RegExp("\\b"+size+"\\b","i").test(p.name))return false;
  return true;
 });
 return order==="price"?found.sort((a,b)=>(a.price&&a.price>0?a.price:Infinity)-(b.price&&b.price>0?b.price:Infinity)):found;
}
export const money=(cents:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(cents/100);
