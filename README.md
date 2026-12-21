# Bundelkhand Swarajya

GitHub पर कोड और अपने डोमेन पर प्रकाशन के चरण [DEPLOY.md](DEPLOY.md) में हैं। संक्षेप: repo `bundelkhand-swarajya`, होस्ट Vercel (Framework: Other), डोमेन Vercel Domains पर। GitHub Pages `/api` रूट नहीं चलाता।

## Vercel पर चलाएँ

इस फ़ोल्डर को Vercel में प्रोजेक्ट की root directory रखें। Framework Preset में Other चुनें। वेबसाइट सादे HTML, CSS और JavaScript का उपयोग करती है। प्रोजेक्ट में public/ में वेबसाइट और api/ में AI का सर्वर फ़ंक्शन है।

वेबसाइट के स्रोत वाला मोड बिना API key चलता है। विकिपीडिया मोड के लिए इंटरनेट चाहिए। सामान्य AI प्रश्नों और वेब खोज के लिए Vercel की Environment Variables में अपनी OPENAI_API_KEY सेट करके redeploy करें। मॉडल बदलना हो तो OPENAI_MODEL में Responses API और web_search को सपोर्ट करने वाला मॉडल दें। डिफ़ॉल्ट gpt-5-mini है। मॉडल और वेब खोज का उपयोग आपके API खाते में बिल होगा।

सहायक पहली बार खुलने पर सर्वर से उपलब्ध मोड जाँचता है। API key केवल सर्वर पढ़ता है। सवाल उसी बाहरी सेवा को भेजे जाते हैं जिसे आगंतुक चुनता है। बातचीत बन्द करने पर चैट मिटती है। पत्र व्यक्तिगत डिवाइस पर रहता है।

इतिहास और ज़िले public/knowledge.js में, सहायक public/guide.js और api/guide.js में, और मुख्य पेज public/index.html में बदलें। स्थानीय पूर्वावलोकन के लिए public/ में python -m http.server 8000 चलाएँ और localhost:8000 खोलें। पूरा API परीक्षण npm test से चलता है और बाहरी नेटवर्क के लिए mock का उपयोग करता है।

विज्ञापन चलाने से पहले अपने Vercel और API खाते की क्षमता, खर्च सीमा और दर सीमाएँ जाँचें। API की स्थानीय दर-सीमा हर फ़ंक्शन इंस्टेंस पर अलग लागू होती है। 20,000 समवर्ती विज़िटर का परीक्षण लंबित है।

सभी आगंतुकों के लिए बैकग्राउंड गीत लगाने के लिए MP3 को public/assets/jangeet.mp3 में रखें और public/settings.js में song को 'assets/jangeet.mp3' करें। जनगीत अनुभाग में प्ले दबाने के बाद गीत पेज पर चलते समय लूप में बजता है। अपनी रिकॉर्डिंग फ़ाइल चुनकर निजी तौर पर भी सुन सकते हैं।

दो वैकल्पिक विज्ञापन स्थानों के लिए public/settings.js में middle और bottom में image, link और label दें। ख़ाली स्थान अपने आप छिपे रहते हैं।

## मिस्ड कॉल समर्थन

1. `public/settings.js` में `missedCallNumber` को अभियान का वर्चुअल / Exotel / Knowlarity नंबर करें (10 अंक)।
2. वेब पुष्टि: उपयोगकर्ता मिस्ड कॉल के बाद अपना नंबर फॉर्म में लिखता है → `POST /api/missed-call` → `data/missed-calls.json` (फ़ोन सूची सार्वजनिक नहीं)।
3. ऑटो कॉलर-ID: वर्चुअल नंबर खरीदकर प्रोवाइडर वेबहुक `POST /api/missed-call` पर लगाएँ। Env:
   - `MISSED_CALL_NUMBER` — डायल नंबर (वैकल्पिक, UI settings.js से भी)
   - `MISSED_CALL_WEBHOOK_SECRET` — हेडर `x-missed-call-secret` या `?secret=`
   - `MISSED_CALL_FILE` — JSON पथ ओवरराइड (वैकल्पिक)
4. स्थानीय: `npm start` → http://localhost:8080/#voice
