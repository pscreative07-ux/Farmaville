export type RecognitionEvent={results:ArrayLike<ArrayLike<{transcript:string}>>};
export type SpeechRecognitionLike={lang:string;interimResults:boolean;maxAlternatives:number;onresult:((e:RecognitionEvent)=>void)|null;onerror:((e:{error?:string})=>void)|null;onend:(()=>void)|null;start:()=>void;abort:()=>void};
type VoiceWindow=Window & {SpeechRecognition?:new()=>SpeechRecognitionLike;webkitSpeechRecognition?:new()=>SpeechRecognitionLike};
export const speechRecognitionConstructor=()=>{const w=window as VoiceWindow;return w.SpeechRecognition||w.webkitSpeechRecognition};
export function speakPortuguese(message:string,onDone:()=>void,onBoundary?:()=>void,voiceURI?:string):boolean{
  if(typeof window.speechSynthesis==="undefined"||typeof SpeechSynthesisUtterance==="undefined")return false;
  try{
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(message);
    utterance.lang="pt-BR";utterance.rate=0.94;utterance.pitch=1.08;
    const voices=window.speechSynthesis.getVoices();
    const voice=voices.find(v=>v.voiceURI===voiceURI&&v.lang.toLowerCase().startsWith("pt"))||voices.find(v=>v.lang.toLowerCase()==="pt-br"&&v.localService)||voices.find(v=>v.lang.toLowerCase()==="pt-br");
    if(voice)utterance.voice=voice;
    utterance.onboundary=()=>onBoundary?.();utterance.onend=onDone;utterance.onerror=onDone;
    window.speechSynthesis.speak(utterance);return true;
  }catch{return false}
}

export function playCareCue(){try{const sound=new Audio("/farmaville/audio/acolhimento.mp3");sound.volume=.42;void sound.play().catch(()=>{})}catch{}}
