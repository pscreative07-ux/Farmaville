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
    "SEM GRUPO": "Sem categoria", VAREJINHO: "Varejo",
  };
  return names[group] ?? group;
}
