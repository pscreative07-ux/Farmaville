import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookHeart, Check, MessageCircle, Minus, Plus, Save, ShoppingBag, Store, Trash2, Truck } from "lucide-react";
import { Link } from "wouter";
import { useShop } from "@/contexts/ShopContext";
import { quantityLimit, formatReal } from "@/lib/enquiry";
import { displayProductName } from "@/lib/signature-catalog";
import ClearCartDialog from "@/components/ClearCartDialog";

export default function Cart() {
  const { cartLines, cartCount, subtotal, fulfillment, setFulfillment, updateQuantity, removeFromCart, moveToWishlist, saveCart, savedCartAt } = useShop();
  const [savedFeedback, setSavedFeedback] = useState<"saved"|"failed"|null>(null);
  const review=useRef<HTMLElement>(null), primary=useRef<HTMLDivElement>(null);
  const [showQuickReview,setShowQuickReview]=useState(false);
  useEffect(()=>{
    if(!cartCount||!primary.current)return;
    const observer=new IntersectionObserver(([entry])=>setShowQuickReview(!entry.isIntersecting),{threshold:.5});
    observer.observe(primary.current);
    return()=>{observer.disconnect();setShowQuickReview(false)};
  },[cartCount]);
  return <div className="fv-order fv-cart32">
    <header>
      <Link href="/#catalogo"><ArrowLeft size={17}/> Catálogo</Link>
      <Link href="/"><img src="/farmaville/logo.webp" alt="Farmaville Farmácia"/></Link>
      <Link href="/desejos">Desejos <BookHeart size={18}/></Link>
    </header>
    <main>
      <section className="fv-cart32-items">
        <span className="fv-kicker">Farmaville · Anápolis</span>
        <h1>Sua sacola<em>.</em></h1>
        {cartLines.length ? <>
          <p>Revise os itens e quantidades. A equipe confirma disponibilidade e valores antes de concluir.</p>
          <div className="fv-cart32-actions">
            <button type="button" className="fv-copy" onClick={()=>{setSavedFeedback(saveCart()?"saved":"failed")}}><Save size={16}/> {savedFeedback==="saved"?"Sacola salva":"Salvar sacola"}</button>
            <ClearCartDialog className="clear-cart"/>
          </div>
          <ul className="fv-cart32-lines">{cartLines.map(({product,quantity})=>{
            const name=displayProductName(product.name);
            return <li key={product.code}>
              <div><small>{product.group}</small><Link href={"/produto/"+product.code}>{name}</Link><small>Cód. {product.code} · {formatReal(product.price)} / un.</small></div>
              <div className="fv-cart32-line-controls">
                <strong>{formatReal(product.price*quantity)}</strong>
                <div className="line-quantity">
                  <button type="button" onClick={()=>updateQuantity(product.code,quantity-1)} aria-label={`Diminuir quantidade de ${name}`} disabled={quantity<=1}><Minus size={17}/></button>
                  <output aria-label={`Quantidade de ${name}`}>{quantity}</output>
                  <button type="button" onClick={()=>updateQuantity(product.code,quantity+1)} aria-label={`Aumentar quantidade de ${name}`} disabled={quantity>=quantityLimit}><Plus size={17}/></button>
                </div>
                <div className="fv-cart32-tools">
                  <button type="button" onClick={()=>moveToWishlist(product.code)} aria-label={`Mover ${name} para a lista de desejos`}><BookHeart size={18}/></button>
                  <button type="button" onClick={()=>removeFromCart(product.code)} aria-label={`Remover ${name}`}><Trash2 size={18}/></button>
                </div>
              </div>
            </li>
          })}</ul>
          {savedFeedback==="failed"&&<p role="status">Não foi possível salvar neste dispositivo.</p>}
          {savedCartAt&&<p className="fv-cart32-saved" role="status"><Check size={16}/> Sacola salva neste dispositivo.</p>}
        </>:<div className="fv-cart32-empty"><ShoppingBag size={34}/><h2>Sua sacola está vazia.</h2><p>Encontre os produtos que deseja consultar no catálogo.</p><Link className="fv-action" href="/#catalogo">Explorar seleção <ArrowRight size={18}/></Link></div>}
      </section>
      {cartLines.length>0&&<section ref={review} tabIndex={-1} aria-label="Resumo da consulta" className="fv-ticket fv-cart32-ticket">
        <span className="fv-kicker">Sua consulta</span>
        <fieldset><legend>Como prefere receber?</legend>
          <button type="button" aria-pressed={fulfillment==="pickup"} onClick={()=>setFulfillment("pickup")}><Store/><span>Retirar na loja<small>Disponibilidade a confirmar</small></span>{fulfillment==="pickup"&&<Check size={17}/>}</button>
          <button type="button" aria-pressed={fulfillment==="delivery"} onClick={()=>setFulfillment("delivery")}><Truck/><span>Consultar entrega<small>Cobertura, prazo e taxa a confirmar</small></span>{fulfillment==="delivery"&&<Check size={17}/>}</button>
        </fieldset>
        <div className="fv-sum" aria-live="polite" aria-atomic="true"><span>Subtotal de referência ({cartCount} un.)</span><strong>{formatReal(subtotal)}</strong></div>
        <small>Sem taxas ou descontos. Nenhuma cobrança pelo site.</small>
        <div ref={primary}><Link href="/checkout" className="fv-action">Revisar para WhatsApp <ArrowRight size={18}/></Link></div>
        <p>Confira a mensagem antes de enviá-la à equipe.</p>
        <button type="button" className="fv-help" onClick={()=>window.dispatchEvent(new Event("farmaville:open-companion"))}>Ajuda com a sacola <MessageCircle size={17}/></button>
      </section>}
    </main>
    {cartCount>0&&showQuickReview&&<div className="fv-mobile-review" aria-label="Resumo rápido da sacola">
      <div><small>Subtotal estimado</small><strong>{formatReal(subtotal)}</strong></div>
      <button type="button" onClick={()=>{review.current?.focus({preventScroll:true});review.current?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"})}}>Ver resumo <ArrowRight size={17}/></button>
    </div>}
  </div>;
}
