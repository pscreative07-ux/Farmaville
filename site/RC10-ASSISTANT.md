# Farmaville RC10 — Living Character
Preview only. Never merge to main without approval.
- Existing official mascot art; 2D animated portrait, expressions timed to browser speech boundaries and fallback speaking cycle. No 3D rig or phoneme-level lip sync.
- Optional original sound cue, off by default; browser voice selector and optional microphone remain user-controlled.
- Store guide reflects scroll position on home and route; all navigation is explicit.
- Commercial catalog, prices and links remain local and verified against catalog. Conversation is ephemeral; preferences only are stored locally.
- AI interpretation is disabled by default. To enable on a dedicated preview environment, configure server-only `FARMAVILLE_AI_ENABLED=true`, `OPENAI_API_KEY`, `FARMAVILLE_AI_MODEL` (a model supporting strict JSON Schema Chat Completions). Never use a VITE_ prefix for secrets. Only after the user opts in, unmatched queries can be sent to the provider; no history or cart is sent. Output is a strict intent enum and literal search term, NOT free-form medical guidance. Unknown/unavailable service falls back locally.
- Provider calls are bounded by per-process counters and timeout; these are not a distributed/global spend limit. Configure provider project budgets, managed rate limiting and privacy review before enabling on a public production deployment. No real API call was used in automated tests.
