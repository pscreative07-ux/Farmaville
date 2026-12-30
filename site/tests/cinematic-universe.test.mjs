import test from "node:test";
import assert from "node:assert/strict";
import {catalog} from "../client/src/data/catalog.ts";
import {parseSearch,selectSearch} from "../client/src/lib/living-search.ts";
import {replyWithContext,interpretIntent} from "../client/src/lib/assistant-conversation.ts";
const ask=(q,prev)=>replyWithContext(q,catalog,prev);
test("RC30 diaper size and budget are explicit, never inferred from SKU or XG",()=>{
 const scope=parseSearch("Tem fralda G de até 40 reais?");
 assert.equal(scope.size,"g");
 const products=selectSearch(catalog,scope);
 assert.deepEqual(products.map(p=>p.code),["1431901"]);
 assert.deepEqual(ask("Tem fralda G de até 40 reais?").products.map(p=>p.code),["1431901"]);
 assert.ok(ask("Fralda XG até 40 reais").products.every(p=>/\bXG\b/.test(p.name)));
 assert.ok(!ask("fralda M até R$ 10").products?.length);
});
test("RC30 treats FPS as an exact attribute, not a substring or an SKU",()=>{
 assert.equal(parseSearch("Quero um protetor solar FPS 50").fps,50);
 const none=ask("Quero um protetor solar FPS 50");
 assert.ok(!none.products?.length);
 assert.match(none.text,/FPS 50/);
 assert.deepEqual(ask("protetor solar FPS 60").products.map(p=>p.code),["3258501"]);
 assert.deepEqual(ask("protetor solar FPS70").products.map(p=>p.code),["2800201"]);
 assert.ok(!interpretIntent("protetor solar FPS 50",{intent:"search",term:"protetor solar"},catalog)?.products?.length);
});
test("RC30 exact listed unit and contextual filters share the same catalog search",()=>{
 assert.ok(selectSearch(catalog,parseSearch("shampoo 325 ml")).length);
 assert.ok(selectSearch(catalog,parseSearch("sabonete 50ml")).length===0);
 const base=ask("tem fralda?");
 assert.deepEqual(ask("tamanho G até 40 reais",base).products.map(p=>p.code),["1431901"]);
 const fps=ask("protetor solar");
 assert.deepEqual(ask("FPS 70",fps).products.map(p=>p.code),["2800201"]);
 assert.ok(!ask("até 10 reais",fps).products?.length);
});
test("RC30 zero-result context allows explicit corrections without substituting a product",()=>{
 const none=ask("protetor solar FPS 50");
 assert.equal(none.scope.fps,50);
 assert.equal(none.products,undefined);
 assert.deepEqual(ask("FPS 60",none).products.map(p=>p.code),["3258501"]);
 assert.ok(!ask("Quero dois",none).products?.length);
});
test("RC30 common search is reusable without a browser or storefront",async()=>{
 const shared=await import("../shared/catalog-search.ts");
 assert.equal(shared.parseSearch,parseSearch);
 assert.equal(shared.selectSearch,selectSearch);
 assert.equal(shared.parseSearch("protetor FPS 50").fps,50);
});
