"""Generate private candidates locally; this script never publishes audio."""
import argparse, hashlib, json, os, pathlib, time
import torch
import torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from chatterbox.models.tokenizers.tokenizer import ChineseCangjieConverter

p = argparse.ArgumentParser()
p.add_argument("--reference", required=True, type=pathlib.Path)
p.add_argument("--output", required=True, type=pathlib.Path)
p.add_argument("--device", choices=["cpu","cuda","auto"], default="auto")
p.add_argument("--limit", type=int, default=1)
args = p.parse_args()
root = pathlib.Path(__file__).resolve().parents[2]
out = args.output.resolve()
if out.is_relative_to(root):
    p.error("Use um diretório privado fora do repositório do site.")
if not args.reference.is_file() or args.limit < 1:
    p.error("Referência ausente ou limite inválido.")
out.mkdir(parents=True, exist_ok=True)
device = ("cuda" if torch.cuda.is_available() else "cpu") if args.device == "auto" else args.device
torch.set_num_threads(min(6, os.cpu_count() or 1))
torch.set_num_interop_threads(1)
torch.manual_seed(26)
phrases = json.loads(pathlib.Path(__file__).with_name("phrases.json").read_text(encoding="utf-8"))
print(f"Carregando Chatterbox multilingual, {device}", flush=True)
# This generator only synthesizes Portuguese; the optional Chinese segmenter
# would otherwise download an unrelated model at startup.
ChineseCangjieConverter._init_segmenter = lambda self: None
model = ChatterboxMultilingualTTS.from_pretrained(device=device)
for phrase in phrases[:args.limit]:
    id = hashlib.sha256(phrase.encode()).hexdigest()[:16]
    wav = out / f"{id}.wav"
    if wav.exists():
        print(f"Já existe: {wav}", flush=True)
        continue
    start = time.monotonic()
    audio = model.generate(phrase.replace("😊","").strip(), language_id="pt",
                           audio_prompt_path=str(args.reference.resolve()),
                           exaggeration=.5, cfg_weight=.5, temperature=.8)
    temporary = out / f"{id}.tmp.wav"
    torchaudio.save(str(temporary), audio.cpu(), model.sr)
    temporary.replace(wav)
    (out / f"{id}.json").write_text(json.dumps({"id":id,"text":phrase,"engine":"chatterbox-tts/0.1.7 multilingual","sha256":hashlib.sha256(wav.read_bytes()).hexdigest(),"seconds":audio.shape[-1]/model.sr},ensure_ascii=False,indent=2),encoding="utf-8")
    print(f"{wav}: {audio.shape[-1]/model.sr:.2f}s, execução {time.monotonic()-start:.1f}s", flush=True)
