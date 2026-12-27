import { useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, MapPin, Search, ChevronRight } from "lucide-react";
import Character from "@/components/Character";
import { catalog } from "@/data/catalog";
import { matchesDepartment, displayProductName } from "@/lib/signature-catalog";

const rooms = [
  { name: "Medicamentos", group: "MEDICAMENTOS", label: "Medicamentos", description: "Encontre pelo nome comercial, laboratório ou código. Confirme a disponibilidade e as condições de atendimento com a equipe.", tone: "medicine" },
  { name: "Vitaminas", group: "VITAMINAS_SUPLEMENTOS", label: "Vitaminas e suplementos", description: "Explore o catálogo de vitaminas e suplementos e fale com nossa equipe para esclarecer suas dúvidas.", tone: "nutrition" },
  { name: "Beleza", group: "PERFUMARIA", label: "Beleza e perfumaria", description: "Higiene, beleza e cuidado pessoal para acompanhar sua rotina.", tone: "beauty" },
  { name: "Bebê e criança", group: "BEBE", label: "Bebê e criança", description: "Encontre fraldas e leites cadastrados para facilitar a busca da família.", tone: "baby" },
  { name: "Limpeza", group: "LIMPEZA", label: "Limpeza", description: "Produtos cadastrados para cuidar da sua casa.", tone: "home" },
];
type Props = { onGuide: () => void; onExplore: (group: string, name: string) => void; onProduct: (product: (typeof catalog)[number]) => void; contactUrl: string; whatsappUrl: string };

export default function ShowroomExperience({ onGuide, onExplore, onProduct, contactUrl, whatsappUrl }: Props) {
  const [selected, setSelected] = useState(0);
  const room = rooms[selected];
  const entries = useMemo(() => catalog.filter(item => matchesDepartment(item.group, room.group)), [room.group]);
  const sample = useMemo(() => entries.slice(0, 3), [entries]);
  const step = (direction: number) => setSelected(i => (i + direction + rooms.length) % rooms.length);
  return <>
    <section id="inicio" className="signature-hero showroom-welcome">
      <div className="showroom-hero-inner">
        <img className="showroom-campaign-art" src="/farmaville/living-gallery.webp" alt="Conceito artístico de uma cruz de cerâmica em uma galeria arquitetônica" fetchPriority="high"/>
        <div className="showroom-hero-copy">
          <div className="showroom-location"><MapPin size={15}/> ANÁPOLIS, GO</div>
          <h1>Seu cuidado<br/>tem <em>um lugar.</em></h1>
          <p>Encontre o que precisa, com o cuidado de quem está perto.</p>
          <div className="immersive-hero-actions">
            <a className="showroom-enter" href="#categorias">Explorar showroom <ArrowDown size={19}/></a>
            <button type="button" className="immersive-search-link" onClick={() => onExplore("TODOS", "Catálogo")}>Buscar produto <Search size={17}/></button>
          </div>
        </div>
        <span className="gallery-art-caption">Conceito visual Farmaville</span>
      </div>
      <div className="showroom-concierge">
        <div className="showroom-concierge-person"><img src="/farmaville/lucas.webp" alt="Lucas Antônio"/><div><strong>Lucas Antônio</strong><span>Farmacêutico da Farmaville</span></div></div>
        <div className="showroom-concierge-copy">Atendimento de verdade, perto de você.</div>
        <a href={contactUrl} target="_blank" rel="noreferrer">Falar com a equipe <ArrowUpRight size={18}/></a>
        <a href={whatsappUrl} target="_blank" rel="noreferrer">Enviar receita <ArrowUpRight size={18}/></a>
        <a href="#contato">Visitar a loja <ArrowUpRight size={18}/></a>
      </div>
    </section>
    <section id="categorias" className="showroom-floor">
      <header className="showroom-floor-title"><div><h2>Escolha seu <em>ambiente.</em></h2><p>Cinco departamentos, um só lugar.</p></div><button type="button" onClick={() => onExplore("TODOS", "Catálogo")} className="showroom-all"><Search size={17}/> Buscar no catálogo <ArrowRight size={17}/></button></header>
      <div className="living-gallery">
        <div className="gallery-navigation">
          <div className="gallery-navigation-label">Departamentos <span>{selected+1} de {rooms.length}</span></div>
          <div className="showroom-room-list" aria-label="Ambientes da farmácia">
            {rooms.map(({name,group,tone}, i) => <button type="button" key={group} aria-pressed={selected === i} className={selected === i ? "showroom-room is-selected" : "showroom-room"} onClick={() => setSelected(i)}><span className={"showroom-room-thumb room-art-" + tone} aria-hidden="true"/><span className="immersive-room-label">{name}<ChevronRight className="room-arrow" size={17}/></span></button>)}
          </div>
          <button type="button" className="character-gallery-guide" onClick={onGuide}><Character mood="confiante"/><span><strong>Precisa de ajuda?</strong><small>Abra o guia</small></span><ChevronRight size={16}/></button>
        </div>
        <div className={"gallery-scene tone-" + room.tone}>
          <div className={"gallery-art room-art-" + room.tone} key={room.tone} role="img" aria-label={"Escultura conceitual do ambiente " + room.name}/>
          <div className="gallery-controls"><button type="button" aria-label="Ambiente anterior" onClick={()=>step(-1)}><ArrowLeft size={19}/></button><button type="button" aria-label="Próximo ambiente" onClick={()=>step(1)}><ArrowRight size={19}/></button></div>
        </div>
        <div className="showroom-stage-copy" aria-live="polite" key={room.group}>
          <div className="masterpiece-stage-intro">
          <span className="showroom-count">{entries.length.toLocaleString("pt-BR")} produtos cadastrados</span>
          <h3>{room.label}</h3><p>{room.description}</p>
          <button type="button" onClick={() => onExplore(room.group, room.label)} className="showroom-stage-cta">Explorar ambiente <ArrowRight size={20}/></button>
          </div>
          <div className="showroom-shelf"><h4>Encontre neste ambiente</h4>{sample.map(product => <button key={product.code} type="button" onClick={() => onProduct(product)}><span>{displayProductName(product.name)}<small>{product.laboratory || "Consultar laboratório"}</small></span><ArrowUpRight size={16}/></button>)}{!sample.length && <p>Consulte a equipe para mais informações.</p>}<small>Disponibilidade e preços sujeitos à confirmação.</small></div>
        </div>
      </div>
    </section>
  </>;
}
