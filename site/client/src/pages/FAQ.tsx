/* Farmaville — dúvidas frequentes, com respostas que não prometem operação ainda não configurada. */
import { ArrowLeft, ArrowUpRight, MessageCircle, PackageSearch } from "lucide-react";
import { Link } from "wouter";

const questions = [
  ["Como confirmo a disponibilidade de um produto?", "O catálogo organiza os produtos enviados pela Farmaville. Antes da conclusão, a equipe confirma preço, disponibilidade e os próximos passos do pedido."],
  ["Como funciona a entrega ou retirada?", "Na sacola, informe o CEP para receber uma estimativa ou selecione retirada na loja. Cobertura, custo e prazo são confirmados pela Farmaville antes da conclusão."],
  ["Como falar sobre uma receita?", "Entre em contato com o farmacêutico pelo WhatsApp (62) 99108-9398. Evite enviar dados de saúde ao assistente virtual."],
  ["Onde acompanho meu pedido?", "Depois de enviar sua lista, acompanhe a confirmação diretamente com a equipe na conversa do WhatsApp."],
  ["Como funcionam cupons e descontos?", "A equipe avalia o cupom informado ao conferir sua lista no WhatsApp."],
];

export default function FAQ() {
  return <div className="info-page"><header className="info-header"><Link href="/" className="back-link"><ArrowLeft size={16} /> Voltar para a Farmaville</Link><Link href="/" className="product-page-brand"><img src="/farmaville/logo.webp" alt="Farmaville Farmácia" /></Link><Link href="/carrinho" className="product-cart-link">Sacola</Link></header><main className="info-main faq-main"><section className="faq-hero"><span className="section-label">dúvidas frequentes</span><h1>Compra mais clara,<br /><em>cuidado mais simples.</em></h1><p>Confira informações sobre catálogo, receitas, entrega, retirada, cupons e acompanhamento de pedidos.</p></section><section className="faq-list">{questions.map(([question, answer], index) => <article key={question}><span>{String(index + 1).padStart(2, "0")}</span><div><h2>{question}</h2><p>{answer}</p></div></article>)}</section><section className="info-next"><MessageCircle size={23} /><div><h2>Ainda precisa de ajuda?</h2><p>Fale com a equipe Farmaville para esclarecer uma dúvida sobre atendimento ou organizar sua compra.</p></div><a href="https://wa.me/5562991089398?text=Olá%2C%20Farmaville!%20Preciso%20de%20ajuda." target="_blank" rel="noreferrer" className="button button-dark">Falar no WhatsApp <ArrowUpRight size={16} /></a></section><Link href="/#catalogo" className="faq-catalog-link"><PackageSearch size={16} /> Voltar ao catálogo</Link></main></div>;
}
