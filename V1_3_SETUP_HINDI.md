# AI 10X V1.3 — Quick Setup

## 1) API key
- Google AI Studio में Gemini API key बनाएं: https://aistudio.google.com/app/apikey
- Cloudflare Pages → Settings → Variables and Secrets → Add secret
- Name: `GEMINI_API_KEY`
- Value: अपनी API key (किसी chat या GitHub में paste न करें)
- `SUPABASE_URL` नाम का variable जोड़ें: आपका Supabase Project URL
- `SUPABASE_ANON_KEY` नाम का variable जोड़ें: Supabase anon/publishable key

## 2) Supabase login setup
- V1.2 वाले Supabase project में `supabase/schema.sql` run करें.
- `app.js` के सबसे ऊपर `SUPABASE_URL` और `SUPABASE_ANON_KEY` में वही project URL और anon/publishable key भरें.
- Account tab से signup/login करें. Image और Video generation के लिए login अनिवार्य है.
- Server हर generation request पर Supabase Auth से session verify करता है.

## 3) Deploy
- इस ZIP को extract करें.
- पूरा folder GitHub repository में upload करें.
- Cloudflare Pages में repository connect करें.
- Build command खाली; output directory project root (`/`) रखें.
- Deploy के बाद `https://your-site.pages.dev` खोलें.

## 4) Test order
1. AI Chat test करें.
2. Image tab → Standard → 1:1 prompt → Generate.
3. Image tab → Premium test (billing/limits check करके).
4. Video tab → 5 seconds → 9:16 → Generate.
5. Optional: image upload करके image-to-video test करें.

## 5) Important
- V1.2 Supabase setup पहले जैसा है: `app.js` में project URL और anon key, फिर `supabase/schema.sql`.
- Supabase `service_role` key browser में कभी न डालें.
- API key को केवल Cloudflare secret में रखें.
- Generation free/unlimited नहीं है. Provider billing और quota जाँचें.
- Media endpoints Supabase login/session verify करते हैं; बिना login generation बंद रहेगी.
- V1.3 अभी production audited नहीं है; public users के लिए launch से पहले per-user rate limits, quota ledger, media storage, deletion policy और abuse checks जोड़ें. Cloudflare WAF/rate limiting rules भी configure करें.

## Local test
Node.js LTS के साथ:
```bash
npx wrangler pages dev .
```
`.dev.vars` (GitHub में upload न करें):
```env
GEMINI_API_KEY=your_key_here
```
