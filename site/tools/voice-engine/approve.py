"""Explicit human approval of an auditioned recording, exact phrase and hash."""
import argparse, hashlib, json, pathlib, subprocess
p=argparse.ArgumentParser()
p.add_argument("--candidates",required=True,type=pathlib.Path)
p.add_argument("--approve",required=True,nargs="+")
p.add_argument("--confirm-listened",required=True,action="store_true")
a=p.parse_args()
root=pathlib.Path(__file__).resolve().parents[2]
manifest=root/"client/src/lib/voice-bank-manifest.json"
bank=root/"client/public/farmaville/audio/voice-bank"
bank.mkdir(parents=True,exist_ok=True)
phrases=json.loads(pathlib.Path(__file__).with_name("phrases.json").read_text(encoding="utf-8"))
entries={e["id"]:e for e in json.loads(manifest.read_text(encoding="utf-8"))}
for id in a.approve:
    if len(id)!=16 or any(c not in "0123456789abcdef" for c in id):p.error("ID inválido")
    wav=a.candidates/f"{id}.wav"
    meta=json.loads((a.candidates/f"{id}.json").read_text(encoding="utf-8"))
    text=meta["text"]
    if text not in phrases or hashlib.sha256(text.encode()).hexdigest()[:16]!=id or hashlib.sha256(wav.read_bytes()).hexdigest()!=meta["sha256"]:p.error("Metadados ou hash incompatíveis")
    if not 0<meta["seconds"]<=60:p.error("Duração inválida")
    mp3=bank/f"{id}.mp3"
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(wav),"-c:a","libmp3lame","-b:a","128k",str(mp3)],check=True)
    if not 100<mp3.stat().st_size<=2_000_000:p.error("Tamanho inválido")
    entries[id]={"id":id,"text":text,"path":f"/farmaville/audio/voice-bank/{id}.mp3","approved":True,"sha256":hashlib.sha256(mp3.read_bytes()).hexdigest(),"seconds":meta["seconds"]}
manifest.write_text(json.dumps(list(entries.values()),ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
