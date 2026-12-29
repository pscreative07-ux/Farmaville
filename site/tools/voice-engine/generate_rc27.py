"""RC27 local-only Portuguese candidate synthesis with the selected Acolhedora 03 profile."""
import argparse, hashlib, json, os, random, time
from pathlib import Path
import numpy as np
import torch, torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from chatterbox.models.tokenizers.tokenizer import ChineseCangjieConverter

PROFILE="acolhedora-03"
PARAMS={"exaggeration":.45,"cfg_weight":.40,"temperature":.65,"repetition_penalty":1.6}
# Short, frequently used replies first; the full catalogue remains available.
ORDER=[0,1,2,3,4,7,15,9,14,16,18,11,10,17,19,22,23,20,21,27,28,5,6,8,29,30,32,34,12,13,33,24,25,26,31]
def main():
    p=argparse.ArgumentParser()
    p.add_argument("--reference",required=True,type=Path,help="approved 5.10–14.06 s reference excerpt")
    p.add_argument("--output",required=True,type=Path)
    p.add_argument("--limit",type=int,default=35)
    p.add_argument("--device",choices=["cpu","cuda","auto"],default="auto")
    a=p.parse_args()
    root=Path(__file__).resolve().parents[2]
    out=a.output.resolve()
    if out.is_relative_to(root) or not a.reference.is_file() or not 1<=a.limit<=35:p.error("Referência, pasta privada ou limite inválidos")
    out.mkdir(parents=True,exist_ok=True)
    torch.set_num_threads(min(6,os.cpu_count() or 1));torch.set_num_interop_threads(1)
    device="cuda" if a.device=="auto" and torch.cuda.is_available() else "cpu" if a.device=="auto" else a.device
    ChineseCangjieConverter._init_segmenter=lambda self:None
    phrases=json.loads(Path(__file__).with_name("phrases.json").read_text(encoding="utf-8"))
    model=ChatterboxMultilingualTTS.from_pretrained(device=device)
    model.prepare_conditionals(str(a.reference.resolve()),exaggeration=PARAMS["exaggeration"])
    for index in ORDER[:a.limit]:
        phrase=phrases[index];key=hashlib.sha256(phrase.encode()).hexdigest()[:16]
        wav=out/f"{key}.wav";meta=out/f"{key}.json"
        if wav.exists() and meta.exists():
            old=json.loads(meta.read_text())
            if old.get("profile")==PROFILE and old.get("sha256")==hashlib.sha256(wav.read_bytes()).hexdigest():continue
        random.seed(73);np.random.seed(73);torch.manual_seed(73)
        t=time.monotonic();print("START",index,key,phrase,flush=True)
        audio=model.generate(phrase.replace("😊","").strip(),language_id="pt",**PARAMS)
        seconds=audio.shape[-1]/model.sr
        if not torch.isfinite(audio).all() or not .5<=seconds<=60:
            print("REJECT invalid waveform",key,flush=True);continue
        tmp=out/f"{key}.tmp.wav"
        torchaudio.save(str(tmp),audio.cpu(),model.sr,encoding="PCM_S",bits_per_sample=16)
        tmp.replace(wav)
        data={"id":key,"text":phrase,"profile":PROFILE,"engine":"chatterbox-tts/0.1.7 multilingual","sha256":hashlib.sha256(wav.read_bytes()).hexdigest(),"seconds":seconds,"seed":73,**PARAMS,"reference_sha256":hashlib.sha256(a.reference.read_bytes()).hexdigest()}
        meta.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding="utf-8")
        print("DONE",key,seconds,round(time.monotonic()-t,1),flush=True)
if __name__=="__main__":main()
