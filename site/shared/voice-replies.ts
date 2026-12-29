/** Exact storefront reply allowlist: visitors never submit arbitrary scripts to the voice provider. */
const fixed = new Set<string>([
 "Abra sua sacola para conferir os itens, as quantidades e os valores de referência.",
 "Conheça o guia de cuidado e os ambientes do showroom.",
 "Digite o nome do produto ou pergunte sobre a loja.",
 "Encontrei este item no catálogo. O preço é de referência e a disponibilidade deve ser confirmada.",
 "Encontrei mais opções no catálogo. Confira os detalhes.",
 "Estamos na Av. Goiás, 2641, Vila Brasil, Anápolis — GO, CEP 75144-355.",
 "Este é o preço de referência cadastrado. Confirme o valor e a disponibilidade com a loja.",
 "Estes são os preços de referência dos produtos encontrados. Selecione o item que procura.",
 "Explore os cinco departamentos da Farmaville pelo showroom.",
 "Fale com Lucas Antônio e a equipe pelo WhatsApp oficial: (62) 99108-9398.",
 "Informe um nome comercial, SKU ou laboratório para eu buscar no catálogo.",
 "Na central de canais, você encontra o catálogo, o WhatsApp e as informações de retirada. Os pedidos e a disponibilidade são confirmados pela equipe.",
 "Nosso horário informado é de segunda a sexta, das 8h às 19h; sábado, das 8h às 13h; domingo fechado. Confirme horários em feriados com a equipe.",
 "Não consigo avaliar emergências. Procure atendimento de urgência imediatamente ou ligue 192 (SAMU).",
 "Não consigo avaliar sintomas, receitas, doses ou segurança de medicamentos. Fale com Lucas Antônio e a equipe farmacêutica.",
 "Não encontrei esse termo no catálogo. Tente o nome exato ou converse com nossa equipe.",
 "Não há outras opções nessa busca. Tente um nome mais específico.",
 "O catálogo não garante estoque em tempo real. Confirme a disponibilidade com a equipe.",
 "O link oficial do Instagram ainda será disponibilizado. Enquanto isso, posso levar você à central de canais ou à equipe pelo WhatsApp.",
 "O link oficial do TikTok ainda será disponibilizado. Enquanto isso, posso levar você à central de canais ou à equipe pelo WhatsApp.",
 "O link oficial do iFood ainda será disponibilizado. Enquanto isso, posso levar você à central de canais ou à equipe pelo WhatsApp.",
 "Olá! Posso ajudar a encontrar um produto, consultar horários, localização ou falar com a equipe.",
 "Para sua segurança, fale com Lucas Antônio e a equipe farmacêutica. Não forneço orientação médica.",
 "Para sua segurança, não indico medicamentos, doses nem avalio receitas. O Lucas Antônio e a equipe podem orientar você pelo WhatsApp.",
 "Por nada! Estou aqui quando precisar. 😊",
 "Posso levar você à área de serviços e ao atendimento farmacêutico.",
 "Primeiro me diga qual produto você quer adicionar.",
 "Qual produto você gostaria de consultar? Digite o nome comercial ou código.",
 "Veja as informações sobre o programa de novidades da Farmaville.",
 "Você pode acessar o canal oficial da Farmaville no Instagram.",
 "Você pode acessar o canal oficial da Farmaville no TikTok.",
 "Você pode acessar o canal oficial da Farmaville no iFood.",
 "Você pode explorar este departamento no catálogo. Se tiver um produto específico em mente, informe seu nome para eu localizar.",
 "Você pode explorar os departamentos ou informar o nome exato do produto aqui.",
 "Você pode organizar sua compra para entrega ou retirada. A equipe confirma disponibilidade, prazo e valor antes de concluir."
]);
const counted = [
 /^Encontrei [1-9]\d{0,3} item\(ns\) no catálogo\. Os valores são de referência e a disponibilidade deve ser confirmada\.$/,
 /^Encontrei [1-9]\d{0,3} item\(ns\) no catálogo\. Selecione para conferir os detalhes\. A disponibilidade e o preço precisam ser confirmados pela loja\.$/,
 /^Escolha o produto abaixo para adicionar (?:[1-9]|10) unidade\(s\) à sacola\. Você poderá conferir antes de concluir\.$/
];
export function isApprovedVoiceReply(value:unknown):value is string{
 return typeof value==="string"&&value.length<=400&&(fixed.has(value)||counted.some(pattern=>pattern.test(value)));
}
