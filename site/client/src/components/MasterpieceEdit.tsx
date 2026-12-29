import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera, MessageCircle, Plus } from "lucide-react";
import { catalog, type PharmacyProduct } from "@/data/catalog";
import { displayProductName } from "@/lib/signature-catalog";
import { approvedProductPhotos } from "@/lib/masterpiece-catalog";
import { atlasCollections, atlasGuideEvent, galleryIndex } from "@/lib/cinematic-atlas";

export function ProductPhoto({product, className = ""}: {product: PharmacyProduct; className?: string}) {
  const src = approvedProductPhotos[product.code];
  const [failed, setFailed] = useState(false);
  return src && !failed ? <img className={className} src={src} alt={displayProductName(product.name)} loading="lazy" onError={() => setFailed(true)}/> : null;
}
export default function MasterpieceEdit({onPreview, onAdd}: {onPreview: (p: PharmacyProduct) => void; onAdd: (code: string, name: string) => void}) {
  const [active, setActive] = useState(0), [selected,setSelected]=useState(0);
  const scene=atlasCollections[active];
  const products = scene.collection.codes.flatMap(code => {const p = catalog.find(item => item.code === code); return p ? [p] : [];});
  const item=products[selected];
  function selectCollection(i:number){setActive(i);setSelected(0)}
  const guide=()=>window.dispatchEvent(new CustomEvent(atlasGuideEvent,{detail:{id:scene.id,code:item?.code}}));
  return <section className="atlas-gallery" id="ofertas" aria-label="Vitrine de coleções Farmaville">
    <header className="atlas-gallery-heading"><div><h2>Pequenos rituais.<br/><em>Grandes cuidados.</em></h2><p>Produtos cadastrados no catálogo, organizados em quatro coleções.</p></div><a href="#catalogo">Ver todos os produtos <ArrowRight size={18}/></a></header>
    <nav className="atlas-collections" aria-label="Coleções de produtos">{atlasCollections.map((c,i)=><button key={c.id} type="button" aria-pressed={i===active} onClick={()=>selectCollection(i)}>{c.collection.name}<span aria-hidden="true">↗</span></button>)}</nav>
    <div className={"atlas-stage atlas-"+scene.tone}>
      <div className="atlas-scenery" key={scene.id}><img src={scene.image} alt="" loading="lazy"/><div className="atlas-scenery-shade"/><div className="atlas-scene-copy"><h3>{scene.title}</h3><p>{scene.description}</p></div><span className="atlas-scene-note"><Camera size={13}/> Imagem temática · IA · não representa os itens</span></div>
      <div className="atlas-counter">
        <div className="atlas-counter-top"><span>{scene.collection.name}</span><div className="atlas-counter-nav"><button type="button" aria-label="Produto anterior" onClick={()=>setSelected(i=>galleryIndex(i-1,products.length))}><ArrowLeft size={18}/></button><span>{selected+1} / {products.length}</span><button type="button" aria-label="Próximo produto" onClick={()=>setSelected(i=>galleryIndex(i+1,products.length))}><ArrowRight size={18}/></button></div></div>
        {item&&<article className="atlas-featured" key={item.code} aria-live="polite"><ProductPhoto key={item.code} product={item} className="atlas-product-photo"/><span className="atlas-product-brand">{item.laboratory||"Catálogo Farmaville"} · SKU {item.code}</span><h4>{displayProductName(item.name)}</h4><div className="atlas-price"><strong>{item.price.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</strong><small>Preço de referência</small></div><div className="atlas-item-actions"><button type="button" onClick={()=>onPreview(item)}>Consultar detalhes <ArrowUpRight size={17}/></button><button type="button" onClick={()=>onAdd(item.code,item.name)} aria-label={`Adicionar ${item.name} à sacola`}><Plus size={20}/> Sacola</button></div>{!approvedProductPhotos[item.code]&&<a className="atlas-photo-request" href={"https://wa.me/5562991089398?text="+encodeURIComponent("Olá, Farmaville! Gostaria de consultar a foto da embalagem de "+displayProductName(item.name)+" (código "+item.code+").")} target="_blank" rel="noreferrer"><Camera size={16}/> Solicitar foto da embalagem <ArrowUpRight size={14}/></a>}</article>}
        <div className="atlas-products" aria-label="Itens da coleção">{products.map((p,i)=><button key={p.code} type="button" aria-pressed={selected===i} onClick={()=>setSelected(i)}><span>{displayProductName(p.name)}</span><ArrowUpRight size={14}/></button>)}</div>
        <button className="atlas-guide-link" type="button" onClick={guide}><MessageCircle size={18}/> Pedir ajuda ao mascote <ArrowRight size={17}/></button>
      </div>
    </div>
    <p className="atlas-gallery-note">Preços e disponibilidade sujeitos à confirmação da loja. Embalagens individuais serão exibidas após validação das fotografias.</p>
  </section>;
}
