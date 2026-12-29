"""Private QA for RC27 candidates, including local ASR and the Chatterbox voice embedding.
This tool does not publish anything. Numeric and clinical replies require manual audition.
"""
import argparse, hashlib, json, re, subprocess, unicodedata, time
from pathlib import Path
import numpy as np, librosa, torch
from chatterbox.models.voice_encoder import VoiceEncoder
from huggingface_hub import hf_hub_download
from transformers import AutoProcessor, AutoModelForSpeechSeq2Seq

def canonical(text):
    text=unicodedata.normalize("NFKD",text.casefold())
    return " ".join(re.findall(r"[a-z0-9]+","".join(c for c in text if not unicodedata.combining(c))))

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--candidates",required=True,type=Path)
    p.add_argument("--reference",required=True,type=Path)
    p.add_argument("--staging",required=True,type=Path)
    p.add_argument("--watch-seconds",type=int,default=0)
    a=p.parse_args()
    root=Path(__file__).resolve().parents[2]
    out=a.staging.resolve()
    if out.is_relative_to(root):p.error("Use uma pasta privada")
    out.mkdir(parents=True,exist_ok=True)
    torch.set_num_threads(3)
    processor=AutoProcessor.from_pretrained("openai/whisper-tiny",local_files_only=True)
    asr=AutoModelForSpeechSeq2Seq.from_pretrained("openai/whisper-tiny",local_files_only=True).eval()
    ve=VoiceEncoder();ve.load_state_dict(torch.load(hf_hub_download("ResembleAI/chatterbox","ve.pt",local_files_only=True),weights_only=True,map_location="cpu"));ve.eval()
    phrases=json.loads(Path(__file__).with_name("phrases.json").read_text(encoding="utf-8"))
    src,_=librosa.load(a.reference,sr=16000)
    ref=ve.embeds_from_wavs([src],sample_rate=16000)
    deadline=time.monotonic()+max(0,a.watch_seconds)
    while True:
        for meta in sorted(a.candidates.glob("*.json")):
            try:
                m=json.loads(meta.read_text());key=m["id"];text=m["text"]
                wav=a.candidates/f"{key}.wav";report=out/f"{key}.json";mp3=out/f"{key}.mp3"
                if key!=hashlib.sha256(text.encode()).hexdigest()[:16] or text not in phrases or m["profile"]!="acolhedora-03" or hashlib.sha256(wav.read_bytes()).hexdigest()!=m["sha256"]:continue
                if report.exists() and json.loads(report.read_text()).get("source_sha256")==m["sha256"]:continue
                subprocess.run(["ffmpeg","-v","error","-y","-i",str(wav),"-c:a","libmp3lame","-b:a","128k",str(mp3)],check=True)
                samples,_=librosa.load(mp3,sr=16000)
                if not np.isfinite(samples).all() or not .5<=len(samples)/16000<=60:raise ValueError("invalid waveform")
                emb=ve.embeds_from_wavs([samples],sample_rate=16000)
                cos=float(ve.voice_similarity(ref,emb))
                inputs=processor(samples,sampling_rate=16000,return_tensors="pt",return_attention_mask=True)
                with torch.inference_mode():ids=asr.generate(**inputs,language="portuguese",task="transcribe",max_new_tokens=150)
                transcript=processor.batch_decode(ids,skip_special_tokens=True)[0].strip()
                # Never auto-release numeric contact / opening hours or safety-related recordings.
                sensitive=bool(re.search(r"\d|emerg.nci|medicamento|farmac.utic|sintoma|receita|doses|orienta..o m.dica|seguran.a",text,re.I))
                exact=canonical(transcript)==canonical(text)
                clipped=int(np.sum(np.abs(samples)>=.999))
                accepted=exact and cos>=.80 and clipped==0 and not sensitive
                result={"id":key,"text":text,"profile":"acolhedora-03","source_sha256":m["sha256"],"sha256":hashlib.sha256(mp3.read_bytes()).hexdigest(),"seconds":round(len(samples)/16000,3),"transcript":transcript,"exact":exact,"speaker_cosine":round(cos,4),"clipped_samples":clipped,"requires_manual_review":sensitive,"preview_accepted":accepted,"owner_auditioned":m.get("owner_auditioned",False)}
                report.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf-8")
                print(json.dumps(result,ensure_ascii=False),flush=True)
            except Exception as e:print("QA failed",meta.name,str(e),flush=True)
        if time.monotonic()>=deadline:break
        time.sleep(5)
if __name__=="__main__":main()
