import { locationReply } from "../../../shared/store-location.ts";
import { normalizeText, matchesProductQuery, suggestProductQuery } from "./signature-catalog.ts";
export type CompanionProduct = {code:string;name:string;laboratory:string;group:string};
export type CompanionReply = {text:string; mood:"sorriso"|"alegria"|"curioso"|"preocupado"; products?: CompanionProduct[]; contact?:boolean; map?:boolean; catalog?:boolean; cart?:boolean; suggestion?:string};
const medical = /\b(dose|dosagem|tomar|usar|posologia|tratamento|tratar|curar|remedio para|medicamento para|qual remedio|qual medicamento|o que tomar|indicacao|indica|recomenda|dor|febre|tosse|gripe|gravida|gestante|alergia|interacao|sintoma|efeito colateral|contraindicacao|combinar|misturar|receita|prescricao|diagnostico|pressao|diabetes|ansiedade|emergencia)\b/;
export function companionReply(raw:string, products:CompanionProduct[]):CompanionReply {
 const q=normalizeText(raw).replace(/[?!.,;:]+/g," ").replace(/\s+/g," ").trim();
 if (!q) return {text:"Digite o nome do produto ou pergunte sobre a loja.",mood:"curioso"};
 // Requests for medical guidance take precedence over product matching.
 if(medical.test(q))return {text:"Para sua segurança, não indico medicamentos, doses nem avalio receitas. O Lucas Antônio e a equipe podem orientar você pelo WhatsApp.",mood:"preocupado",contact:true};
 if(/\b(horario|horarios|abre|aberto|fecha|fechado|funcionamento|domingo|sabado|feriado)\b/.test(q))return {text:"Nosso horário informado é de segunda a sexta, das 8h às 19h; sábado, das 8h às 13h; domingo fechado. Confirme horários em feriados com a equipe.",mood:"sorriso",contact:true};
 if(/\b(endereco|localizacao|onde fica|como chegar|mapa|localidade)\b/.test(q))return {text:locationReply,mood:"alegria",map:true};
 if(/\b(telefone|whatsapp|contato|farmaceutico|lucas|atendente|humano)\b/.test(q))return {text:"Fale com Lucas Antônio e a equipe pelo WhatsApp oficial: (62) 99108-9398.",mood:"sorriso",contact:true};
 if(/\b(entrega|frete|retirada|delivery|cep)\b/.test(q))return {text:"Você pode organizar sua compra para entrega ou retirada. A equipe confirma disponibilidade, prazo e valor antes de concluir.",mood:"sorriso",contact:true,cart:true};
 if(/\b(sacola|carrinho|pedido|pedidos|checkout)\b/.test(q))return {text:"Abra sua sacola para conferir os itens, as quantidades e os valores de referência.",mood:"sorriso",cart:true};
 if(/^(oi|ola|bom dia|boa tarde|boa noite|tudo bem|obrigad[oa])$/.test(q))return {text:"Olá! Posso ajudar a encontrar um produto, consultar horários, localização ou falar com a equipe.",mood:"alegria",catalog:true};
 if(/^(catalogo|produtos|departamentos|buscar produto)$/.test(q))return {text:"Você pode explorar os departamentos ou informar o nome exato do produto aqui.",mood:"sorriso",catalog:true};
 const term=q.replace(/^(?:ola |oi )?(?:voce tem |voces tem |tem |quero comprar |quero |procuro |estou procurando |buscar |pesquisar |quanto custa |qual o preco d[oea] |preco d[oea] |valor d[oea] )/,"").trim();
 if(term.length<3)return {text:"Informe um nome comercial, SKU ou laboratório para eu buscar no catálogo.",mood:"curioso"};
 const matches=products.filter(p=>matchesProductQuery(p,term));
 if(matches.length)return {text:`Encontrei ${matches.length} item(ns) no catálogo. Selecione para conferir os detalhes. A disponibilidade e o preço precisam ser confirmados pela loja.`,mood:"alegria",products:matches.slice(0,3),catalog:true};
 const suggestion=suggestProductQuery(products,term);
 return {text:"Não encontrei esse termo no catálogo. Tente o nome exato ou converse com nossa equipe.",mood:"curioso",contact:true,...(suggestion?{suggestion}:{})};
}
