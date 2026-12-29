import { pharmacy } from "./pharmacy.ts";
import {careRoute} from "../../../shared/care-routing.ts";
import { channelUrl, type ExternalChannel } from "./omnichannel.ts";
import { companionReply, type CompanionProduct, type CompanionReply } from "./companion-reply.ts";
import { normalizeText, matchesProductQuery } from "./signature-catalog.ts";
export type AssistantProduct = CompanionProduct & { price?: number };
export type AssistantReply = Omit<CompanionReply,"products"> & { care?: "urgent"|"crisis"|"pharmacy"; offset?:number; query?:string; section?:string; channel?:ExternalChannel; departments?:boolean; action?: "add"; quantity?:number; products?:AssistantProduct[] };
const medical = /\b(dose|dosagem|tomar|usar|posologia|tratamento|tratar|curar|remedio para|medicamento para|qual remedio|qual medicamento|o que tomar|indicacao|indica|recomenda|dor|febre|tosse|gripe|gravida|gestante|alergia|interacao|sintoma|efeito colateral|contraindicacao|combinar|misturar|receita|prescricao|diagnostico|pressao|diabetes|ansiedade|emergencia|serve para|efeitos|crianca pode|bebe pode)\b/;
function careResponse(raw:string):AssistantReply|null {
  const care=careRoute(raw);
  if (care==="crisis") return {care, mood:"preocupado", text:"Sinto muito que você esteja passando por isso. Se há risco de se machucar agora ou se já tomou algo, ligue 192 ou peça a alguém que ligue. Fique perto de uma pessoa de confiança e afaste-se de meios de se ferir. Para conversar, o CVV atende pelo 188, 24 horas."};
  if (care==="urgent") return {care,mood:"preocupado",text:"Não consigo avaliar emergências. Procure atendimento de urgência imediatamente ou ligue 192 (SAMU)."};
  if (care==="pharmacy" && /\b(medicamentos?|controlados?|tarja|antibioticos?|vitaminas?|suplementos?|clonazepam|alprazolam|rivotril|diazepam|zolpidem)\b/.test(normalizeText(raw)))
    return {care,mood:"preocupado",contact:true,text:"A vitrine online não inclui medicamentos ou suplementos. Fale com Lucas Antônio e a equipe farmacêutica para esclarecer sua dúvida."};
  if (care==="pharmacy") return {care,mood:"preocupado",contact:true,text:"Não consigo avaliar sintomas, receitas, doses ou segurança de medicamentos. Fale com Lucas Antônio e a equipe farmacêutica."};
  return null;
}
const clean=(s:string)=>normalizeText(s).replace(/[?!.,;:]+/g," ").replace(/\s+/g," ").trim();
const departments:Record<string,string>={"medicamentos":"MEDICAMENTOS","vitaminas":"VITAMINAS_SUPLEMENTOS","suplementos":"VITAMINAS_SUPLEMENTOS","perfumaria":"PERFUMARIA","beleza":"PERFUMARIA","fraldas":"BEBE","bebe":"BEBE","limpeza":"LIMPEZA"};
export function replyWithContext(raw:string, products:AssistantProduct[], previous?:AssistantReply):AssistantReply{
  const q=clean(raw);
  const safe=careResponse(raw);
  if(safe)return safe;
  if(medical.test(q))return {text:"Não consigo avaliar sintomas, receitas, doses ou segurança de medicamentos. Fale com Lucas Antônio e a equipe farmacêutica.",mood:"preocupado",contact:true};
  if (/\b(cnpj|razao social|dados cadastrais)\b/.test(q))
    return {mood:"sorriso", text:`${pharmacy.name}. CNPJ ${pharmacy.cnpj}.`};
  if (/\bcrf\b/.test(q))
    return {mood:"sorriso", text:`Farmacêutico Lucas Antônio · CRF-GO ${pharmacy.crf}.`, contact:true};
  if (/\b(alvara|licenca sanitaria)\b/.test(q))
    return {mood:"sorriso", text:`Alvará sanitário municipal ${pharmacy.license}. A vitrine é exclusiva para consulta de itens de cuidado pessoal.`, contact:true};
  if (/\bafe\b/.test(q))
    return {mood:"sorriso", text:pharmacy.afe ? `AFE da Anvisa · ${pharmacy.afe}` : "A equipe pode confirmar os dados da AFE da Anvisa pelo WhatsApp.", contact:true};
  if (/\b(endereco|localizacao|onde fica|como chegar|mapa|localidade|qual o bairro|em que bairro)\b/.test(q))
    return companionReply("endereço",products);
  if (/^(oi+|ola|opa|bom dia|boa (tarde|noite)|oie+)( (tudo bem|tudo bom|como vai|como voce esta|tudo certo|td bem|td bom))?$/.test(q))
    return {mood:"alegria",text:"Olá! Tudo bem por aqui. Posso ajudar a encontrar um produto, consultar horários ou falar com a equipe. O que você precisa hoje?",catalog:true};
  if (/\b(pix|cartao|cartoes|credito|debito|dinheiro|pagamento|parcelam|parcelar|parcelamento)\b/.test(q))
    return {mood:"sorriso",text:"A equipe confirma as formas de pagamento, inclusive se aceita Pix. Você pode preparar sua sacola aqui e consultar a loja pelo WhatsApp, sem cobrança no site.",contact:true,cart:true};
  if (/\b(entregam|entrega|entregar|delivery|frete|mandam|levam|receber em casa|retirar|retirada)\b/.test(q)&&!/\bifood\b/.test(q))
    return {mood:"alegria",text:"Você pode pedir uma cotação de entrega em Anápolis ou combinar a retirada na loja. A equipe confirma o endereço atendido, o prazo e a taxa pelo WhatsApp.",contact:true,cart:true};
  if (/^(ajuda|o que voce faz|catalogo|produtos|buscar produto)$/.test(q))
    return {text:"Você pode explorar os departamentos ou informar o nome exato do produto aqui.",mood:"sorriso",catalog:true};
  const external = (["ifood","instagram","tiktok"] as const).find(key=>new RegExp("\\b"+key+"\\b").test(q));
  if(external){
    const name={ifood:"iFood",instagram:"Instagram",tiktok:"TikTok"}[external];
    const href=channelUrl(external);
    return href?{text:"Você pode acessar o canal oficial da Farmaville no "+name+".",mood:"alegria",channel:external}:{text:"O link oficial do "+name+" ainda será disponibilizado. Enquanto isso, posso levar você à central de canais ou à equipe pelo WhatsApp.",mood:"sorriso",section:"canais",contact:true};
  }
  if(/^(como comprar|como pedir|canais|pedidos|retirada|retirar na loja|central de pedidos|canais de atendimento)$/.test(q))return {text:"Na central de canais, você encontra o catálogo, o WhatsApp e as informações de retirada. Os pedidos e a disponibilidade são confirmados pela equipe.",mood:"alegria",section:"canais"};
  const prior=(previous?.products??[]).filter(item=>products.some(p=>p.code===item.code));
  const choice=q.match(/^(?:quero |e |quanto custa |ver |mostre |me mostra )?(?:o |a )?(primeir[oa]|segund[oa]|terceir[oa]|quart[oa]|[1-4])(?: da lista)?$/)?.[1];
  if(choice && prior.length){
    const index=/^\d$/.test(choice)?Number(choice)-1:["primeir","segund","terceir","quart"].indexOf(choice.slice(0,-1));
    const item=prior[index];
    return item?{mood:"alegria",text:"Separei este item para você conferir. A equipe confirma o preço e a disponibilidade.",products:[item],catalog:true}
      :{mood:"curioso",text:"Essa opção não aparece na seleção. Escolha um dos itens abaixo.",products:prior};
  }
  if (/^(mais barato|qual (e )?o mais barato|o mais barato|menor preco)( deles| da lista)?$/.test(q)){
    const item=prior.filter(p=>p.price&&p.price>0).sort((a,b)=>a.price!-b.price!)[0];
    return item?{mood:"sorriso",text:"Entre os itens exibidos, este tem o menor preço de referência.",products:[item]}:{mood:"curioso",text:"Quais produtos vamos comparar? Digite um nome para começar."};
  }
  if(/^(obrigad[oa]|valeu|muito obrigado|muito obrigada|agradecido)$/.test(q))return {text:"Por nada! Estou aqui quando precisar. 😊",mood:"alegria"};
  if(/^(servicos|servicos de saude|atendimento farmaceutico)$/.test(q))return guideReply("services");
  if(/^(beneficios|programa|programa farmaville|novidades)$/.test(q))return guideReply("benefits");
  if(/^(guia de cuidado|cuidado|guia)$/.test(q))return guideReply("care");
  if(/^(quanto custa|qual o preco|qual o valor|e o preco|e o valor|quanto e|preco|valor)( (dele|dela|desse|deste|dessa|desta|desses|destes|dos dois|deles|delas))?$/.test(q)){
    return prior.length?{text:prior.length===1?"Este é o preço de referência cadastrado. Confirme o valor e a disponibilidade com a loja.":"Estes são os preços de referência dos produtos encontrados. Selecione o item que procura.",mood:"sorriso",products:prior,offset:previous?.offset,query:previous?.query}:{text:"Qual produto você gostaria de consultar? Digite o nome comercial ou código.",mood:"curioso"};
  }
  if(/^(tem estoque|tem disponivel|esta disponivel|tem disponibilidade|tem na loja|e o estoque|estoque|disponibilidade)$/.test(q))return {text:"O catálogo não garante estoque em tempo real. Confirme a disponibilidade com a equipe.",mood:"sorriso",contact:true,products:prior,offset:previous?.offset,query:previous?.query};
  const number=q.match(/^(?:adicionar|adicione|colocar|coloca|coloque|quero)\s+(\d{1,2})\s*(?:na sacola|no carrinho|unidades?|desses?|destes?|desse produto)?$/);
  if(number || /^(adicionar na sacola|adicionar a sacola|colocar na sacola|colocar no carrinho|quero esse|quero este|quero essa|quero esta|adicionar)$/.test(q)){
    const qty=number?Math.min(10,Math.max(1,Number(number[1]))):1;
    return prior.length?{text:`Escolha o produto abaixo para adicionar ${qty} unidade(s) à sacola. Você poderá conferir antes de concluir.`,mood:"alegria",products:prior,offset:previous?.offset,query:previous?.query,action:"add",quantity:qty}:{text:"Primeiro me diga qual produto você quer adicionar.",mood:"curioso"};
  }
  if(/^(mais resultados|ver mais|outros produtos|outras opcoes|mostrar mais)$/.test(q)&&previous?.query){
    const found=products.filter(p=>matchesProductQuery(p,previous.query!));
    const offset=(previous.offset??0)+prior.length;
    const next=found.slice(offset,offset+4);
    return {text:next.length?"Encontrei mais opções no catálogo. Confira os detalhes.":"Não há outras opções nessa busca. Tente um nome mais específico.",mood:next.length?"alegria":"curioso",products:next,offset,query:previous.query,catalog:true};
  }
  if(/^(departamentos|categorias|explorar showroom|mostrar departamentos)$/.test(q))return {text:"Conheça as coleções de pele, higiene, cabelo e família no showroom.",mood:"sorriso",departments:true};
  const department=departments[q];
  if(department&&!products.some(p=>matchesProductQuery(p,q)))return {text:"Você pode explorar este departamento no catálogo. Se tiver um produto específico em mente, informe seu nome para eu localizar.",mood:"sorriso",departments:true,catalog:true};
  const term=q.replace(/^(?:ola |oi )?(?:voce teria |voces teriam |voce tem |voces tem |tem |teria |estou procurando por |estou procurando |procuro por |procuro |quero comprar |gostaria de comprar |gostaria de saber o preco d[oea] |gostaria de |quanto custa |qual o preco d[oea] |preco d[oea] |valor d[oea] |buscar |pesquisar )/,"").replace(/\b(por favor|obrigado|obrigada)\s*$/,"").trim();
  // Exact numeric SKU wins over partial substring matches (including gallery handoffs).
  const exact=/^\d+$/.test(term)?products.find(p=>p.code===term):undefined;
  if(exact)return {text:"Encontrei este item no catálogo. O preço é de referência e a disponibilidade deve ser confirmada.",mood:"alegria",products:[exact],catalog:true};
  // Restrict direct lookup to recognized catalog values, no inferred medication recommendations.
  if(term!==q&&term.length>2){
    const found=products.filter(p=>matchesProductQuery(p,term));
    if(found.length)return {text:`Encontrei ${found.length} item(ns) no catálogo. Os valores são de referência e a disponibilidade deve ser confirmada.`,mood:"alegria",products:found.slice(0,4),query:term,catalog:true};
  }
  const base=companionReply(raw,products) as AssistantReply;
  if(base.products?.length){base.query=term; base.products=base.products.map(item=>products.find(p=>p.code===item.code)??item);}
  return base;
}

// Model output is never displayed or executed; only known storefront actions are allowed.
import { parseIntent, groundedTerm } from "../../../shared/assistant-intent.ts";
const commands:Record<string,string>={hours:"Horários",address:"Endereço",delivery:"Entrega",departments:"Departamentos",contact:"WhatsApp",cart:"Sacola",price:"Quanto custa",availability:"Estoque",greeting:"Olá"};
export function interpretIntent(raw:string,value:unknown,products:AssistantProduct[],previous?:AssistantReply):AssistantReply|null{
  const safe=careResponse(raw);
  if(safe)return safe;
  const result=parseIntent(value);
  if(!result)return null;
  if(result.intent==="medical")return {text:"Para sua segurança, fale com Lucas Antônio e a equipe farmacêutica. Não forneço orientação médica.",contact:true,mood:"preocupado"};
  if(result.intent==="search"&&groundedTerm(raw,result.term))return replyWithContext(result.term,products,previous);
  if(result.intent==="services"||result.intent==="benefits")return guideReply(result.intent);
  const command=commands[result.intent];
  return command?replyWithContext(command,products,previous):null;
}
export function guideReply(kind:"services"|"benefits"|"care"):AssistantReply{
  const items={services:{section:"servicos",text:"Posso levar você à área de serviços e ao atendimento farmacêutico."},benefits:{section:"programa",text:"Veja as informações sobre o programa de novidades da Farmaville."},care:{section:"cuidado",text:"Conheça o guia de cuidado e os ambientes do showroom."}};
  return {...items[kind],mood:"alegria"};
}
