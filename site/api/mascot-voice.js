// shared/store-location.ts
var street = "Av. Goi\xE1s, 2641, Loja 01";
var district = "Vila Calixto Abr\xE3o";
var city = "An\xE1polis \u2014 GO";
var locationReply = `Estamos na ${street}, ${district}, ${city}.`;
var mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${street}, ${city}`);

// shared/voice-replies.ts
var fixed = /* @__PURE__ */ new Set([
  "Abra sua sacola para conferir os itens, as quantidades e os valores de refer\xEAncia.",
  "Conhe\xE7a o guia de cuidado e os ambientes do showroom.",
  "Digite o nome do produto ou pergunte sobre a loja.",
  "Encontrei este item no cat\xE1logo. O pre\xE7o \xE9 de refer\xEAncia e a disponibilidade deve ser confirmada.",
  "Encontrei mais op\xE7\xF5es no cat\xE1logo. Confira os detalhes.",
  locationReply,
  "Este \xE9 o pre\xE7o de refer\xEAncia cadastrado. Confirme o valor e a disponibilidade com a loja.",
  "Estes s\xE3o os pre\xE7os de refer\xEAncia dos produtos encontrados. Selecione o item que procura.",
  "Explore os cinco departamentos da Farmaville pelo showroom.",
  "Fale com Lucas Ant\xF4nio e a equipe pelo WhatsApp oficial: (62) 99108-9398.",
  "Informe um nome comercial, SKU ou laborat\xF3rio para eu buscar no cat\xE1logo.",
  "Na central de canais, voc\xEA encontra o cat\xE1logo, o WhatsApp e as informa\xE7\xF5es de retirada. Os pedidos e a disponibilidade s\xE3o confirmados pela equipe.",
  "Nosso hor\xE1rio informado \xE9 de segunda a sexta, das 8h \xE0s 19h; s\xE1bado, das 8h \xE0s 13h; domingo fechado. Confirme hor\xE1rios em feriados com a equipe.",
  "N\xE3o consigo avaliar emerg\xEAncias. Procure atendimento de urg\xEAncia imediatamente ou ligue 192 (SAMU).",
  "N\xE3o consigo avaliar sintomas, receitas, doses ou seguran\xE7a de medicamentos. Fale com Lucas Ant\xF4nio e a equipe farmac\xEAutica.",
  "N\xE3o encontrei esse termo no cat\xE1logo. Tente o nome exato ou converse com nossa equipe.",
  "N\xE3o h\xE1 outras op\xE7\xF5es nessa busca. Tente um nome mais espec\xEDfico.",
  "O cat\xE1logo n\xE3o garante estoque em tempo real. Confirme a disponibilidade com a equipe.",
  "O link oficial do Instagram ainda ser\xE1 disponibilizado. Enquanto isso, posso levar voc\xEA \xE0 central de canais ou \xE0 equipe pelo WhatsApp.",
  "O link oficial do TikTok ainda ser\xE1 disponibilizado. Enquanto isso, posso levar voc\xEA \xE0 central de canais ou \xE0 equipe pelo WhatsApp.",
  "O link oficial do iFood ainda ser\xE1 disponibilizado. Enquanto isso, posso levar voc\xEA \xE0 central de canais ou \xE0 equipe pelo WhatsApp.",
  "Ol\xE1! Posso ajudar a encontrar um produto, consultar hor\xE1rios, localiza\xE7\xE3o ou falar com a equipe.",
  "Para sua seguran\xE7a, fale com Lucas Ant\xF4nio e a equipe farmac\xEAutica. N\xE3o forne\xE7o orienta\xE7\xE3o m\xE9dica.",
  "Para sua seguran\xE7a, n\xE3o indico medicamentos, doses nem avalio receitas. O Lucas Ant\xF4nio e a equipe podem orientar voc\xEA pelo WhatsApp.",
  "Por nada! Estou aqui quando precisar. \u{1F60A}",
  "Posso levar voc\xEA \xE0 \xE1rea de servi\xE7os e ao atendimento farmac\xEAutico.",
  "Primeiro me diga qual produto voc\xEA quer adicionar.",
  "Qual produto voc\xEA gostaria de consultar? Digite o nome comercial ou c\xF3digo.",
  "Veja as informa\xE7\xF5es sobre o programa de novidades da Farmaville.",
  "Voc\xEA pode acessar o canal oficial da Farmaville no Instagram.",
  "Voc\xEA pode acessar o canal oficial da Farmaville no TikTok.",
  "Voc\xEA pode acessar o canal oficial da Farmaville no iFood.",
  "Voc\xEA pode explorar este departamento no cat\xE1logo. Se tiver um produto espec\xEDfico em mente, informe seu nome para eu localizar.",
  "Voc\xEA pode explorar os departamentos ou informar o nome exato do produto aqui.",
  "Voc\xEA pode organizar sua compra para entrega ou retirada. A equipe confirma disponibilidade, prazo e valor antes de concluir."
]);
var counted = [
  /^Encontrei [1-9]\d{0,3} item\(ns\) no catálogo\. Os valores são de referência e a disponibilidade deve ser confirmada\.$/,
  /^Encontrei [1-9]\d{0,3} item\(ns\) no catálogo\. Selecione para conferir os detalhes\. A disponibilidade e o preço precisam ser confirmados pela loja\.$/,
  /^Escolha o produto abaixo para adicionar (?:[1-9]|10) unidade\(s\) à sacola\. Você poderá conferir antes de concluir\.$/
];
function isApprovedVoiceReply(value) {
  return typeof value === "string" && value.length <= 400 && (fixed.has(value) || counted.some((pattern) => pattern.test(value)));
}

// server/mascot-voice.ts
function voiceConfig(env = process.env) {
  try {
    if (env.FARMAVILLE_VOICE_ENABLED !== "true" || !env.FARMAVILLE_VOICE_URL || !env.FARMAVILLE_VOICE_TOKEN || !env.FARMAVILLE_VOICE_ID) return null;
    const url = new URL(env.FARMAVILLE_VOICE_URL);
    if (url.protocol !== "https:" || url.username || url.password || url.hash || url.search) return null;
    return { url: url.href, token: env.FARMAVILLE_VOICE_TOKEN, voice: env.FARMAVILLE_VOICE_ID };
  } catch {
    return null;
  }
}
async function synthesizeApproved(text, config, fetcher = fetch) {
  if (!isApprovedVoiceReply(text)) return null;
  const response = await fetcher(config.url, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(12e3),
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + config.token },
    body: JSON.stringify({ text, voice_id: config.voice, locale: "pt-BR", format: "mp3" })
  });
  if (!response.ok || !/^audio\/mpeg(?:;|$)/i.test(response.headers.get("content-type") || "")) return null;
  if (Number(response.headers.get("content-length") || 0) > 2e6) return null;
  const reader = response.body?.getReader();
  if (!reader) return null;
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        size += value.length;
        if (size > 2e6) {
          await reader.cancel();
          return null;
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }
  if (size < 100) return null;
  return Buffer.concat(chunks, size);
}
async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.statusCode = req.method === "GET" ? 200 : req.method === "POST" ? 503 : 405;
  res.end(JSON.stringify(req.method === "GET" ? { enabled: false } : { error: "disabled_static_voice_bank" }));
}
export {
  handler as default,
  synthesizeApproved,
  voiceConfig
};
