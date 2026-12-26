import { useMemo, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Baby, Heart, HeartPulse, MapPin, PackageCheck, Search, Sparkles, Stethoscope, Truck, Clock3 } from "lucide-react";
import { catalog } from "@/data/catalog";
import { matchesDepartment } from "@/lib/signature-catalog";

const rooms = [
  { name: "Medicamentos", group: "MEDICAMENTOS", icon: HeartPulse, label: "Medicamentos", description: "Encontre pelo nome comercial, laboratório ou código. Confirme a disponibilidade com nossa equipe.", tone: "medicine" },
  { name: "Vitaminas", group: "VITAMINAS_SUPLEMENTOS", icon: Sparkles, label: "Vitaminas e suplementos", description: "Explore os produtos cadastrados deste departamento e consulte a equipe quando precisar.", tone: "nutrition" },
  { name: "Beleza", group: "PERFUMARIA", icon: Heart, label: "Beleza e perfumaria", description: "Conheça os produtos de higiene, beleza e cuidado pessoal disponíveis no catálogo.", tone: "beauty" },
  { name: "Bebê e criança", group: "BEBE", icon: Baby, label: "Bebê e criança", description: "Explore fraldas e leites cadastrados para facilitar a busca da família.", tone: "baby" },
  { name: "Limpeza", group: "LIMPEZA", icon: PackageCheck, label: "Limpeza", description: "Encontre os produtos cadastrados neste departamento para cuidar da sua casa.", tone: "home" },
];

type Props = {
  onExplore: (group: string, name: string) => void;
  onProduct: (product: (typeof catalog)[number]) => void;
  contactUrl: string;
  whatsappUrl: string;
};

export default function ShowroomExperience({ onExplore, onProduct, contactUrl, whatsappUrl }: Props) {
  const [selected, setSelected] = useState(2);
  const room = rooms[selected];
  const entries = useMemo(() => catalog.filter(item => matchesDepartment(item.group, room.group)), [room.group]);
  const sample = useMemo(() => entries.slice(0, 3), [entries]);
  return <>
    <section id="inicio" className="signature-hero showroom-welcome">
      <div className="showroom-hero-inner">
        <div className="showroom-hero-copy">
          <div className="showroom-location"><MapPin size={15}/> ANÁPOLIS, GO</div>
          <h1>Seu cuidado<br/>tem <em>um lugar.</em></h1>
          <p>Uma farmácia de verdade, com jeitos diferentes de encontrar o que você precisa.</p>
          <div className="immersive-hero-actions"><a className="showroom-enter" href="#categorias">Explorar showroom <ArrowDown size={19}/></a><button type="button" className="immersive-search-link" onClick={() => onExplore("TODOS", "Catálogo")}>Buscar produto <Search size={17}/></button></div>
        </div>
        <img className="showroom-campaign-art" src="/farmaville/showroom-concept.webp" alt="Composição artística de uma cruz em cerâmica azul-petróleo em um espaço de arcos" fetchPriority="high"/>
      </div>
      <div className="showroom-concierge">
        <div className="showroom-concierge-person">
          <img src="/farmaville/lucas.webp" alt="Lucas Antônio" />
          <div><strong>Lucas Antônio</strong><span>Farmacêutico da Farmaville</span></div>
        </div>
        <div className="showroom-concierge-copy">Atendimento de verdade, perto de você.</div>
        <a href={contactUrl} target="_blank" rel="noreferrer">Falar com a equipe <ArrowUpRight size={18}/></a>
        <a href={whatsappUrl} target="_blank" rel="noreferrer">Enviar receita <ArrowUpRight size={18}/></a>
        <a href="#contato">Visitar a loja <ArrowUpRight size={18}/></a>
      </div>
      <div className="showroom-bottom"><span><PackageCheck size={18}/> Entrega local</span><span><Clock3 size={18}/> Retirada na loja</span><span><Stethoscope size={18}/> Orientação farmacêutica</span><small>Condições e disponibilidade sob confirmação.</small></div>
    </section>
    <section id="categorias" className="showroom-floor">
      <header className="showroom-floor-title">
        <div><h2>Escolha seu <em>ambiente.</em></h2><p>Explore o cuidado no seu ritmo.</p></div>
        <button type="button" onClick={() => onExplore("TODOS", "Catálogo")} className="showroom-all"><Search size={17}/> Buscar no catálogo <ArrowRight size={17}/></button>
      </header>
      <div className="showroom-room-list" aria-label="Ambientes da farmácia">
        {rooms.map(({name, group}, i) => <button type="button" key={group} aria-pressed={selected === i} className={selected === i ? "showroom-room is-selected" : "showroom-room"} onClick={() => setSelected(i)}>
          <span className={"showroom-room-thumb room-art-" + rooms[i].tone} aria-hidden="true"/><span className="immersive-room-label">{name}<ArrowUpRight className="room-arrow" size={17}/></span>
        </button>)}
      </div>
      <div className={"showroom-stage tone-" + room.tone} aria-live="polite">
        <div className={"showroom-stage-art room-art-" + room.tone} aria-hidden="true" key={room.tone}/>
        <div className="showroom-stage-copy" key={room.group}>
          <span className="showroom-count">{entries.length.toLocaleString("pt-BR")} produtos cadastrados</span>
          <h3>{room.label}</h3><p>{room.description}</p>
          <button type="button" onClick={() => onExplore(room.group, room.label)} className="showroom-stage-cta">Explorar ambiente <ArrowRight size={20}/></button>
        </div>
        <div className="showroom-shelf">
          <h4>Encontre neste ambiente</h4>
          {sample.map(product => <button key={product.code} type="button" onClick={() => onProduct(product)}><span>{product.name}<small>{product.laboratory || "Consultar laboratório"}</small></span><ArrowUpRight size={18}/></button>)}
          {!sample.length && <p>Consulte a equipe para mais informações.</p>}
          <small>Disponibilidade e preços sujeitos à confirmação.</small>
        </div>
      </div>
    </section>
  </>;
}
