import { FileText, MapPin } from "lucide-react";
import { city, district, mapsUrl, street } from "@shared/store-location";
import { pharmacy } from "@/lib/pharmacy";

export default function PharmacyIdentity() {
  const fields = [
    ["Razão social", pharmacy.name],
    ["CNPJ", pharmacy.cnpj],
    ["CRF-GO", pharmacy.crf],
    ["Alvará sanitário municipal", pharmacy.license],
    ["AFE da Anvisa", pharmacy.afe || "A confirmar"],
  ];
  return (
    <section className="fv-identity" id="identificacao" aria-labelledby="pharmacy-heading">
      <div>
        <span><MapPin size={16} /> {city}</span>
        <h2 id="pharmacy-heading">Farmaville Farmácia</h2>
        <p>{street}<br />{district} · {city}</p>
        <a href={mapsUrl} target="_blank" rel="noreferrer">Ver no mapa ↗</a>
        <p>Farmacêutico · Lucas Antônio</p>
        <a href="tel:+5562991089398">(62) 99108-9398</a>
        {pharmacy.email && <p>{pharmacy.email}</p>}
      </div>
      <div>
        <span><FileText size={17} /> Identificação da farmácia</span>
        <dl>{fields.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}</dl>
        <small>Esta vitrine é exclusiva para consulta de itens de cuidado pessoal. Não oferecemos medicamentos pelo site.</small>
      </div>
    </section>
  );
}
