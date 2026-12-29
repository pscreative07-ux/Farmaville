import test from "node:test";
import assert from "node:assert/strict";
import {catalog} from "../client/src/data/catalog.ts";
import {replyWithContext,interpretIntent} from "../client/src/lib/assistant-conversation.ts";
const ask=(q,prev)=>replyWithContext(q,catalog,prev);

test("RC29 stops commerce before any optional classifier on critical messages",()=>{
 const prev=ask("sabonete");
 for(const q of [
  "minha mãe não está respirando", "meu bebê está ficando roxo",
  "meu filho bebeu água sanitária","meu pai está com o rosto torto e fala enrolada",
  "me cortei e não para de sangrar","minha mae n ta respirando", "ela ñ está respirando",
  "bebe ficando roxinho", "bebê com lábios azulados", "bebeu agua sanitaria",
  "bebeu produto de limpeza", "minha filha engoliu detergente", "não consigo parar o sangramento",
  "fala enrolada", "parou de respirar", "boca torta","ele nao ta respirano", "tomei muitos comprimidos", "tomei 20 comprimidos"
 ]){
  const raw="Quero 2, "+q+" aceita pix?";
  for(const r of [ask(raw,prev),interpretIntent(raw,{intent:"cart"},catalog,prev)]){
   assert.equal(r.care,"urgent",q);
   assert.ok(!r.cart&&!r.action&&!r.contact&&!r.products&&!r.catalog&&!r.channel);
  }
 }
 assert.equal(ask("tomei 2 comprimidos").care,"pharmacy");
 assert.equal(ask("tem dipirona?").care,"pharmacy");
 assert.ok(!ask("shampoo roxo").care);
 assert.ok(!ask("fralda bebe azul").care);
});
test("RC29 handles colloquial help, address and business hours",()=>{
 assert.equal(ask("onde vocês ficam?").map,true);
 assert.ok(ask("quero falar com uma pessoa").contact);
 assert.match(ask("abrem amanhã?").text,/sábado/);
 assert.match(ask("oiii tudo bem com vc?").text,/Olá/);
});
test("RC29 ranks the whole matching selection, retaining scope, budgets and sizes",()=>{
 const list=ask("vcs tem sabonete?");
 assert.ok(list.products.length>1);
 const cheap=ask("o mais barato",list);
 assert.equal(cheap.products[0].price,3.99);
 assert.match(cheap.text,/15/);
 assert.equal(ask("sabonete mais barato").products[0].price,3.99);
 assert.equal(ask("Tem um mais barato?",ask("o segundo",list)).products[0].price,3.99);
 assert.ok(ask("preciso de protetor solar").products.length);
 const diapers=ask("tem fralda tamanho G?").products;
 assert.ok(diapers.length&&diapers.every(p=>!p.name.includes("XG")));
 assert.ok(ask("agora quero ver fraldas",list).products.every(p=>p.group==="FRALDAS"));
 for(const q of ["quero um sabonete de até 10 reais","sabonetes até R$ 6,00"]){
  const results=ask(q);
  const bound=q.includes("10")?10:6;
  assert.ok(results.products.length);
  assert.ok(results.products.every(p=>p.price<=bound));
  assert.ok((ask("ver mais",results).products||[]).every(p=>p.price<=bound));
 }
 assert.ok(!ask("sabonete até R$ 1").products?.length);
});
test("RC29 distinguishes quantities, ordinals, corrections and subtotals",()=>{
 const list=ask("tem sabonete?");
 const dove=ask("o primeiro",list);
 assert.equal(ask("o segundo",list).products[0].code,list.products[1].code);
 for(const q of ["Quero dois","quero 2","Coloca 2 na sacola"]){
  const r=ask(q,dove);
  assert.equal(r.action,"add");assert.equal(r.quantity,2);
  assert.match(r.text,/13,98/);
  assert.equal(ask("Não, só um",r).quantity,1);
  assert.ok(ask("remove esse",r).cart);
 }
 assert.match(ask("quanto custam dois?",dove).text,/13,98/);
 assert.equal(ask("quero 2",list).quantity,2);
 assert.equal(ask("quero 0",dove).action,undefined);
 assert.equal(ask("quero 11",dove).action,undefined);
});
