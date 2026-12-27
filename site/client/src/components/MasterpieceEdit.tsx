import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { catalog, type PharmacyProduct } from "@/data/catalog";
import { displayProductName } from "@/lib/signature-catalog";
import { collections, approvedProductPhotos } from "@/lib/masterpiece-catalog";

export function ProductPhoto({product, className = ""}: {product: PharmacyProduct; className?: string}) {
  const src = approvedProductPhotos[product.code];
  const [failed, setFailed] = useState(false);
  return src && !failed ? <img className={className} src={src} alt={displayProductName(product.name)} loading="lazy" onError={() => setFailed(true)}/> : null;
}
export default function MasterpieceEdit({onPreview, onAdd}: {onPreview: (p: PharmacyProduct) => void; onAdd: (code: string, name: string) => void}) {
  const [active, setActive] = useState(0);
  const products = collections[active].codes.flatMap(code => {const p = catalog.find(item => item.code === code); return p ? [p] : [];});
  return <section className="masterpiece-edit" id="ofertas">
    <header className="masterpiece-edit-heading"><div><h2>O cuidado <em>de todo dia.</em></h2><p>Uma seleção de 24 itens do nosso catálogo.</p></div><a href="#catalogo">Ver todos os produtos <ArrowRight size={18}/></a></header>
    <div className="masterpiece-collections" aria-label="Coleções de produtos">{collections.map((c,i)=><button key={c.name} type="button" aria-pressed={i===active} onClick={()=>setActive(i)}>{c.name}</button>)}</div>
    <div className="masterpiece-edit-grid" aria-live="polite">{products.map(p=><article key={p.code} className="masterpiece-edit-item">
      <ProductPhoto product={p} className="masterpiece-sku-photo"/>
      <div className="masterpiece-edit-info"><span>{p.laboratory || collections[active].name}</span><Link href={`/produto/${p.code}`}><h3>{displayProductName(p.name)}</h3></Link><small>Preço de referência</small><strong>{p.price.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</strong></div>
      <div className="masterpiece-edit-actions"><button type="button" onClick={()=>onPreview(p)} aria-label={`Consultar ${p.name}`}>Detalhes <ArrowUpRight size={15}/></button><button type="button" onClick={()=>onAdd(p.code,p.name)} aria-label={`Adicionar ${p.name} à sacola`}><Plus size={19}/></button></div>
    </article>)}</div>
    <p className="masterpiece-edit-note">Preços e disponibilidade sujeitos à confirmação da loja. Fotos serão exibidas após validação.</p>
  </section>;
}
