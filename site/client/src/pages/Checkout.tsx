import { street } from "@shared/store-location";
import {useState} from "react";
import {Link} from "wouter";
import {ArrowLeft,ArrowUpRight,Check,Copy,MessageCircle,Store,Truck} from "lucide-react";
import {useShop} from "@/contexts/ShopContext";
import {enquiry,formatReal} from "@/lib/enquiry";
import {displayProductName} from "@/lib/signature-catalog";
import {trackChannel} from "@/lib/omnichannel";

export default function Checkout(){
 const {cartLines,fulfillment,setFulfillment,coupon}=useShop();
 const request=enquiry(cartLines.map(l=>({code:l.product.code,quantity:l.quantity})),fulfillment,coupon);
 const [copied,setCopied]=useState("");
 const [manual,setManual]=useState(false);
 const didCopy=copied===request?.message;
 async function copy(){
  if(!request)return;
  try{await navigator.clipboard.writeText(request.message);setCopied(request.message)}
  catch{setManual(true)}
 }
 return <div className="fv-order">
  <header><Link href="/carrinho"><ArrowLeft size={17}/> Sacola</Link><Link href="/"><img src="/farmaville/logo.webp" alt="Farmaville Farmácia"/></Link><button className="fv-help" onClick={()=>window.dispatchEvent(new Event("farmaville:open-companion"))}>Ajuda <MessageCircle size={16}/></button></header>
  <main><section><span className="fv-kicker">Farmaville · Anápolis</span>
   <h1>{request?<>Tudo certo <em>por aqui?</em></>:"Sua sacola está vazia."}</h1>
   {request?<><p>Confira a lista antes de abrir o WhatsApp. Você decide quando enviar a mensagem. A equipe confirma valores, disponibilidade e pagamento.</p>
    <fieldset><legend>Como prefere receber?</legend>
     {(["pickup","delivery"] as const).map(key=><button key={key} type="button" aria-pressed={fulfillment===key} onClick={()=>setFulfillment(key)}>
      {key==="pickup"?<Store/>:<Truck/>}<span>{key==="pickup"?"Retirar na loja":"Consultar entrega"}<small>{key==="pickup"?street:"Cobertura, prazo e taxa a confirmar"}</small></span>{fulfillment===key&&<Check size={17}/>}</button>)}
    </fieldset></>:<Link className="fv-action" href="/#catalogo">Explorar seleção <ArrowUpRight/></Link>}</section>
   {request&&<section className="fv-ticket"><span className="fv-kicker">Sua consulta</span>
    <ul>{cartLines.map(({product,quantity})=><li key={product.code}><b>{quantity}×</b><span>{displayProductName(product.name)}<small>Cód. {product.code}</small></span><strong>{formatReal(product.price*quantity)}</strong></li>)}</ul>
    <div className="fv-sum">Subtotal estimado <strong>{formatReal(request.total)}</strong></div>
    <small>Sem taxas ou descontos. Nenhuma cobrança pelo site.</small>
    <details open={request.copyFirst||manual}><summary>Conferir mensagem</summary><textarea readOnly aria-label="Mensagem para a Farmaville" value={request.message} rows={7} onFocus={e=>e.target.select()}/></details>
    {request.copyFirst&&<p>Lista longa. Copie a mensagem e cole na conversa com a equipe.</p>}
    <button className="fv-copy" onClick={copy}>{didCopy?<Check size={16}/>:<Copy size={16}/>}{didCopy?"Copiada":"Copiar mensagem"}</button>
    {manual&&<p role="status">Selecione e copie o texto acima.</p>}
    <a className="fv-action" href={request.href} target="_blank" rel="noreferrer" onClick={()=>trackChannel("whatsapp")}><MessageCircle size={20}/> {request.copyFirst?"Abrir WhatsApp":"Continuar no WhatsApp"}<ArrowUpRight size={18}/></a>
    <Link href="/carrinho">Editar minha sacola</Link>
   </section>}
  </main>
 </div>
}
