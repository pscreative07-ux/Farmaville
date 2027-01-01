// Evaluate locally, before any commerce action or optional network classifier.
/** Conservative routing only; never a diagnosis or clinical triage. */
export function careRoute(input: string): "urgent" | "crisis" | "pharmacy" | null {
  const text = input.normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase().replace(/[^a-z0-9]+/g," ").trim()
    .replace(/\b(n|naum|nao)\b/g,"nao")
    .replace(/\b(ta|tah|esta)\b/g,"esta");
  if (/\b(suicid\w*|me matar|me mata[r]? agora|me machucar|me cortar|quero morrer|queria morrer|nao quero (mais viver|viver mais|viver)|tirar (a |minha |a minha )?vida|acabar com (minha|a minha) vida|se matar|se machucar|auto ?mutil\w*|auto ?les\w*)\b/.test(text)) return "crisis";
  // Always handle third-party reports and colloquial descriptions before search.
  const risks = [
    /\b(nao (esta |esta mais |estava |consegue |esta conseguindo |ta conseguindo |to conseguindo |conseguimos |conseguindo |estou conseguindo )?(respir\w*|acord\w*|respond\w*)|parou de respirar|sem respiracao|respiracao parou|sufocando)\b/,
    /\b(?:(?:bebe|filh[oa]|crianca|ele|ela)\b.{0,22}\b(?:esta|ficando|ficou|ficaram|ficando com)|(?:labios?|boca|pele|corpo)(?:\s+(?:esta|ficou|ficando|estao))?)\s+(?:ficando\s+)?(?:rox[oa]s?|roxinh[oa]s?|azulad[oa]s?|arrox\w*|azul)\b/,
    /\b(beb[iue]\w*|ingeri\w*|engoli\w*|engolu\w*|tomou|tomei|inal\w*|comeu|mistur\w*|intoxic\w*|envenen\w*)\b.{0,48}\b(agua sanitaria|cloro|alvejante|detergente|desinfetante|produto[s]? de limpeza|veneno|inseticida|soda caustica|querosene|limpa piso|alcool de limpeza)\b/,
    /\b(engol\w*|inger\w*|comeu|colocou na boca)\b.{0,48}\b(pilh[as]+|baterias?|imas?|moedas?|vidro|objetos? (?:pontiagud\w*|cortant\w*))\b/,
    /\b(garganta|via aerea|gargantinha)\b.{0,32}\b(fech\w*|inch\w*|trav\w*)\b/,
    /\b(nao (?:consigo|consegue|esta conseguindo) engolir (?:a )?saliva|lingua (?:esta |ficou |ficando )?inchad\w*|rosto (?:esta |ficou |ficando )?inchad\w*)\b/,
    /\b(rosto torto|face torta|boca torta|sorriso torto|fala (enrolada|arrastada)|dificuldade (para|pra|de) falar|fraqueza (em |de )?um lado|perdeu (a )?fala)\b/,
    /\b(nao (para|parou|consigo parar|esta parando|estanca) (de )?(o )?(sangr\w*|sangue)|sangrando (muito|sem parar)|hemorragia|sangue nao (para|estanca)|sangramento (que )?nao para)\b/,
  ];
  if (risks.some(re=>re.test(text))) return "urgent";
  // Narrow, explicit negation only: don't suppress other independent risk terms.
  // Negated medical content still routes to human help (never commerce).
  const urgencyText = text.replace(/\bnao (?:estou com|esta com|tenho|tem|sinto|sente) (?:dor (?:no|de) peito|falta de ar)\b/g, " ");
  if (/\b(passando mal|passei mal|to mal|estou muito mal|sinto muito mal|falta de ar|sem ar|nao (estou |to )?cons[ie]g\w* respirar|dificuldade (para |de |pra )?respirar|nao respira|nao (acorda|responde)|dor (no |forte no |de )?peito|desmai\w*|convuls\w*|intoxic\w*|overdose|emergencia|socorro|engasg\w*|envenen\w*|avc|infarto|sangramento intenso|inconsciente|tomei (muitos|varios|demais|uma cartela|todos|um monte|uma caixa|[0-9]{2,3} comprimidos))\b/.test(urgencyText)) return "urgent";
  if (urgencyText!==text) return "pharmacy";
  if (/\b(doses?|comprimidos?|tomei|tomou|inger\w*|engol\w*|machuc\w*|sangr\w*|garganta|respir\w*|reacao aler\w*|dipirona|paracetamol|ibuprofeno|amoxicilina|losartana|fluoxetina|sertralina|dosagem|tomar|posologia|tratamento|tratar|curar|remedios?|medicamentos?|indicacao|indica|recomenda|dor(es)?|febre|tosse|gripe|gravida|gestante|alergi\w*|interacao|sintomas?|efeitos? colaterais|contraindicacao|combinar|misturar|receitas?|prescricao|diagnostico|pressao|diabetes|ansiedade|depressao|serve para|crianca pode|bebe pode|controlados?|tarja|antibiotico\w*|rivotril|clonazepam|alprazolam|diazepam|zolpidem|vitaminas?|suplementos?)\b/.test(text)) return "pharmacy";
  return null;
}
