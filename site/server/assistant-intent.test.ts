import {describe,it,expect,vi,beforeEach,afterEach} from "vitest";
import {classifyQuestion} from "./assistant-intent";
describe("Farmaville constrained model adapter",()=>{
 beforeEach(()=>{vi.stubEnv("OPENAI_API_KEY","test-only");vi.stubEnv("FARMAVILLE_AI_MODEL","mock-model")});
 afterEach(()=>vi.unstubAllEnvs());
 function mock(intent:string,term:string){return vi.fn(async()=>new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({intent,term})}}]}))) as unknown as typeof fetch}
 it("uses strict schema and accepts literal only",async()=>{const f=mock("search","Intimus");expect(await classifyQuestion("estou atrás de Intimus",f)).toEqual({intent:"search",term:"Intimus"});const call=(f as unknown as ReturnType<typeof vi.fn>).mock.calls[0];const body=JSON.parse(call[1].body);expect(body.response_format.json_schema.strict).toBe(true);expect(body.store).toBe(false)});
 it("rejects fabricated product and unapproved intent",async()=>{expect(await classifyQuestion("procuro algo",mock("search","Intimus"))).toBeNull();expect(await classifyQuestion("comprar agora",mock("buy",""))).toBeNull()});
 it("does not depend on external service availability",async()=>{expect(await classifyQuestion("oi",vi.fn(async()=>new Response("",{status:429})) as unknown as typeof fetch)).toBeNull()});
});

it("keeps urgent requests away from the external classifier",async()=>{
 const fetcher=vi.fn();
 for(const question of ["quero me matar","estou passando mal","que dose tomar?"]){
  expect(await classifyQuestion(question,fetcher)).toBeNull();
 }
 expect(fetcher).not.toHaveBeenCalled();
});
