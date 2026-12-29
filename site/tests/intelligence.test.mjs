import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog} from '../client/src/data/catalog.ts';
import {replyWithContext,interpretIntent} from '../client/src/lib/assistant-conversation.ts';
import {selectedLines,enquiry} from '../client/src/lib/enquiry.ts';
import {voiceBankEntry} from '../client/src/lib/voice-bank.ts';
import {existsSync} from 'node:fs';
const ask=(q,previous)=>replyWithContext(q,catalog,previous);
test("RC28 limits public information and strips unlisted SKUs from stored baskets",()=>{
 for(const p of catalog){
  assert.deepEqual(Object.keys(p).sort(),['code','group','laboratory','name','prescriptionStatus','price','productType']);
  assert.ok(['FRALDAS','PERFUMARIA','VAREJINHO'].includes(p.group));
  assert.equal(p.prescriptionStatus,"verify");
 }
 for(const suffix of ["real","normalized","summary"]) assert.equal(existsSync(new URL("../catalog-"+suffix+".json",import.meta.url)),false);
 assert.deepEqual(selectedLines([null,{code:'unknown',quantity:2},{code:catalog[0].code,quantity:2.5}]),[]);
 assert.equal(enquiry([{code:'unknown',quantity:5}],"delivery"),null);
});
test("A single enquiry is rebuilt from the public list, never from a client-provided price or name",()=>{
 const p=catalog[0];
 const input=[{...p,quantity:1,name:'private',price:0},{code:p.code,quantity:2},{code:'unknown',quantity:1}];
 const order=enquiry(input,'delivery','ABC1');
 assert.equal(order.total, Math.round(p.price*100)*3/100);
 const link=new URL(order.href);
 assert.equal(link.origin+link.pathname,"https://wa.me/5562991089398");
 assert.equal(link.searchParams.get("text"),order.message);
 assert.ok(order.message.includes(p.name));assert.match(order.message,/3 ×/);assert.match(order.message,/ABC1/);
 assert.doesNotMatch(order.message,/private|unknown/);
 assert.match(enquiry(input,"pickup").message,/retirar/);
 const long=enquiry(catalog.map(p=>({code:p.code,quantity:4})),"pickup");
 assert.ok(long.copyFirst&&long.message.includes(catalog.at(-1).name)&&!long.href.includes('?'));
});
test("Clinical and crisis messages override previous product, greetings, commerce and model output",()=>{
 const previous=ask("sabonete");
 for(const [q,care] of [
  ["Oi, quero me matar","crisis"],["Queria morrer","crisis"],["não quero mais viver","crisis"],
  ["estou passando mal","urgent"],["dor no peito. Vocês entregam?","urgent"],["não consigo respirar","urgent"],
  ["estou com falta de ar e quero um remédio","urgent"],["tomei uma cartela inteira","urgent"],
  ["qual a dose?","pharmacy"],["quero remédio para tosse","pharmacy"],["aceita pix para receita?","pharmacy"]
 ]){
  for(const r of [ask(q,previous),interpretIntent(q,{intent:"cart"},catalog,previous)]){
   assert.equal(r.care,care,q);
   assert.ok(!r.products&&!r.cart&&!r.catalog&&!r.action&&!r.channel);
   if(care!=="pharmacy"){assert.ok(!r.contact);assert.match(r.text,/192/)}
   if(care==="crisis")assert.match(r.text,/188/);
  }
 }
});
test("Shopping conversation covers payment, delivery, follow-ups and voice",()=>{
 assert.match(ask("Oi, tudo bem?").text,/Olá/);
 assert.match(ask("Vocês entregam?").text,/taxa/);
 assert.match(ask("aceita pix?").text,/confirma/);
 const list=ask("sabonete");
 assert.ok(list.products.length>=2);
 const second=ask("e o segundo?",list);
 assert.deepEqual(second.products,[list.products[1]]);
 assert.equal(ask("quanto custa?",second).products[0].code,list.products[1].code);
 assert.equal(ask("coloca 2 na sacola",second).quantity,2);
 assert.equal(ask("o mais barato",list).products[0].price,Math.min(...catalog.filter(p=>p.name.toLowerCase().includes("sabonete")).map(p=>p.price)));
 const next=ask("ver mais",list),third=ask("ver mais",next);
 assert.ok(!third.products.some(p=>list.products.some(x=>x.code===p.code)));
 for(const q of ["Produtos","Obrigado","Adicionar"])assert.equal(voiceBankEntry(ask(q).text)?.profile,"acolhedora-03");
 assert.equal(voiceBankEntry(ask("Oi, tudo bem?").text),undefined);
});

import {locationReply, mapsUrl} from "../shared/store-location.ts";
import {isApprovedVoiceReply} from "../shared/voice-replies.ts";
import {readFileSync} from "node:fs";
test("Registration questions use the public information, with care first",()=>{
 assert.match(ask("qual o CNPJ da loja?").text,/64\.508\.370\/0001-17/);
 assert.match(ask("razão social").text,/L A L ROCHA PRODUTOS FARMACEUTICOS LTDA/);
 assert.match(ask("qual o CRF do Lucas?").text,/CRF-GO 11193/);
 assert.match(ask("licença sanitária").text,/20261398.*26\/05\/2027/);
 assert.equal(ask("estou passando mal, qual o CNPJ?").care,"urgent");
});
test("Pickup, map and future recording agree on the store location",()=>{
 const reply=ask("qual o endereço para retirada?");
 assert.equal(reply.text,locationReply);
 assert.equal(reply.map,true);
 assert.match(reply.text,/2641, Loja 01, Vila Calixto Abrão, Anápolis/);
 assert.match(new URL(mapsUrl).searchParams.get("query"),/2641, Loja 01, Anápolis/);
 assert.ok(isApprovedVoiceReply(locationReply));
 const phrases=JSON.parse(readFileSync(new URL("../tools/voice-engine/phrases.json",import.meta.url)));
 assert.ok(phrases.includes(locationReply));
});
