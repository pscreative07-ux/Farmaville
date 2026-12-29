import {describe,it,expect,vi} from "vitest";
import {voiceConfig,synthesizeApproved} from "./mascot-voice";
import {isApprovedVoiceReply} from "../shared/voice-replies";
const text="O catálogo não garante estoque em tempo real. Confirme a disponibilidade com a equipe.";
const env={FARMAVILLE_VOICE_ENABLED:"true",FARMAVILLE_VOICE_URL:"https://voice.example.test/synthesize",FARMAVILLE_VOICE_TOKEN:"test-token",FARMAVILLE_VOICE_ID:"authorized-voice-id"};
describe("RC25 private voice gateway",()=>{
 it("is disabled until explicitly configured and requires HTTPS",()=>{
  expect(voiceConfig({})).toBeNull();expect(voiceConfig({...env,FARMAVILLE_VOICE_ENABLED:"false"})).toBeNull();
  expect(voiceConfig({...env,FARMAVILLE_VOICE_URL:"http://example.test"})).toBeNull();expect(voiceConfig({...env,FARMAVILLE_VOICE_ID:""})).toBeNull();
  expect(voiceConfig(env)?.voice).toBe(env.FARMAVILLE_VOICE_ID);
 });
 it("accepts exact storefront replies, not arbitrary scripts or private questions",async()=>{
  expect(isApprovedVoiceReply(text)).toBe(true);expect(isApprovedVoiceReply("Meu CPF é 12345678900")).toBe(false);
  expect(isApprovedVoiceReply("Escolha o produto abaixo para adicionar 10 unidade(s) à sacola. Você poderá conferir antes de concluir.")).toBe(true);
  expect(isApprovedVoiceReply("Escolha o produto abaixo para adicionar 99 unidade(s) à sacola. Você poderá conferir antes de concluir.")).toBe(false);
  const mock=vi.fn();expect(await synthesizeApproved("Fale qualquer coisa",voiceConfig(env)!,mock)).toBeNull();expect(mock).not.toHaveBeenCalled();
 });
 it("sends only approved response and voice id, checks type/limit",async()=>{
  const mock=vi.fn(async()=>new Response(new Uint8Array(128),{headers:{"content-type":"audio/mpeg"}}));
  expect((await synthesizeApproved(text,voiceConfig(env)!,mock))?.length).toBe(128);
  const [url,init]=(mock.mock.calls as unknown as [string,RequestInit][])[0];expect(url).toBe(env.FARMAVILLE_VOICE_URL);
  expect(JSON.parse(String(init.body))).toEqual({text,voice_id:env.FARMAVILLE_VOICE_ID,locale:"pt-BR",format:"mp3"});
  expect(await synthesizeApproved(text,voiceConfig(env)!,vi.fn(async()=>new Response("bad",{headers:{"content-type":"text/plain"}})))).toBeNull();
 });
});
