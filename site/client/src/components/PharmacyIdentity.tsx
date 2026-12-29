import {BadgeCheck,MapPin} from "lucide-react";
export default function PharmacyIdentity(){
 const fields=[
  ["Razão social",import.meta.env.VITE_PHARMACY_LEGAL_NAME],
  ["CNPJ",import.meta.env.VITE_PHARMACY_CNPJ],
  ["CRF-GO",import.meta.env.VITE_PHARMACY_CRF],
  ["Licença sanitária",import.meta.env.VITE_PHARMACY_LICENSE],
  ["AFE",import.meta.env.VITE_PHARMACY_AFE]
 ];
 return <section className="fv-identity" aria-labelledby="pharmacy-heading">
  <div><span><MapPin size={16}/> Vila Brasil · Anápolis</span><h2 id="pharmacy-heading">Farmaville Farmácia</h2>
  <p>Av. Goiás, 2641 · CEP 75144-355</p>
  <p>Farmacêutico · Lucas Antônio</p><a href="tel:+5562991089398">(62) 99108-9398</a>
  {import.meta.env.VITE_PHARMACY_EMAIL&&<p>{import.meta.env.VITE_PHARMACY_EMAIL}</p>}</div>
  <div><span><BadgeCheck size={17}/> Identificação da farmácia</span>
  <dl>{fields.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value?.trim()||"A confirmar"}</dd></div>)}</dl>
  <small>Vitrine de consulta. Medicamentos ficam fora da seleção online.</small></div>
 </section>
}
