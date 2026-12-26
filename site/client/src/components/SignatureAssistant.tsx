import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, MapPin, Search, Stethoscope } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Link } from "wouter";
import { catalog } from "@/data/catalog";
import { matchesProductQuery, displayProductName, suggestProductQuery } from "@/lib/signature-catalog";

type Props = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  contactUrl: string;
  onSearch: (query: string) => void;
  onLocation: () => void;
};

export default function SignatureAssistant({ contactUrl, onSearch, onLocation, open: controlledOpen, onOpenChange }: Props) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = (value: boolean) => {setInternalOpen(value); onOpenChange?.(value); if (!value) {setInput(""); setQuery("");}};
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const results = useMemo(() => query ? catalog.filter(item => matchesProductQuery(item, query)) : [], [query]);

  const suggestion = useMemo(()=>query && !results.length ? suggestProductQuery(catalog,query) : null,[query,results.length]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (input.trim()) setQuery(input.trim());
  }

  return <Dialog open={open} onOpenChange={value => { setOpen(value); if (!value) { setInput(""); setQuery(""); } }}>
    <DialogTrigger asChild>
      <button type="button" className="signature-assistant-launch" aria-label="Abrir guia Farmaville">
        <span className="signature-mascot-avatar" aria-hidden="true" />
        <span>Guia Farmaville</span>
      </button>
    </DialogTrigger>
    <DialogContent className="signature-assistant-dialog">
      <DialogHeader>
        <DialogTitle>Como posso ajudar?</DialogTitle>
        <DialogDescription>Guia de navegação do catálogo. Não faz diagnóstico, indicações de medicamentos ou avaliação de receitas.</DialogDescription>
      </DialogHeader>
      <div className="signature-assistant-greeting">
        <div className="signature-mascot-avatar" role="img" aria-label="Mascote oficial da Farmaville"/>
        <p>Olá! Digite o nome comercial, código ou laboratório de um produto que você já procura.</p>
      </div>
      <form className="signature-assistant-search" onSubmit={submit}>
        <label htmlFor="assistant-product">Nome, SKU ou laboratório</label>
        <div><input id="assistant-product" value={input} onChange={event => setInput(event.target.value)} maxLength={120} required placeholder="Ex.: Intimus"/><button type="submit" aria-label="Buscar no catálogo"><Search size={19}/></button></div>
      </form>
      {query && <div className="signature-assistant-results" aria-live="polite">
        <strong>{results.length ? `${results.length} resultado(s) no catálogo` : "Não encontramos esse produto."}</strong>
        {suggestion && <button type="button" onClick={()=>{setInput(suggestion);setQuery(suggestion);}}>Você quis dizer {suggestion}? <ArrowRight size={16}/></button>}
        {results.slice(0, 3).map(product => <Link key={product.code} href={`/produto/${product.code}`} onClick={() => setOpen(false)}><span>{displayProductName(product.name)}</span><ArrowRight size={16}/></Link>)}
        {!!results.length && <button type="button" onClick={() => { onSearch(query); setOpen(false); }}>Ver todos os resultados <ArrowRight size={16}/></button>}
      </div>}
      <div className="signature-assistant-options">
        <button type="button" onClick={() => { onLocation(); setOpen(false); }}>Localização e horários <MapPin size={18}/></button>
        <a href={contactUrl} target="_blank" rel="noreferrer">Dúvidas? Falar com a equipe <Stethoscope size={18}/></a>
      </div>
    </DialogContent>
  </Dialog>;
}
