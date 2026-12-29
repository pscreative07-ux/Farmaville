# RC25 — Signature Digital Human

The existing owner-authorized campaign MP3 remains unchanged. A 40 ms jaw envelope
is measured from its PCM (speech-band filtered); playback samples the track using
the actual media clock. This improves rhythm and silence handling; it is not
phoneme/viseme recognition or a new 3D facial model. Browser TTS uses word
boundaries/approximation; browser APIs do not expose its raw audio.

Dynamic custom voice is off by default. To activate only after the original voice
provider confirms rights, a reusable voice ID, a working private HTTPS speech
gateway and billing consent, set the following **server-side** preview variables
in Vercel (never use VITE_ prefixes or commit secret values):

- FARMAVILLE_VOICE_ENABLED=true
- FARMAVILLE_VOICE_URL=https://your-authorized-gateway.example/synthesize
- FARMAVILLE_VOICE_TOKEN=<server-side token>
- FARMAVILLE_VOICE_ID=<authorized original voice ID>

The gateway must accept POST JSON `{text, voice_id, locale:"pt-BR", format:"mp3"}`
with Bearer token and return audio/mpeg (100 bytes–2 MB). Only bounded deterministic
storefront reply templates are accepted; no question, personal data, arbitrary
prompt or reference recording is sent. The gateway should enforce a durable
budget/rate limit; the site has only a per-warm-instance quota and cannot guarantee
a distributed spending cap. No vendor account, voice clone or billable synthesis
was created by RC25. Confirm provider terms and rights before enabling.

The UI identifies generated speech as AI, keeps original campaign playback separate,
uses browser speech when the gateway is disabled and allows the visitor to change
the voice preference. The custom audio jaw envelope is calculated from decoded PCM.
