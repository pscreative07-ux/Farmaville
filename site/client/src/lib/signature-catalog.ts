export const normalizeText = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export function groupKey(value: string): string {
  const group = normalizeText(value).toUpperCase();
  if (group === "GENERICO" || group === "GENERICOS") return "GENERICOS";
  return group;
}

export function matchesDepartment(group: string, selected: string): boolean {
  const key = groupKey(group);
  if (selected === "TODOS") return true;
  if (selected === "MEDICAMENTOS") return ["GENERICOS", "ETICO", "SIMILAR ONEROSO", "SIMILAR/BONIFICADO"].includes(key);
  if (selected === "BEBE") return ["FRALDAS", "LEITES"].includes(key);
  if (selected === "VITAMINAS_SUPLEMENTOS") return ["VITAMINAS", "SUPLEMENTACAO"].includes(key);
  return key === selected;
}

export function matchesProductQuery(product: {code: string; name: string; laboratory: string; group: string}, query: string): boolean {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  const searchable = normalizeText([product.code, product.name, product.laboratory, product.group].join(" "));
  return tokens.every(token => searchable.includes(token));
}

export function groupName(group: string): string {
  const names: Record<string,string> = {
    TODOS: "Todos", MEDICAMENTOS: "Medicamentos", GENERICOS: "Genéricos", ETICO: "Éticos",
    BEBE: "Bebê e criança", VITAMINAS_SUPLEMENTOS: "Vitaminas e suplementos", PERFUMARIA: "Perfumaria",
    CONVENIENCIA: "Conveniência", FRALDAS: "Fraldas", LEITES: "Leites", LIMPEZA: "Limpeza",
    SUPLEMENTACAO: "Suplementação", VITAMINAS: "Vitaminas", HOSPITALAR: "Hospitalar",
    "SIMILAR/BONIFICADO": "Similares", "SIMILAR ONEROSO": "Similares onerosos",
    "SEM GRUPO": "Sem categoria", VAREJINHO: "Linha capilar",
  };
  return names[group] ?? group;
}

// Only change presentation casing; preserve the original catalog record and SKU.
export function displayProductName(name: string): string {
  return name.toLocaleLowerCase("pt-BR").replace(/(^|\s)([a-zà-ÿ])/g, (_, space: string, letter: string) => space + letter.toLocaleUpperCase("pt-BR"));
}

// Never infer the regulatory status from the name. Unknown non-medicine records
// get a neutral confirmation message rather than a prescription warning.
export function prescriptionPresentation(group: string, status: string) {
  const medicine = matchesDepartment(group, "MEDICAMENTOS");
  if (status === "required") return {label: "Receita necessária", warning: true, detail: "Confirme as condições de atendimento com a farmácia."};
  if (status === "not_required") return {label: "Receita não necessária", warning: false, detail: "Confirme a disponibilidade com a loja."};
  if (medicine) return {label: "Verificar necessidade de receita", warning: true, detail: "A confirmação depende da regra do produto e da análise da farmácia."};
  return {label: "Informações do produto a confirmar", warning: false, detail: "Consulte a equipe sobre o item e sua disponibilidade."};
}

// One- or two-edit suggestions, never used to replace the user's query silently.
function boundedDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let previous = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j-1]+1, previous[j]+1, previous[j-1]+Number(a[i-1] !== b[j-1]));
    previous = next;
  }
  return previous[b.length];
}
export function suggestProductQuery(products: {name:string; laboratory:string}[], query:string): string | null {
  const normalized = normalizeText(query);
  if (!/^[a-z]{4,30}$/.test(normalized)) return null;
  const words = new Set(products.flatMap(p => normalizeText(p.name + " " + p.laboratory).split(/[^a-z]+/).filter(w=>w.length>=4)));
  const threshold = normalized.length >= 7 ? 2 : 1;
  let best: string | null = null;
  let distance = threshold + 1;
  for (const word of Array.from(words)) {
    const d = boundedDistance(normalized, word);
    if (d < distance) {distance = d; best = word;}
    else if (d === distance && word !== best) {best = null;}
  }
  return distance > 0 && best ? best : null;
}
