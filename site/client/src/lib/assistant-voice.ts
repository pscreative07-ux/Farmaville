export type RecognitionEvent={results:ArrayLike<ArrayLike<{transcript:string}>>};
export type SpeechRecognitionLike={lang:string;interimResults:boolean;maxAlternatives:number;onresult:((e:RecognitionEvent)=>void)|null;onerror:((e:{error?:string})=>void)|null;onend:(()=>void)|null;start:()=>void;abort:()=>void};
type VoiceWindow=Window & {SpeechRecognition?:new()=>SpeechRecognitionLike;webkitSpeechRecognition?:new()=>SpeechRecognitionLike};
export const speechRecognitionConstructor=()=>{const w=window as VoiceWindow;return w.SpeechRecognition||w.webkitSpeechRecognition};
export function speakPortuguese(message:string,onDone:()=>void):boolean{
  if(typeof window.speechSynthesis==="undefined"||typeof SpeechSynthesisUtterance==="undefined")return false;
  try{
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(message);
    utterance.lang="pt-BR";utterance.rate=0.96;utterance.pitch=1.03;
    const voices=window.speechSynthesis.getVoices();
    const voice=voices.find(v=>v.lang.toLowerCase()==="pt-br"&&v.localService)||voices.find(v=>v.lang.toLowerCase()==="pt-br");
    if(voice)utterance.voice=voice;
    utterance.onend=onDone;utterance.onerror=onDone;
    window.speechSynthesis.speak(utterance);return true;
  }catch{return false}
}
