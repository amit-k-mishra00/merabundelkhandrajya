# GitHub और डोमेन

वेबसाइट GitHub पर कोड रखती है। साइट और `/api` फ़ंक्शन Vercel पर चलते हैं। GitHub Pages इन API routes को नहीं चलाता, इसलिए डोमेन Vercel पर लगाएँ।

## GitHub

सुझाया repo नाम: `bundelkhand-swarajya`

Description (About):

> बुंदेलखंड राज्य निर्माण का जनआंदोलन — जागरूकता वेबसाइट। Static HTML/CSS/JS plus Vercel API routes.

Topics: `bundelkhand`, `hindi`, `campaign`, `vercel`, `civic`

पहली बार, इस फ़ोल्डर में:

```bash
git init
git add .
git status
git commit -m "Publish the Bundelkhand Swarajya site"
```

`git status` में ये नहीं दिखने चाहिए: `.env`, `data/votes.json`, `data/join.json`, `data/missed-calls.json`, `public/assets/jagrookta.mp4`, `_backup_phase1/`, `tmp-screens/`. इनमें फ़ोन नंबर, चाबियाँ, और काम की कॉपी हैं।

GitHub पर खाली public repo बनाएँ, फिर:

```bash
git branch -M main
git remote add origin https://github.com/YOUR_USER/bundelkhand-swarajya.git
git push -u origin main
```

`YOUR_USER` की जगह अपना GitHub username लिखें।

## Vercel

1. [vercel.com/new](https://vercel.com/new) → Import Git Repository → यह repo।
2. Framework Preset: **Other**. Root Directory: repo root. Output stays `public` via `vercel.json`.
3. Environment Variables (Production):

| Name | कब चाहिए |
| --- | --- |
| `SITE_URL` | पब्लिक डोमेन, जैसे `https://bundelkhandswarajya.in` (बिना आखिरी `/`) |
| `OPENAI_API_KEY` | केवल AI गाइड का ऑनलाइन मोड। खाली छोड़ें तो स्रोत-मोड चलता है |
| `OPENAI_MODEL` | वैकल्पिक। डिफ़ॉल्ट `gpt-5-mini` |
| `MISSED_CALL_NUMBER` | वर्चुअल नंबर, `public/settings.js` के नंबर जैसा |
| `MISSED_CALL_WEBHOOK_SECRET` | कॉल प्रोवाइडर का वेबहुक सीक्रेट |

4. Deploy। अस्थायी पता `https://bundelkhand-swarajya.vercel.app` जैसा होगा।

लोकल जाँच: `npm start` फिर http://localhost:8080 , http://localhost:8080/robots.txt , http://localhost:8080/sitemap.xml ।

## डोमेन

नाम खरीदने से पहले रजिस्ट्रार पर खाली है या नहीं देख लें। अभियान के लिए छोटे `.in` नाम ठीक रहते हैं, उदाहरण:

- `bundelkhandswarajya.in`
- `bundelkhandrajya.in`
- `apnabundelkhand.in`

Vercel → Project → Settings → Domains → डोमेन जोड़ें। Apex (`bundelkhandswarajya.in`) और `www` दोनों जोड़ें। Vercel बताएगा कि `www` को apex पर भेजना है या उलटा। एक को मुख्य रखें।

DNS (रजिस्ट्रार पर, Vercel के नाम न बदलें जब तक डैशबोर्ड और कुछ न कहे):

| Host | Type | Value |
| --- | --- | --- |
| `@` | A | `76.76.21.21` |
| `www` | CNAME | `cname.vercel-dns.com` |

सेव के बाद Vercel पर Valid होने दें। HTTPS अपने आप लग जाता है। उसके बाद Vercel में `SITE_URL=https://आपका-डोमेन` सेट करके Redeploy करें, ताकि sitemap उसी पते पर बने।

शेयर लिंक अपने आप उसी डोमेन का उपयोग करते हैं जिस पर पेज खुला है। स्थायी पता चाहिए तो `public/settings.js` में `siteUrl` भरें, उदाहरण `https://bundelkhandswarajya.in`।

सोशल पेज तैयार हों तो उसी फ़ाइल के `social.*.url` में असली लिंक दें। खाली url बटन नहीं दिखाता।

## क्या ऑप्टिमाइज़ हुआ

- होम अब 12 MB वाली `jagrookta.mp4` नहीं माँगता। चलती फ़िल्म `jagrookta-opt.mp4` है। बड़ी फ़ाइल GitHub पर नहीं जाती।
- कवर वीडियो पूरा फ़ाइल पहले से डाउनलोड नहीं करता (`preload=metadata`)। नीचे वाले दो प्लेयर क्लिक तक प्रतीक्षा करते हैं (`preload=none`)।
- स्टैटिक फ़ाइलों पर कैश हेडर, और HTML पर ताज़ा कॉपी।
- सुरक्षा हेडर: `nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`।
- `head-seo.js` canonical और Open Graph पते को लाइव डोमेन से भरता है।
- `/robots.txt` और `/sitemap.xml` होस्ट से बनते हैं।
- होम स्क्रीन के लिए `manifest.webmanifest`।
