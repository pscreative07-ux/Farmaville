/** Farmaville Identity Lock V3.1 — exact approved body and expression crops. */
import { characterImage, type CharacterMood } from "@/lib/mascot-expression";
export type { CharacterMood } from "@/lib/mascot-expression";
export { characterImage } from "@/lib/mascot-expression";
export default function Character({ mood = "avatar", className = "", label = "" }: { mood?: CharacterMood; className?: string; label?: string }) {
 const body=mood.endsWith("-original");
 return <img className={`character-art ${className}`} src={characterImage(mood)} alt={label} width={body?883:142} height={body?1782:125} decoding="async" data-character-mood={mood}/>;
}
