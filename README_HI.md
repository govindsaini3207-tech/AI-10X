# AI 10X — Launch Preparation Pack

यह source package आपके भविष्य के लॉन्च की तैयारी है। इसे आपके GitHub/Cloudflare/Supabase अकाउंट में deploy नहीं किया गया है।

## अभी क्या शामिल है
- Hindi + English UI toggle
- Responsive desktop/mobile dashboard
- AI chat client और Gemini server-side endpoint
- Browser-local chat history
- PWA manifest, service worker और app icon
- Supabase email signup/login/logout integration का आधार
- Supabase chats table और per-user Row Level Security SQL
- Image/Video/Business/Agents के UI sections (इनकी असली AI services अभी connected नहीं हैं)

## Launch के लिए आपको बाद में ये अपने अकाउंट में करना होगा
1. GitHub account: https://github.com/
2. Cloudflare account: https://dash.cloudflare.com/
3. Supabase project: https://supabase.com/
4. Gemini API key: https://aistudio.google.com/app/apikey

किसी को password, service-role key या API secret न भेजें।

## Supabase setup
1. Supabase में नया project बनाएं।
2. Project Settings → API से Project URL और anon/publishable key लें।
3. `app.js` में `SUPABASE_URL` और `SUPABASE_ANON_KEY` भरें।
4. SQL Editor में `supabase/schema.sql` चलाएं।
5. Auth → Providers में Email enable करें।
6. Browser में कभी `service_role` key न रखें। RLS policies चालू रहनी चाहिए।

## Gemini setup
1. AI Studio में API key बनाएं।
2. Cloudflare Pages → Settings → Functions → Variables and Secrets में `GEMINI_API_KEY` नाम से secret जोड़ें।
3. Local testing के लिए `.dev.vars` बनाएं (इसे GitHub पर upload न करें):
   `GEMINI_API_KEY=your_secret_key`

## Local run
Node.js LTS install करें, terminal में project folder खोलें और:
`npx wrangler pages dev .`
फिर Wrangler द्वारा दिखाया गया localhost URL खोलें।

## Free-first web deployment
1. GitHub पर private repository बनाकर project files upload करें। `.dev.vars` या secrets upload न करें।
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
3. Repository चुनें। Static project के लिए build command खाली रखें और output directory project root रखें (dashboard के current prompts follow करें)।
4. `GEMINI_API_KEY` को server secret के रूप में जोड़ें।
5. Deploy करें; Cloudflare `*.pages.dev` URL देगा।

## Android
Deployed HTTPS URL Android Chrome में खोलें → menu → Install app / Add to Home screen. यह installable PWA है, native APK या Play Store listing नहीं। Native Android/Play Store के लिए अलग Flutter/Android build, signing, testing और developer account चाहिए।

## अभी बाकी — launch से पहले अनिवार्य
- Image generation API integration
- Video generation provider, job queue/status handling
- Real AI agent workflows with user permission/confirmation
- Admin dashboard with server-verified admin roles
- Subscription/payment integration
- Rate limits, abuse protection, cost alerts
- Privacy policy, Terms, contact/support, account/data deletion
- Production domain, auth redirect URLs, backups, monitoring
- Full security, accessibility and cross-device QA

Free tiers और AI API quotas बदल सकती हैं। बड़े पैमाने पर उपयोग को मुफ्त न मानें। Public launch से पहले provider pricing/limits जांचें और usage controls लगाएं।


## V1.2 — Login और Cloud Chat Sync

इस build में:
- Supabase email/password signup और login.
- Login के बाद cloud से पिछली chats लोड होती हैं.
- AI जवाब आने के बाद chat Supabase में upsert होती है.
- Guest mode में chat browser localStorage में रहती है.
- Row Level Security (RLS) हर यूज़र को केवल उसकी अपनी chats पढ़ने/बदलने देती है.
- SQL policy और trigger script को दोबारा चलाने पर भी policy/trigger duplicate नहीं होंगे.

### Supabase setup
1. Supabase में नया project बनाएँ.
2. SQL Editor में `supabase/schema.sql` चलाएँ.
3. Project Settings → API से Project URL और anon/public key लें.
4. `app.js` के सबसे ऊपर `SUPABASE_URL` और `SUPABASE_ANON_KEY` भरें.
5. Authentication → URL Configuration में अपनी deployed website का URL जोड़ें.
6. Authentication → Providers में Email enabled रखें. यदि email confirmation चालू है, तो signup के बाद inbox में आए link से पुष्टि करें.
7. ऐप deploy करने के बाद दो अलग-अलग डिवाइस/ब्राउजर में login करके cloud chat sync जाँचें.

**सुरक्षा:** `service_role` key कभी `app.js` या browser code में न डालें. केवल anon/public key client में रखें. Gemini key को Cloudflare Pages → Settings → Environment variables में secret `GEMINI_API_KEY` के रूप में रखें. Password/API keys चैट में साझा न करें.

### V1.2 की सीमाएँ
- Cloud sync केवल Supabase credentials डालने और SQL चलाने के बाद सक्रिय होगा.
- Chat save होती है जब assistant का उत्तर आता है; streaming और conflict resolution अभी शामिल नहीं हैं.
- Image, video, business automation और agent tabs अभी UI placeholders हैं.
- यह Android पर install होने वाली PWA है, native APK नहीं.
- Free tiers पर limits लागू होती हैं; अधिक उपयोग पर लागत आ सकती है.


## V1.3 — Hybrid Image + Video Studio

### नए मॉड्यूल
- **Image Studio:** text-to-image और uploaded reference photo से image editing.
- **Hybrid image quality:** Standard (`gemini-3.1-flash-lite-image`) और Premium (`gemini-nano-banana-3`) model विकल्प.
- **Video Studio:** text-to-video और image-to-video via `gemini-omni-1.2-flash`.
- **Video format:** 9:16 / 16:9, 5/8/10/15 सेकंड; provider limits लागू.
- API keys केवल Cloudflare Pages Functions में server secret के रूप में रहती हैं.
- Image/Video endpoints Supabase access token verify करते हैं; generation के लिए login जरूरी है.
- Video output बड़े होने पर provider Files API URI delivery, status polling और server-side download proxy का उपयोग.

### V1.3 setup
1. V1.2 की तरह `GEMINI_API_KEY` को Cloudflare Pages में secret के रूप में सेट करें.
2. Google AI Studio / Gemini API में अपने project के लिए image और video generation access उपलब्ध है या नहीं जाँचें.
4. इस V1.3 folder को GitHub repository में upload करें और Cloudflare Pages deploy करें.
5. Cloudflare Pages में Functions सक्षम रहने दें; `functions/api/image.js` और `functions/api/video.js` स्वतः `/api/image` और `/api/video` routes बनाते हैं.
6. Deploy के बाद Supabase Account tab में login करें; फिर पहले एक छोटी image test करें, फिर 5 सेकंड की video test करें.

### जरूरी खर्च / Hybrid समझें
- Hybrid यहाँ Standard + Premium quality विकल्प है; इसका अर्थ unlimited free generation नहीं है.
- Provider model availability, API quota, billing, regional access और price आपके Google project पर निर्भर हैं.
- Image generation और खासकर video generation पर शुल्क लग सकता है. पहले कम संख्या में परीक्षण करें और Google Cloud / AI Studio billing तथा quota alerts सेट करें.
- किसी भी user को generation button देने से पहले account-level usage limits, rate limiting और abuse protection जोड़ना production launch के लिए जरूरी है.

### API models और current documentation
- Image generation/editing: Nano Banana 3 तथा Flash Lite Image model.
- Video: Gemini Omni 1.2 Flash. Gemini API के पुराने Veo 3.1 Preview endpoint को इस्तेमाल नहीं किया गया है; वह Gemini API में बंद हो चुका है.
- Official image docs: https://aistudio.google.com/docs/image-generation
- Official video docs: https://aistudio.google.com/docs/omni

### सीमाएँ / अगला hardening काम
- यह V1.3 deploy-ready source है, production-audited service नहीं. API credentials जोड़ने और provider account सक्षम होने के बाद ही generation चलेगी.
- Video requests provider पर generation पूरा होने के बाद file status poll करती हैं; बड़े output/धीमे generation में client polling की 3 मिनट सीमा पार हो सकती है.
- Supabase session verification शामिल है, लेकिन current image/video endpoints में per-user usage quota, billing ledger, persistent media storage, CDN, cancellation और admin moderation अभी शामिल नहीं हैं.
- Supabase auth अभी chat cloud sync से जुड़ा है; media generation endpoints में user JWT verification और server-side quotas अगली security hardening phase में अनिवार्य हैं.
- Uploaded media provider को भेजी जाती है; संवेदनशील/निजी फोटो अपलोड करने से पहले provider privacy terms पढ़ें.
