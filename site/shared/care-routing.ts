// Evaluate locally, before any commerce action or optional network classifier.
export function careRoute(input: string) {
  const text = input.normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  if (/\b(suicid\w*|me matar|me mata[r]? agora|me machucar|me cortar|quero morrer|queria morrer|nao quero (mais viver|viver mais|viver)|tirar (a |minha |a minha )?vida|acabar com (minha|a minha) vida|se matar|se machucar|auto ?mutil\w*|auto ?les\w*)\b/.test(text)) return "crisis";
  if (/\b(passando mal|passei mal|to mal|estou muito mal|sinto muito mal|falta de ar|sem ar|nao (estou |to )?cons[ie]g\w* respirar|dificuldade (para |de |pra )?respirar|nao respira|nao (acorda|responde)|dor (no |forte no |de )?peito|desmai\w*|convuls\w*|intoxic\w*|overdose|emergencia|socorro|engasg\w*|envenen\w*|avc|infarto|sangramento intenso|inconsciente|tomei (muitos|varios|demais|uma cartela|todos|um monte|[0-9]+ comprimidos))\b/.test(text)) return "urgent";
  if (/\b(doses?|dosagem|tomar|posologia|tratamento|tratar|curar|remedios?|medicamentos?|indicacao|indica|recomenda|dor(es)?|febre|tosse|gripe|gravida|gestante|alergi\w*|interacao|sintomas?|efeitos? colaterais|contraindicacao|combinar|misturar|receitas?|prescricao|diagnostico|pressao|diabetes|ansiedade|depressao|serve para|crianca pode|bebe pode|controlados?|tarja|antibiotico\w*|rivotril|clonazepam|alprazolam|diazepam|zolpidem|vitaminas?|suplementos?)\b/.test(text)) return "pharmacy";
  return null;
}
