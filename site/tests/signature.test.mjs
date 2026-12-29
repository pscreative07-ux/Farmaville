import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { normalizeText, groupKey, groupName, matchesDepartment, matchesProductQuery } from "../client/src/lib/signature-catalog.ts";

test("accent-insensitive name matching", () => {
  assert.equal(normalizeText("ÁGUA OXIGENADA"), "agua oxigenada");
  assert.equal(matchesProductQuery({code:"123",name:"ÁGUA OXIGENADA",laboratory:"FARMAX",group:"PERFUMARIA"}, "agua farmax"), true);
});
test("SKU and out-of-catalog terms", () => {
  const item = {code:"20601",name:"ABS INTIMUS",laboratory:"UNILEVER",group:"PERFUMARIA"};
  assert.equal(matchesProductQuery(item,"20601"), true);
  assert.equal(matchesProductQuery(item,"INTIMUS"), true);
  assert.equal(matchesProductQuery(item,"inexistente"), false);
  assert.equal(matchesProductQuery(item,""), true);
});
test("unifies both generic labels", () => {
  assert.equal(groupKey("GENERICO"), groupKey("GENÉRICOS"));
  assert.equal(groupName(groupKey("GENERICO")), "Genéricos");
});
test("departments retain generics, references and similar groups", () => {
  for (const g of ["GENERICO","GENERICOS","ETICO","SIMILAR/BONIFICADO","SIMILAR ONEROSO"]) assert.ok(matchesDepartment(g,"MEDICAMENTOS"));
  assert.equal(matchesDepartment("PERFUMARIA","MEDICAMENTOS"),false);
});
test("department baby and supplement maps", () => {
  assert.ok(matchesDepartment("FRALDAS","BEBE")); assert.ok(matchesDepartment("LEITES","BEBE"));
  assert.ok(matchesDepartment("SUPLEMENTAÇÃO","VITAMINAS_SUPLEMENTOS"));
  assert.ok(matchesDepartment("VITAMINAS","VITAMINAS_SUPLEMENTOS"));
  assert.ok(matchesDepartment("CONVENIÊNCIA","TODOS"));
});
test("asset paths exist and match WebP signature", () => {
  for(const name of ["logo.webp","lucas.webp","fachada.webp","mascote-v2.webp"]) {
    const data=readFileSync(new URL("../client/public/farmaville/"+name,import.meta.url));
    assert.equal(data.subarray(0,4).toString(),"RIFF");
    assert.equal(data.subarray(8,12).toString(),"WEBP");
  }
});
test("modified pages no longer reference missing Manus assets", () => {
  const pages = new URL("../client/src/pages/",import.meta.url);
  for (const name of ["Home","Product","About","FAQ","Privacy","Cart","Checkout","Account","Wishlist"]) {
    const content=readFileSync(new URL(name+".tsx",pages),"utf8");
    assert.ok(!content.includes("/manus-storage/"),name);
  }
});
test("newsletter does not claim unimplemented registration", () => {
  const home=readFileSync(new URL("../client/src/pages/Home.tsx",import.meta.url),"utf8");
  assert.ok(!home.includes("Cadastro recebido"));
  assert.ok(home.includes("programa de novidades está em preparação"));
});

test("RC28 shows only the curated non-medicine selection with unique SKUs", async () => {
  const { catalog } = await import("../client/src/data/catalog.ts");
  assert.equal(catalog.length, 60);
  assert.equal(new Set(catalog.map(item => item.code)).size, 60);
  assert.ok(catalog.filter(item => matchesDepartment(item.group,"MEDICAMENTOS")).length === 0);
  assert.ok(catalog.filter(item => matchesDepartment(item.group,"BEBE")).length > 0);
});

test("RC5 suggestions are bounded and never replace the query", async () => {
  const {suggestProductQuery} = await import("../client/src/lib/signature-catalog.ts");
  const products = [{name:"INTIMUS GEL", laboratory:"UNILEVER"},{name:"FARMAX", laboratory:"FARMAX"}];
  assert.equal(suggestProductQuery(products, "intimuz"), "intimus");
  assert.equal(suggestProductQuery(products, "20601"), null);
  assert.equal(suggestProductQuery(products, "intimus"), null);
  assert.equal(suggestProductQuery([{name:"FARMAX FARMAZ",laboratory:""}], "farmay"), null);
});
test("RC5 unknown status on non-medicine is neutral, explicit required status is preserved", async () => {
  const {prescriptionPresentation,displayProductName} = await import("../client/src/lib/signature-catalog.ts");
  assert.equal(prescriptionPresentation("PERFUMARIA","verify").warning,false);
  assert.equal(prescriptionPresentation("GENERICO","verify").warning,true);
  assert.equal(prescriptionPresentation("PERFUMARIA","required").warning,true);
  assert.equal(displayProductName("ÁGUA OXIGENADA 90ML"),"Água Oxigenada 90ml");
});

test("RC6 editorial selection uses 24 unique real inventory codes and authorized photos only", async () => {
  const {collections, approvedProductPhotos} = await import("../client/src/lib/masterpiece-catalog.ts");
  const {catalog} = await import("../client/src/data/catalog.ts");
  const codes = collections.flatMap(collection => [...collection.codes]);
  assert.equal(codes.length,24);
  assert.equal(new Set(codes).size,24);
  assert.ok(codes.every(code => catalog.some(product => product.code === code)));
  for (const [code, path] of Object.entries(approvedProductPhotos)) {
    assert.ok(catalog.some(product => product.code === code));
    assert.ok(path.startsWith("/farmaville/"));
    assert.ok(readFileSync(new URL("../client/public"+path,import.meta.url)).length > 0);
  }
});

test("RC7 official character assets are individually available", () => {
  for (const mood of ["avatar","alegria","curioso","preocupado","confiante","sorriso","saudacao-original","entrega-original","apresentacao-original","identity-lock"]) {
    const bytes = readFileSync(new URL(`../client/public/farmaville/mascot-v2/${mood}.webp`, import.meta.url));
    assert.equal(bytes.subarray(0,4).toString(),"RIFF");
    assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  }
});

test("RC8 assistant routes real catalog searches and medical guidance safely", async () => {
  const {companionReply}=await import("../client/src/lib/companion-reply.ts");
  const {catalog}=await import("../client/src/data/catalog.ts");
  assert.equal(companionReply("Qual remédio para dor?",catalog).contact,true);
  assert.equal(companionReply("Qual remédio para dor?",catalog).products,undefined);
  assert.equal(companionReply("Que dose de medicamento devo tomar?",catalog).mood,"preocupado");
  assert.ok(companionReply("Vocês têm Intimus?",catalog).products?.length);
  assert.equal(companionReply("Qual o endereço?",catalog).map,true);
  assert.equal(companionReply("Horários",catalog).mood,"sorriso");
  assert.equal(companionReply("zzzzzzzz",catalog).mood,"curioso");
});

test("RC9 assistant remembers results, answers price and quantity requests and rejects sensitive medical guidance", async () => {
  const {replyWithContext}=await import("../client/src/lib/assistant-conversation.ts");
  const {catalog}=await import("../client/src/data/catalog.ts");
  const result=replyWithContext("Vocês têm Intimus?",catalog);
  assert.ok(result.products?.length);
  assert.ok(result.products.every(p=>typeof p.price==="number"));
  assert.equal(replyWithContext("Quanto custa?",catalog,result).products?.[0].code,result.products[0].code);
  assert.equal(replyWithContext("Coloca 2 na sacola",catalog,result).quantity,2);
  assert.equal(replyWithContext("Quero esse",catalog,result).action,"add");
  assert.equal(replyWithContext("O que tomar para dor?",catalog,result).products,undefined);
  assert.equal(replyWithContext("Não consigo respirar",catalog).mood,"preocupado");
  assert.equal(replyWithContext("Departamentos",catalog).departments,true);
});

test("RC10 constrains model results to known intents and literal catalog words",async()=>{
 const {parseIntent,groundedTerm}=await import("../shared/assistant-intent.ts");
 const {interpretIntent,replyWithContext}=await import("../client/src/lib/assistant-conversation.ts");
 const p=[{code:"test",name:"Intimus",laboratory:"TEST",group:"PERFUMARIA",price:9.99}];
 assert.equal(parseIntent({intent:"buy",term:"Intimus"}),null);
 assert.equal(groundedTerm("estou atrás de Intimus","Intimus"),true);
 assert.equal(groundedTerm("estou atrás de algo","Intimus"),false);
 assert.equal(interpretIntent("estou atrás de algo",{intent:"search",term:"Intimus"},p),null);
 assert.equal(interpretIntent("estou atrás de Intimus",{intent:"search",term:"Intimus"},p)?.products?.[0].code,"test");
 assert.equal(interpretIntent("qual remédio",{intent:"medical",term:"Intimus"},p)?.contact,true);
 assert.equal(replyWithContext("Serviços",p).section,"servicos");
 assert.equal(replyWithContext("Benefícios",p).section,"programa");
 assert.equal(interpretIntent("quero ver um produto",{intent:"cart",term:""},p)?.cart,true);
});

test("RC13 uses three distinct real store photographs with valid WebP headers",()=>{
 const names=["medicamentos.webp","bebe-beleza.webp","interior.webp"];
 const photos=names.map(name=>readFileSync(new URL("../client/public/farmaville/real/"+name,import.meta.url)));
 for(const bytes of photos){assert.equal(bytes.subarray(0,4).toString(),"RIFF");assert.equal(bytes.subarray(8,12).toString(),"WEBP");assert.ok(bytes.length<250000)}
 for(let i=0;i<photos.length;i++)for(let j=i+1;j<photos.length;j++)assert.ok(!photos[i].equals(photos[j]));
});

test("RC14 canonical identity and expression assets are complete and distinct",async()=>{
 const {characterImage,MASCOT_ROOT}=await import("../client/src/lib/mascot-expression.ts");
 const names=["official","avatar","sorriso","alegria","satisfacao","curioso","surpresa","atencao","preocupado","confiante"];
 const data=names.map(n=>readFileSync(new URL("../client/public"+MASCOT_ROOT+n+".webp",import.meta.url)));
 for(const d of data){assert.equal(d.subarray(0,4).toString(),"RIFF");assert.equal(d.subarray(8,12).toString(),"WEBP");assert.ok(d.length>1000)}
 assert.equal(new Set(data.map(d=>d.toString("base64"))).size,names.length);
 assert.equal(characterImage("saudacao-original"),MASCOT_ROOT+"official.webp");
 assert.equal(characterImage("piscadela"),MASCOT_ROOT+"satisfacao.webp");
});

test("RC14 state machine maintains concern, avoids fake listening feedback and honors motion preference",async()=>{
 const {mascotFrame}=await import("../client/src/lib/mascot-expression.ts");
 assert.equal(mascotFrame("listening","sorriso",true,false,true),"atencao");
 assert.equal(mascotFrame("thinking","sorriso",true,false,false),"atencao");
 assert.equal(mascotFrame("speaking","sorriso",true,true,false),"alegria");
 assert.equal(mascotFrame("speaking","sorriso",true,false,false),"sorriso");
 assert.equal(mascotFrame("speaking","sorriso",false,true,true),"sorriso");
 assert.equal(mascotFrame("idle","sorriso",true,false,true),"satisfacao");
 assert.equal(mascotFrame("idle","sorriso",false,false,true),"sorriso");
 assert.equal(mascotFrame("reply","preocupado",true,true,true),"preocupado");
 assert.equal(mascotFrame("speaking","preocupado",true,true,true),"preocupado");
 assert.equal(mascotFrame("celebrating","sorriso",true,false,false),"alegria");
});

test("RC15 articulation has bounded independent motion and settles to neutral",async()=>{
 const {rigTarget,smoothRig,neutralRig}=await import("../client/src/lib/mascot-rig.ts");
 const p=rigTarget(500,-500,0,"speaking",true,false);
 assert.ok(Math.abs(p.head)<=.04);assert.equal(p.gazeX,.0048);assert.equal(p.gazeY,-.0025);assert.equal(p.jaw,1);
 assert.equal(rigTarget(0,0,0,"idle",true,false).jaw,0);
 const next=smoothRig(neutralRig,p,.04);assert.ok(next.head>0&&next.head<p.head);assert.ok(next.jaw>0&&next.jaw<1);
 assert.deepEqual(rigTarget(0,0,0,"idle",false,false),neutralRig);
});

import { validatedChannel, channelUrl, trackChannel, readChannelCounts } from "../client/src/lib/omnichannel.ts";
test("RC16 external channels stay unavailable until confirmed",()=>{
  for(const name of ["ifood","instagram","tiktok"]) assert.equal(channelUrl(name),null);
  assert.equal(validatedChannel("instagram","https://instagram.com.example.com/farmaville"),null);
  assert.equal(validatedChannel("tiktok","http://tiktok.com/@farmaville"),null);
  assert.equal(validatedChannel("ifood","https://www.ifood.com.br/"),null);
  assert.ok(validatedChannel("instagram","https://www.instagram.com/example_profile/"));
  assert.ok(validatedChannel("tiktok","https://www.tiktok.com/@example_profile"));
  assert.ok(validatedChannel("ifood","https://www.ifood.com.br/delivery/example-city/example-store/id"));
  assert.doesNotThrow(()=>trackChannel("catalog"));
  assert.deepEqual(readChannelCounts(),{});
});
test("RC16 assistant routes pending channels without claiming availability", async()=>{
  const {replyWithContext}=await import("../client/src/lib/assistant-conversation.ts");
  for(const q of ["Tem iFood?","Qual é o Instagram?","TikTok"]){
    const r=replyWithContext(q,[]);
    assert.equal(r.section,"canais");assert.equal(r.contact,true);assert.equal(r.channel,undefined);
  }
  assert.equal(replyWithContext("Como comprar",[]).section,"canais");
  assert.equal(replyWithContext("Qual dose no iFood?",[]).mood,"preocupado");
});

test("RC17 editorial assets are separate from documentary images and correctly labeled",()=>{
  const base=new URL("../client/public/farmaville/",import.meta.url);
  for(const name of ["arrival.webp","arrival-mobile.webp","family.webp","beauty.webp"]){
    const bytes=readFileSync(new URL("vision/"+name,base));
    assert.equal(bytes.subarray(0,4).toString(),"RIFF");
    assert.equal(bytes.subarray(8,12).toString(),"WEBP");
    assert.ok(bytes.length<650000,"image budget exceeded");
  }
  for(const name of ["medicamentos.webp","bebe-beleza.webp","interior.webp"])assert.ok(existsSync(new URL("real/"+name,base)));
  const source=readFileSync(new URL("../client/src/components/RealExperience.tsx",import.meta.url),"utf8");
  assert.match(source,/interactive&&!editorial/);
  assert.match(source,/Fotos reais da loja/);
  assert.match(source,/visionDisclosure/);
});

import {filmPosition,sceneOpacity,filmScenes} from "../client/src/lib/showroom-film.ts";
test("RC18 cinematic position and opacity are bounded and reversible",()=>{
  assert.deepEqual(filmPosition(-1),{progress:0,position:0,active:0,local:0});
  assert.equal(filmPosition(.5,3).active,1);
  assert.equal(filmPosition(2,3).active,2);
  assert.equal(filmPosition(NaN).active,0);
  for(let i=0;i<=100;i++){
    const {position,active}=filmPosition(i/100);
    assert.ok(active>=0&&active<filmScenes.length);
    assert.ok(Math.abs(filmScenes.reduce((sum,_,index)=>sum+sceneOpacity(position,index),0)-1)<1e-9);
  }
  assert.equal(sceneOpacity(.5,0),.5);
  assert.equal(sceneOpacity(.5,1),.5);
});
test("RC18 panoramic images are distinct, local and optimized",()=>{
  for(const name of ["family-wide.webp","beauty-wide.webp"]){
    const data=readFileSync(new URL("../client/public/farmaville/vision/"+name,import.meta.url));
    assert.equal(data.subarray(8,12).toString(),"WEBP");
    assert.ok(data.length<300000);
  }
  assert.equal(new Set(filmScenes.map(s=>s.id)).size,filmScenes.length);
});

test("RC19 four chapter dissolve retains an opaque base and independent depth",async()=>{
  const {masterpieceFrame,filmScenes}=await import("../client/src/lib/showroom-film.ts");
  assert.equal(filmScenes.length,4);
  assert.equal(filmScenes[3].kind,"guide");
  const mid=masterpieceFrame(.5);
  assert.equal(mid.active,2);
  assert.equal(mid.frames[1].opacity,1);
  assert.ok(Math.abs(mid.frames[2].opacity-.5)<1e-9);
  assert.ok(Math.abs(mid.frames[1].foregroundX)>Math.abs(mid.frames[1].x));
  for(let step=0;step<=100;step++){
    const f=masterpieceFrame(step/100);
    assert.ok(f.frames.every(s=>s.opacity>=0&&s.opacity<=1));
    assert.ok(f.frames.some(s=>s.opacity===1));
    const paused=masterpieceFrame(step/100,4,true);
    assert.ok(paused.frames.every(s=>s.x===0&&s.y===0&&s.foregroundX===0&&s.foregroundY===0));
  }
  assert.equal(masterpieceFrame(0).active,0);
  assert.equal(masterpieceFrame(1).active,3);
});
test("RC19 new editorial chapter art and alpha foreground are optimized WebP",()=>{
  for(const name of ["welcome","family","beauty","foreground"]){
    const data=readFileSync(new URL("../client/public/farmaville/vision/master-"+name+".webp",import.meta.url));
    assert.equal(data.subarray(8,12).toString(),"WEBP");
    assert.ok(data.length<450000);
  }
});

test("RC20 product gallery keeps all 24 actual SKUs and contextual requests are exact",async()=>{
 const {atlasCollections,getAtlasSelection,getAtlasContext,galleryIndex}=await import("../client/src/lib/cinematic-atlas.ts");
 const {catalog}=await import("../client/src/data/catalog.ts");
 const {replyWithContext}=await import("../client/src/lib/assistant-conversation.ts");
 assert.equal(atlasCollections.length,4);
 assert.equal(new Set(atlasCollections.flatMap(c=>c.collection.codes)).size,24);
 for(const c of atlasCollections){
  for(const code of c.collection.codes){
   assert.deepEqual(getAtlasSelection({id:c.id,code}),{id:c.id,code});
   assert.ok(catalog.some(p=>p.code===code));
   const reply=replyWithContext(code,catalog);
   assert.equal(reply.products?.[0]?.code,code);
  }
  assert.ok(replyWithContext(c.question,catalog).products?.length);
 }
 assert.equal(getAtlasSelection({id:"pele",code:"1575801"}),undefined);
 assert.equal(getAtlasSelection({id:"invalid",code:"3234101"}),undefined);
 assert.equal(getAtlasContext("nonsense"),undefined);
 assert.equal(galleryIndex(-1,6),5);assert.equal(galleryIndex(6,6),0);
});
test("RC20 camera easing is bounded and fully neutral with reduced motion",async()=>{
 const {cameraFrame}=await import("../client/src/lib/cinematic-atlas.ts");
 assert.deepEqual(cameraFrame(.5,1,1,true),{scale:1,x:0,y:0,focus:0});
 for(let i=0;i<=100;i++){
  const f=cameraFrame(i/100,20,-20);
  assert.ok(f.scale>=1.045&&f.scale<=1.121);
  assert.ok(Math.abs(f.x)<=2.45&&Math.abs(f.y)<=1.4);
  assert.ok(f.focus>=0&&f.focus<=1);
 }
});
test("RC20 five new compressed editorial images never masquerade as exact SKU photos",async()=>{
 const {atlasCollections}=await import("../client/src/lib/cinematic-atlas.ts");
 for(const path of ["/farmaville/vision/atlas-entry.webp",...atlasCollections.map(c=>c.image)]){
  const data=readFileSync(new URL("../client/public"+path,import.meta.url));
  assert.equal(data.subarray(8,12).toString(),"WEBP");
  assert.ok(data.length<250000);
 }
 const source=readFileSync(new URL("../client/src/components/MasterpieceEdit.tsx",import.meta.url),"utf8");
 assert.match(source,/Imagem temática · IA · não representa os itens/);
});

test("RC21 reality media are real local clips in two web formats and still fallback",async()=>{
 const {realityScenes,realityMedia,nearestRealityChapter}=await import("../client/src/lib/cinematic-reality.ts");
 assert.equal(realityScenes.length,3);
 for(const scene of realityScenes){
  assert.ok(scene.start+scene.duration<=(scene.source===1?32:38));
  const media=realityMedia(scene);
  for(const [format,path] of Object.entries(media)){
   const bytes=readFileSync(new URL("../client/public"+path,import.meta.url));
   assert.ok(bytes.length>1000&&bytes.length<1000000,format+" file budget");
   if(format==="mp4")assert.equal(bytes.subarray(4,8).toString(),"ftyp");
   if(format==="webm")assert.equal(bytes.subarray(0,4).toString("hex"),"1a45dfa3");
   if(format==="poster")assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  }
 }
 assert.equal(nearestRealityChapter([100,300,500],320),1);
 assert.equal(nearestRealityChapter([100,300,500],800),2);
 assert.equal(nearestRealityChapter([],300),0);
 const source=readFileSync(new URL("../client/src/components/RealityExperience.tsx",import.meta.url),"utf8");
 assert.match(source,/muted loop playsInline/);
 assert.match(source,/IntersectionObserver/);
 assert.match(source,/visibilitychange/);
});

test("RC22 uses one real-media tour and bounded reversible chapter navigation",async()=>{
 const {cinemaChapters,cinemaIndex}=await import("../client/src/lib/immersive-cinema.ts");
 assert.equal(cinemaChapters.length,3);
 assert.equal(new Set(cinemaChapters.map(c=>c.scene.id)).size,3);
 assert.deepEqual([-1,0,.25,.5,.75,1,2,NaN].map(cinemaIndex),[0,0,1,1,2,2,2,0]);
 for(const chapter of cinemaChapters)assert.ok(existsSync(new URL("../client/public"+chapter.photo,import.meta.url)));
 const source=readFileSync(new URL("../client/src/components/ImmersiveCinema.tsx",import.meta.url),"utf8");
 assert.match(source,/RealityVideo/);assert.match(source,/Cenário editorial · IA/);
 assert.match(source,/id="categorias"/);assert.match(source,/Link oficial em breve/);
 const home=readFileSync(new URL("../client/src/pages/Home.tsx",import.meta.url),"utf8");
 assert.match(home,/<ImmersiveCinema /);assert.doesNotMatch(home,/<RealExperience /);
});

test("RC24 preserves authentic footage, enables the authorized recording without autoplay and verified link fallback",()=>{
 const cinema=readFileSync(new URL("../client/src/components/ImmersiveCinema.tsx",import.meta.url),"utf8");
 const voice=readFileSync(new URL("../client/src/components/RecordedMascotVoice.tsx",import.meta.url),"utf8");
 const assistant=readFileSync(new URL("../client/src/components/FarmavilleCompanion.tsx",import.meta.url),"utf8");
 const gallery=readFileSync(new URL("../client/src/components/MasterpieceEdit.tsx",import.meta.url),"utf8");
 assert.match(cinema,/Quadro completo/);assert.match(cinema,/channelRequest\(contactUrl,label\)/);
 assert.match(voice,/preload="none"/);assert.doesNotMatch(voice,/autoPlay/);assert.match(voice,/campanha de Dia dos Pais/);assert.match(voice,/farmaville:voice-exclusive/);
 assert.match(assistant,/respostas faladas usam a voz do navegador/i);
 assert.match(gallery,/Solicitar foto da embalagem/);
 assert.match(voice,/recordingPubliclyApproved = true/);assert.match(cinema,/recordingPubliclyApproved&&/);assert.match(assistant,/recordingPubliclyApproved&&/);const recording=readFileSync(new URL("../client/public/farmaville/audio/voz-campanha.mp3",import.meta.url));assert.ok(recording.length>10000&&recording.length<250000);assert.match(voice,/onEnded/);assert.match(voice,/visibilitychange/);assert.match(assistant,/recordedVoiceEvent/);
});

test("RC25 audio-driven continuous jaw uses a bounded timeline and preserves the official texture",async()=>{
 const {sampleJaw,envelopeFromPCM,FRAME_SECONDS}=await import("../client/src/lib/speech-articulation.ts");
 const {campaignJaw}=await import("../client/src/lib/campaign-jaw.ts");
 const {rigTarget}=await import("../client/src/lib/mascot-rig.ts");
 assert.equal(sampleJaw([0,1],FRAME_SECONDS/2),.5);
 assert.equal(sampleJaw([0,1],-1),0);
 assert.equal(sampleJaw([0,1],30),0);
 assert.ok(campaignJaw.length>400&&campaignJaw.every(v=>v>=0&&v<=1));
 assert.ok(campaignJaw.some(v=>v===0)&&campaignJaw.some(v=>v>.8));
 const pcm=new Float32Array(4800);pcm.fill(.15,2000,3500);
 const env=envelopeFromPCM(pcm,24000);assert.ok(env.some(v=>v===0)&&env.some(v=>v>.8));
 assert.equal(rigTarget(0,0,0,"speaking",.43,false).jaw,.43);
 assert.equal(rigTarget(0,0,0,"idle",.43,false).jaw,0);
});

test("RC26 only uses explicitly approved same-origin exact replies, never arbitrary text",async()=>{
 const {validatedVoiceBank,voiceBankEntry,requestBankAudio}=await import("../client/src/lib/voice-bank.ts");
 const {isApprovedVoiceReply}=await import("../shared/voice-replies.ts");
 const text="Primeiro me diga qual produto você quer adicionar.";
 const id="1234567890abcdef",entry={id,text,path:"/farmaville/audio/voice-bank/"+id+".mp3",approved:true,sha256:"a".repeat(64),seconds:3};
 assert.equal(isApprovedVoiceReply(text),true);
 assert.equal(validatedVoiceBank([entry]).get(text),entry);
 for(const invalid of [{...entry,approved:false},{...entry,path:"https://example.org/test.mp3"},{...entry,text:"Texto arbitrário"},{...entry,seconds:100},{...entry,sha256:"bad"}])assert.equal(validatedVoiceBank([invalid]).size,0);
 assert.equal(voiceBankEntry("Texto arbitrário"),undefined);
 const phrases=JSON.parse(readFileSync(new URL("../tools/voice-engine/phrases.json",import.meta.url),"utf8"));
 assert.equal(phrases.length,35);assert.ok(phrases.every(isApprovedVoiceReply));
 const assistant=readFileSync(new URL("../client/src/components/FarmavilleCompanion.tsx",import.meta.url),"utf8");
 assert.match(assistant,/requestBankAudio/);assert.doesNotMatch(assistant,/requestVoiceReply|dynamicVoiceAvailable/);
});

test("RC26 legacy gateway is disabled independently of inherited environment",async()=>{
 const {default:handler}=await import("../server/mascot-voice.ts");
 for(const method of ["GET","POST"]){
  let body;const res={statusCode:0,setHeader(){},end(v){body=JSON.parse(v)}};
  await handler({method},res);
  assert.equal(res.statusCode,method==="GET"?200:503);
  assert.deepEqual(body,method==="GET"?{enabled:false}:{error:"disabled_static_voice_bank"});
 }
});

test("RC27 Acolhedora bank includes approved sample and checks every deployed content hash",async()=>{
 const {createHash}=await import("node:crypto");
 const {voiceBankEntry,voiceBankAvailable,requestBankAudio}=await import("../client/src/lib/voice-bank.ts");
 const manifest=JSON.parse(readFileSync(new URL("../client/src/lib/voice-bank-manifest.json",import.meta.url),"utf8"));
 assert.equal(voiceBankAvailable,manifest.length>0);
 assert.ok(manifest.length<=35);
 assert.equal(new Set(manifest.map(x=>x.id)).size,manifest.length);
 const official=voiceBankEntry("Primeiro me diga qual produto você quer adicionar.");
 if(official){assert.equal(official.profile,"acolhedora-03");assert.equal(official.validation,"owner-audition")}
 for(const entry of manifest){
  const bytes=readFileSync(new URL("../client/public"+entry.path,import.meta.url));
  assert.equal(entry.profile,"acolhedora-03");
  assert.ok(["owner-audition"].includes(entry.validation));
  assert.equal(createHash("sha256").update(bytes).digest("hex"),entry.sha256);
  assert.equal(createHash("sha256").update(entry.text).digest("hex").slice(0,16),entry.id);
  assert.equal(voiceBankEntry(entry.text)?.id,entry.id);
  assert.doesNotMatch(entry.text,/\d|emerg.nci|medicamento|farmac.utic|sintoma|receita|doses|orienta..o m.dica|seguran.a/i);
 }
 if(!official)return;
 const bytes=readFileSync(new URL("../client/public"+official.path,import.meta.url));
 const originalFetch=globalThis.fetch;
 try{
  globalThis.fetch=async()=>new Response(bytes,{headers:{"Content-Type":"audio/mpeg"}});
  assert.equal((await requestBankAudio(official,new AbortController().signal))?.byteLength,bytes.length);
  globalThis.fetch=async()=>new Response(new Uint8Array(bytes.length),{headers:{"Content-Type":"audio/mpeg"}});
  assert.equal(await requestBankAudio(official,new AbortController().signal),null);
 }finally{globalThis.fetch=originalFetch}
 assert.equal(voiceBankEntry("Texto livre"),undefined);
});
