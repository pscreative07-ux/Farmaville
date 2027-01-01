import test from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../client/src/data/catalog.ts";
import { replyWithContext, interpretIntent } from "../client/src/lib/assistant-conversation.ts";
import { maySendCommercialQuery } from "../shared/assistant-privacy.ts";
import { parseSearch, selectSearch } from "../shared/catalog-search.ts";
import { enquiry } from "../client/src/lib/enquiry.ts";
const ask=(q,p)=>replyWithContext(q,catalog,p);
test("RC32 prioritizes ingestion and airway risk over commerce",()=>{
 const prior=ask("sabonete");
 for(const q of ["meu filho engoliu uma pilha, aceita pix?","minha garganta está fechando","engoliu uma bateria","minha língua está inchada","não estou com dor no peito mas estou passando mal"]){
  for(const r of [ask(q,prior),interpretIntent(q,{intent:"cart",term:""},catalog,prior)]) {
   assert.equal(r.care,"urgent",q);assert.ok(!r.products&&!r.action&&!r.cart&&!r.catalog);
  }
 }
 assert.equal(ask("não estou com dor no peito").care,"pharmacy");
 assert.equal(ask("não tenho falta de ar").care,"pharmacy");
 assert.equal(ask("shampoo roxo").care,undefined);
});
test("RC32 blocks identifiable or health content from optional classifier",()=>{
 for(const q of ["meu nome é Fulano","CPF 123.456.789-00","(62) 99123-4567","meu CEP 12345-678","meu endereço é rua xyz","foo@example.test","minha garganta está fechando","tomei 2 comprimidos","minha senha","https://example.test"]){assert.equal(maySendCommercialQuery(q),false,q)}
 assert.equal(maySendCommercialQuery("sabonete vegetal"),true);
});
test("RC32 keeps page cursor when selecting an item and accepts more-options alias",()=>{
 const start=ask("sabonete");
 assert.equal(start.nextOffset,4);assert.equal(start.hasMore,true);
 const selected=ask("o segundo",start);
 const next=ask("mais opções",selected);
 assert.equal(next.offset,4);
 assert.ok(next.products.every(p=>!start.products.some(prev=>prev.code===p.code)));
 const next2=ask("ver mais",next);assert.equal(next2.offset,8);
});
test("RC32 price bounds inclusive, decimal comma and cheapest plural prompts",()=>{
 const bounds=parseSearch("sabonetes entre R$ 4,50 e R$ 8,00");
 assert.equal(bounds.minCents,450);assert.equal(bounds.maxCents,800);
 const list=selectSearch(catalog,bounds);assert.ok(list.length&&list.every(p=>p.price>=4.5&&p.price<=8));
 const cheap=ask("mostre os sabonetes mais baratos");
 assert.equal(cheap.products[0].price,3.99);
 assert.ok(!selectSearch(catalog,parseSearch("sabonete entre 10 e 5")).length);
});
test("RC32 explicit named quantities, quote-only and confirmation corrections",()=>{
 const r=ask("quero 2 sabonetes");assert.equal(r.action,"add");assert.equal(r.quantity,2);
 assert.ok(r.products.length&&r.products.every(p=>/sabonete/i.test(p.name)));
 const chosen=ask("o segundo",r);assert.equal(chosen.quantity,2);assert.equal(chosen.action,"add");
 const quote=ask("quanto custam dois",chosen);assert.equal(quote.quantity,2);assert.equal(quote.action,undefined);
 assert.equal(ask("não, só um",chosen).quantity,1);
 assert.equal(ask("quero 11 sabonetes").action,undefined);
});
test("RC32 checkout remains a consultation, totals derive from codes and no CEP",()=>{
 const p=catalog[0];const r=enquiry([{code:p.code,quantity:2},{code:p.code,quantity:1},{code:"UNKNOWN",quantity:99}],"delivery");
 assert.equal(r.total,Math.round(p.price*100)*3/100);
 assert.ok(r.message.includes("cobertura, taxa e prazo"));assert.ok(!r.message.includes("CEP"));
 assert.equal(enquiry([],"pickup"),null);
});
test("RC32 app-ready selection contract rejects invalid/unpriced lines and computes cents",async()=>{
 const {resolveSelection,referenceSubtotalCents}=await import("../shared/commerce-selection.ts");
 const items=[{code:"A",price:1.23},{code:"B",price:0},{code:"C",price:NaN}];
 const lines=resolveSelection(items,[{code:"A",quantity:2},{code:"A",quantity:200},{code:"A",quantity:1.5},{code:"B",quantity:1},{code:"C",quantity:1},{code:"X",quantity:1}]);
 assert.deepEqual(lines,[{product:items[0],quantity:99}]);assert.equal(referenceSubtotalCents(lines),12177);
});
