"""Promote only explicitly auditioned and authorized QA-passed audio to RC27."""
import argparse, hashlib, json, re, shutil
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument("--staging",required=True,type=Path)
p.add_argument("--approve",required=True,nargs="+",help="IDs of individually auditioned recordings")
p.add_argument("--confirm-public-github-vercel",required=True,action="store_true",help="Explicit owner authorization for these files and destinations")
a=p.parse_args()
root=Path(__file__).resolve().parents[2]
manifest=root/"client/src/lib/voice-bank-manifest.json"
bank=root/"client/public/farmaville/audio/voice-bank"
phrases=json.loads(Path(__file__).with_name("phrases.json").read_text(encoding="utf-8"))
bank.mkdir(parents=True,exist_ok=True)
entries=[]
for report in sorted(a.staging.glob("*.json")):
    m=json.loads(report.read_text());key=m["id"];text=m["text"]
    if key not in a.approve:continue
    if not m.get("preview_accepted") or m.get("requires_manual_review") or not m.get("exact") or m["profile"]!="acolhedora-03":continue
    if text not in phrases or hashlib.sha256(text.encode()).hexdigest()[:16]!=key:raise ValueError("invalid phrase")
    if re.search(r"\d|emerg.nci|medicamento|farmac.utic|sintoma|receita|doses|orienta..o m.dica|seguran.a",text,re.I):raise ValueError("manual review required")
    src=a.staging/f"{key}.mp3"
    if hashlib.sha256(src.read_bytes()).hexdigest()!=m["sha256"] or not .5<=m["seconds"]<=60 or not 100<src.stat().st_size<2_000_000 or m["speaker_cosine"]<.80 or m["clipped_samples"]!=0:raise ValueError("invalid QA")
    entries.append({"id":key,"text":text,"path":f"/farmaville/audio/voice-bank/{key}.mp3","approved":True,"sha256":m["sha256"],"seconds":m["seconds"],"profile":"acolhedora-03","validation":"owner-audition"})
if set(e["id"] for e in entries)!=set(a.approve):raise ValueError("Every approved ID must pass QA")
for entry in entries:
    key=entry["id"]
    shutil.copyfile(a.staging/f"{key}.mp3",bank/f"{key}.mp3")
manifest.write_text(json.dumps(entries,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print(f"{len(entries)} audio files in RC27 preview")
