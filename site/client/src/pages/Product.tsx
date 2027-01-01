/* Farmaville — Care Counter: PDP objetiva, confiável e transparente sobre produto, receita e disponibilidade. */
import { useState } from "react";
import { ArrowLeft, BadgeCheck, Heart, MessageCircle, Minus, Plus, ShieldCheck, ShoppingBag, Store, PackageCheck } from "lucide-react";
import { Link, useRoute } from "wouter";
import { toast } from "sonner";
import { catalog } from "@/data/catalog";
import { useShop } from "@/contexts/ShopContext";
import CartDrawer from "@/components/CartDrawer";
import { ProductPhoto } from "@/components/MasterpieceEdit";
import { notifyProductAdded } from "@/lib/shop-feedback";
import { groupKey, groupName, matchesDepartment, displayProductName, prescriptionPresentation } from "@/lib/signature-catalog";

function productTypeLabel(type: string) {
  if (type === "generic") return "Genérico";
  if (type === "reference") return "Referência";
  if (type === "similar") return "Similar";
  return "Cuidado pessoal";
}

export default function Product() {
  const [, params] = useRoute("/produto/:code");
  const product = catalog.find((item) => item.code === params?.code);
  const { addToCart, cartCount, favorites, toggleFavorite } = useShop();
  const [quantity, setQuantity] = useState(1);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  if (!product) {
    return <main className="not-found-page"><span className="section-label">catálogo farmaville</span><h1>Produto não encontrado.</h1><p>Confira o código informado ou volte para o catálogo completo.</p><Link href="/#catalogo" className="button button-dark">Voltar ao catálogo <ArrowLeft size={16} /></Link></main>;
  }

  const isFavorite = favorites.includes(product.code);
  const prescription = prescriptionPresentation(product.group, product.prescriptionStatus);
  const prescriptionTone = prescription.warning ? "is-warning" : "";


  return <div className="product-page immersive-product living-product masterpiece-product"><header className="product-page-header"><div className="page-header-side"><Link href="/#catalogo" className="back-link"><ArrowLeft size={16} /> Voltar ao catálogo</Link></div><Link href="/" className="product-page-brand"><img src="/farmaville/logo.webp" alt="Farmaville Farmácia" /></Link><button type="button" className="product-cart-link" onClick={() => setCartDrawerOpen(true)} aria-haspopup="dialog"><ShoppingBag size={18} /> Sacola {cartCount > 0 && <b>{cartCount}</b>}</button></header><main className="product-detail"><div className="product-detail-media"><ProductPhoto key={product.code} product={product} className="masterpiece-detail-photo"/><div className="masterpiece-media-note"><span>Catálogo Farmaville</span><strong>{groupName(groupKey(product.group))}</strong><small>SKU {product.code}</small></div><div className="immersive-product-art-caption"><strong>{groupName(groupKey(product.group))}</strong><small>Foto do produto ainda não disponível</small></div></div><div className="product-detail-copy"><span className="section-label">detalhe do produto</span><div className="product-status-row"><span className="product-type-badge"><BadgeCheck size={14} /> {productTypeLabel(product.productType)}</span><button type="button" className={isFavorite ? "favorite-button is-active" : "favorite-button"} onClick={() => { toggleFavorite(product.code); toast(isFavorite ? "Removido dos favoritos" : "Salvo nos favoritos"); }} aria-label={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}><Heart size={18} fill={isFavorite ? "currentColor" : "none"} /></button></div><h1>{displayProductName(product.name)}</h1><p className="product-laboratory">{product.laboratory || "Laboratório não informado"} · código {product.code}</p><div className="product-detail-price"><span>Preço de referência</span><strong>R$ {product.price.toFixed(2).replace(".", ",")}</strong><span>Disponibilidade a confirmar com a loja</span></div><div className={`prescription-note ${prescriptionTone}`}><ShieldCheck size={19} /><div><strong>{prescription.label}</strong><span>{prescription.detail}</span></div></div><div className="product-fulfillment"><div><PackageCheck size={18} /><span><strong>Entrega</strong>Prazo a confirmar com a loja</span></div><div><Store size={18} /><span><strong>Retirada na loja</strong>Consulte disponibilidade</span></div></div><div className="product-buy-row"><div className="product-quantity"><button type="button" aria-label="Diminuir quantidade" disabled={quantity===1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={15} /></button><span aria-live="polite" aria-atomic="true" aria-label="Quantidade">{quantity}</span><button type="button" aria-label="Aumentar quantidade" disabled={quantity===99} onClick={() => setQuantity((value) => Math.min(99, value + 1))}><Plus size={15} /></button></div><button className="button button-dark product-add-button" type="button" onClick={() => { addToCart(product.code, quantity); notifyProductAdded(product.name, "product"); }}>Adicionar à sacola <ShoppingBag size={17} /></button></div><button type="button" className="fv-product-guide" onClick={()=>window.dispatchEvent(new CustomEvent("farmaville:product-assist",{detail:product.code}))}><MessageCircle size={18}/> Consultar este produto com o guia</button><p className="product-disclaimer">{matchesDepartment(product.group, "MEDICAMENTOS") || product.prescriptionStatus === "required" ? "As informações de receita e disponibilidade devem ser confirmadas antes da compra. Este site não substitui orientação de um profissional de saúde." : "Confirme os dados do produto e a disponibilidade com a equipe antes da compra."}</p></div></main><CartDrawer open={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} /></div>;
}

