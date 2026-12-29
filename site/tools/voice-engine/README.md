# RC26 – Signature Voice Engine

A geração é realizada localmente, uma única vez para cada frase autorizada; Vercel serve MP3 estático. Nenhum serviço de síntese externo é usado pelo assistente. Voz sintética exige validação humana antes de publicação. A gravação original RC24 permanece intacta.

## Windows (PowerShell, Python 3.12, FFmpeg no PATH)
A partir da pasta site:
```powershell
py -3.12 -m venv D:\Clara_Workspace\FarmavilleVoiceVenv
$py = "D:\Clara_Workspace\FarmavilleVoiceVenv\Scripts\python.exe"
& $py -m pip install torch==2.6.0+cpu torchaudio==2.6.0+cpu --index-url https://download.pytorch.org/whl/cpu
& $py -m pip install chatterbox-tts==0.1.7
& $py tools/voice-engine/generate.py --reference "D:\CAMINHO\Farmaville-Audio-Original.wav" --output "D:\Clara_Workspace\FarmavilleVoiceCandidates" --device cpu --limit 1
```
A primeira execução baixa os pesos públicos do Chatterbox Multilingual. O áudio de referência permanece local. O gerador é restrito ao português e não inicializa o segmentador opcional de chinês. Depois do primeiro download, defina `$env:HF_HUB_OFFLINE = "1"` para carregar os pesos do cache local. A síntese em CPU pode ser lenta. O modelo desta versão suporta português (pt); não há garantia de sotaque, pronúncia ou identidade perfeita. Não remova o watermark do modelo.

Após ouvir a fala e confirmar se a voz, conteúdo e pronúncia são aceitáveis, use o ID real (nome do WAV, sem extensão):
```powershell
& $py tools/voice-engine/approve.py --candidates "D:\Clara_Workspace\FarmavilleVoiceCandidates" --approve ID_REAL --confirm-listened
```
Ouça também o MP3 gerado antes de publicar. O comando inclui apenas os arquivos aprovados e atualiza o manifesto. Repita com --limit 35 para gerar as outras frases fixas; a geração ignora WAVs já existentes. O banco não cobre respostas de texto variáveis, que usam voz do navegador. Não é necessário manter o PC ligado para servir as falas aprovadas. Internet/hospedagem/energia podem ter custos próprios; não há assinatura de síntese.
