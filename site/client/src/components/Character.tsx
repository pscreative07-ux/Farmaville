/** Official Farmaville Mascot Identity Lock V2.0 — approved source crops. */
export type CharacterMood = "avatar" | "alegria" | "curioso" | "preocupado" | "confiante" | "sorriso" | "saudacao-original" | "entrega-original" | "apresentacao-original" | "pensativo" | "entusiasmado" | "piscadela";
export function characterImage(mood: CharacterMood) {
  return `/farmaville/mascot-v2/${mood}.webp`;
}
export default function Character({ mood = "avatar", className = "", label = "" }: { mood?: CharacterMood; className?: string; label?: string }) {
  return <img className={`character-art ${className}`} src={characterImage(mood)} alt={label} width={mood.endsWith("original") ? 179 : 118} height={mood.endsWith("original") ? 272 : 124} decoding="async" data-character-mood={mood}/>;
}
