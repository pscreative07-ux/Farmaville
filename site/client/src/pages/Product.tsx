/* Farmaville — Care Counter: PDP objetiva, confiável e transparente sobre produto, receita e disponibilidade. */
import { useState } from "react";
import { ArrowLeft, BadgeCheck, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Store, PackageCheck } from "lucide-react";
import { Link, useRoute } from "wouter";
import { toast } from "sonner";
import { catalog } from "@/data/catalog";
import { useShop } from "@/contexts/ShopContext";
import CartDrawer from "@/components/CartDrawer";
import { notifyProductAdded } from "@/lib/shop-feedback";
import { groupKey, groupName, matchesDepartment } from "@/lib/signature-catalog";

function productTypeLabel(type: string) {
  if (type === "generic") return "Genérico";
  if (type === "reference") return "Referência";
  if (type === "similar") return "Similar";
  return "Tipo não informado";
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
  const prescriptionLabel = product.prescriptionStatus === "required" ? "Receita necessária" : product.prescriptionStatus === "not_required" ? "Receita não necessária" : "Verificar necessidade de receita";
  const prescriptionTone = product.prescriptionStatus === "verify" ? "is-warning" : "";

  const tone = matchesDepartment(product.group, "MEDICAMENTOS") ? "medicine" : matchesDepartment(product.group, "VITAMINAS_SUPLEMENTOS") ? "nutrition" : matchesDepartment(product.group, "BEBE") ? "baby" : matchesDepartment(product.group, "LIMPEZA") ? "home" : matchesDepartment(product.group, "PERFUMARIA") ? "beauty" : "general";
  return <div className="product-page immersive-product"><header className="product-page-header"><div className="page-header-side"><Link href="/#catalogo" className="back-link"><ArrowLeft size={16} /> Voltar ao catálogo</Link></div><Link href="/" className="product-page-brand"><img src="/farmaville/logo.webp" alt="Farmaville Farmácia" /></Link><button type="button" className="product-cart-link" onClick={() => setCartDrawerOpen(true)} aria-haspopup="dialog"><ShoppingBag size={18} /> Sacola {cartCount > 0 && <b>{cartCount}</b>}</button></header><main className="product-detail"><div className="product-detail-media"><div className={"immersive-product-art room-art-" + tone} aria-hidden="true"/><div className="immersive-product-art-caption"><strong>{groupName(groupKey(product.group))}</strong><small>Ilustração do departamento · foto do produto ainda não disponível</small></div></div><div className="product-detail-copy"><span className="section-label">detalhe do produto</span><div className="product-status-row"><span className="product-type-badge"><BadgeCheck size={14} /> {productTypeLabel(product.productType)}</span><button type="button" className={isFavorite ? "favorite-button is-active" : "favorite-button"} onClick={() => { toggleFavorite(product.code); toast(isFavorite ? "Removido dos favoritos" : "Salvo nos favoritos"); }} aria-label={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}><Heart size={18} fill={isFavorite ? "currentColor" : "none"} /></button></div><h1>{product.name}</h1><p className="product-laboratory">{product.laboratory || "Laboratório não informado"} · código {product.code}</p><div className="product-detail-price"><span>Preço de referência</span><strong>R$ {product.price.toFixed(2).replace(".", ",")}</strong><span>Disponibilidade a confirmar com a loja</span></div><div className={`prescription-note ${prescriptionTone}`}><ShieldCheck size={19} /><div><strong>{prescriptionLabel}</strong><span>A confirmação depende da regra do produto e da análise da farmácia.</span></div></div><div className="product-fulfillment"><div><PackageCheck size={18} /><span><strong>Entrega</strong>Prazo a confirmar com a loja</span></div><div><Store size={18} /><span><strong>Retirada na loja</strong>Consulte disponibilidade</span></div></div><div className="product-buy-row"><div className="product-quantity"><button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={15} /></button><span>{quantity}</span><button type="button" onClick={() => setQuantity((value) => Math.min(Math.max(product.stock, 1), value + 1))}><Plus size={15} /></button></div><button className="button button-dark product-add-button" type="button" onClick={() => { addToCart(product.code, quantity); notifyProductAdded(product.name, "product"); }}>Adicionar à sacola <ShoppingBag size={17} /></button></div><p className="product-disclaimer">As informações de receita e disponibilidade devem ser confirmadas antes da compra. Este site não substitui orientação de um profissional de saúde.</p></div></main><CartDrawer open={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} /></div>;
}

