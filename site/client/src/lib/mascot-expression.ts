/** RC14: a deterministic visual state machine. All illustrated expressions come from the approved V3.1 sheet. */
export type CharacterMood = "avatar" | "alegria" | "curioso" | "preocupado" | "confiante" | "sorriso" | "saudacao-original" | "entrega-original" | "apresentacao-original" | "pensativo" | "entusiasmado" | "piscadela" | "satisfacao" | "surpresa" | "atencao";
export type MascotState = "idle" | "listening" | "thinking" | "speaking" | "celebrating" | "reply";
export type MascotFace = "avatar" | "sorriso" | "alegria" | "satisfacao" | "curioso" | "surpresa" | "atencao" | "preocupado" | "confiante";
export const MASCOT_ROOT="/farmaville/mascot-v31/";
const moodMap:Record<CharacterMood,MascotFace>={
 avatar:"avatar",sorriso:"sorriso",alegria:"alegria",curioso:"curioso",preocupado:"preocupado",confiante:"confiante",pensativo:"atencao",entusiasmado:"alegria",piscadela:"satisfacao",satisfacao:"satisfacao",surpresa:"surpresa",atencao:"atencao","saudacao-original":"sorriso","entrega-original":"alegria","apresentacao-original":"confiante"
};
export function characterImage(mood:CharacterMood){return MASCOT_ROOT+(mood.endsWith("-original")?"official":moodMap[mood])+".webp"}
export function mascotFrame(state:MascotState,mood:CharacterMood,motion:boolean,mouth:boolean,blink:boolean):MascotFace{
 if(state==="listening"||state==="thinking")return "atencao";
 if(mood==="preocupado")return "preocupado";
 if(state==="speaking")return motion&&mouth?"alegria":"sorriso";
 if(state==="celebrating")return "alegria";
 if(motion&&blink&&(state==="idle"||mood==="sorriso"||mood==="confiante"))return "satisfacao";
 return moodMap[mood];
}
