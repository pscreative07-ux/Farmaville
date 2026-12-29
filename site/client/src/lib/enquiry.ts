import {catalog} from "../data/catalog.ts";

type Selection={code:string;quantity:number};
export const quantityLimit=99;
export function selectedLines(cart:Selection[]){
 const quantities = new Map<string,number>();
 for(const row of cart){
  if(!row||!Number.isSafeInteger(row.quantity)||row.quantity<1)continue;
  quantities.set(row.code,Math.min(quantityLimit,(quantities.get(row.code)??0)+row.quantity));
 }
 return catalog.filter(p=>quantities.has(p.code)).map(product=>({product,quantity:quantities.get(product.code)!}));
}
export const formatReal=(value:number)=>value.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
export function enquiry(cart:Selection[],method:"pickup"|"delivery",coupon=""){
 const lines=selectedLines(cart);
 if(!lines.length)return null;
 const total=lines.reduce((sum,l)=>sum+Math.round(l.product.price*100)*l.quantity,0)/100;
 const message=[
  "Olá, Farmaville! Gostaria de confirmar estes itens:",
  ...lines.map(({quantity,product})=>quantity+" × "+product.name+" (#"+product.code+")"),
  "Subtotal de referência: "+formatReal(total)+" (sem taxas ou descontos).",
  method==="pickup"?"Prefiro retirar na loja.":"Gostaria de consultar entrega em Anápolis. Podem confirmar cobertura, taxa e prazo?",
  ...(/^[A-Z0-9_-]{4,24}$/.test(coupon)?["Podem verificar o cupom "+coupon+"?"]:[]),
  "Podem confirmar a disponibilidade, o valor final e as formas de pagamento?"
 ].join("\n");
 const base="https://wa.me/5562991089398";
 const url=base+"?text="+encodeURIComponent(message);
 return {message,href:url.length<=1900?url:base,copyFirst:url.length>1900,total};
}
