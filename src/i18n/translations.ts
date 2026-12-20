import type {
  ActionTier,
  BilingualText,
  FrostRiskCategory,
  LanguageCode,
  MatchStatus,
  RiskCategory,
} from '../types/khetkavach';

export const UI_COPY = {
  brand: {
    name: { en: 'KhetKavach', hi: 'खेतकवच (KhetKavach)' },
    tagline: { en: 'Farm Safe. Farmer Prepared.', hi: 'खेत सुरक्षित, किसान तैयार।' },
    pillMeta: {
      en: 'Winter Protection & Resource Intelligence',
      hi: 'शीत सुरक्षा एवं संसाधन बुद्धिमत्ता',
    },
  },
  nav: {
    home: { en: 'Home', hi: 'होम' },
    about: { en: 'Our Approach', hi: 'हमारा दृष्टिकोण' },
    howItWorks: { en: 'How It Works', hi: 'यह कैसे काम करता है' },
    liveDemo: { en: 'Live Demo', hi: 'लाइव डेमो' },
    openPlatform: { en: 'Open Platform', hi: 'प्लेटफ़ॉर्म खोलें' },
  },
  hero: {
    eyebrow: {
      en: 'KhetKavach · Farm Safe. Farmer Prepared.',
      hi: 'खेतकवच (KhetKavach) · खेत सुरक्षित, किसान तैयार।',
    },
    typewriterHeadlines: {
      en: [
        'Protect Every Farm Through Winter.',
        'Prepare Smarter. Protect Better.',
        'Stronger Farms. Stronger Villages.',
      ],
      hi: [
        'सर्दियों में हर खेत को मिले सही सुरक्षा।',
        'बेहतर तैयारी। अधिक सुरक्षित फसल और पशुधन।',
        'मजबूत खेत। आत्मनिर्भर और सहयोगी गाँव।',
      ],
    },
    subtitle: {
      en: 'KhetKavach helps Indian farmers prioritize crops, protect livestock shelters, manage scarce straw and tarpaulins, and coordinate surplus sharing across nearby villages before cold nights strike.',
      hi: 'खेतकवच किसानों को मौसम के जोखिम, सीमित पुआल व तिरपाल जैसे संसाधनों और गाँव के सहयोग के आधार पर सही सुरक्षा प्राथमिकताएं तय करने में मदद करता है।',
    },
    primaryCta: { en: 'Open Platform', hi: 'प्लेटफ़ॉर्म खोलें' },
    secondaryCta: { en: 'Explore Live Demo', hi: 'लाइव डेमो देखें' },
    trustLine: {
      en: 'Built for crops, livestock shelters, live weather risk assessment, and village resource coordination.',
      hi: 'फसलों, पशु आश्रयों, लाइव मौसम जोखिम विश्लेषण और गाँव संसाधन समन्वय के लिए निर्मित।',
    },
    riskSignalLabel: { en: 'Tonight Frost Signal', hi: 'आज रात पाला संकेत' },
    riskSignalSub: {
      en: 'Pre-dusk priority: Nursery beds & calf shelter bedding',
      hi: 'सूर्यास्त से पहले: नर्सरी क्यारी और बछड़े का सूखा बिछावन',
    },
    readinessLabel: { en: 'Resource Readiness', hi: 'संसाधन तैयारी' },
    sampleTag: { en: 'Sample Preview', hi: 'उदाहरण झलक' },
  },
  problem: {
    eyebrow: { en: 'The Winter Challenge', hi: 'जमीनी हकीकत' },
    title: {
      en: 'Critical Winter Decisions Cannot Wait Until Midnight.',
      hi: 'सर्दियों में सही और समय पर फैसला लेना आसान नहीं।',
    },
    subtitle: {
      en: 'When temperature drops abruptly, smallholders face simultaneous pressure across flowering fields, tender nurseries, and young livestock.',
      hi: 'तापमान अचानक गिरने पर छोटे किसानों के सामने फूल वाली फसलों, कोमल नर्सरी और छोटे बछड़ों को एक साथ बचाने की चुनौती होती है।',
    },
    cards: [
      {
        num: '01',
        title: { en: 'Sudden Frost, Fog & Cold Waves', hi: 'अचानक पाला, कोहरा व शीतलहर' },
        subtitle: { en: 'Night Temperature Drops', hi: 'रात के तापमान में तेज गिरावट' },
        desc: {
          en: 'Clear calm frost nights, dense daytime fog, and chilling north winds threaten flowering mustard, vegetable seedlings, and young calves overnight.',
          hi: 'साफ रातों में अचानक पाला पड़ने, लगातार घने कोहरे या शीतलहर से फूल वाली सरसों, सब्जी नर्सरी और छोटे बछड़े तेजी से जोखिम में आ जाते हैं।',
        },
        revealLabel: { en: 'Critical Vulnerability Window', hi: 'सबसे संवेदनशील समय' },
        revealValue: { en: '02:00 AM – 06:00 AM before sunrise', hi: 'रात 2:00 से सुबह 6:00 बजे तक' },
      },
      {
        num: '02',
        title: { en: 'Limited Straw, Covers & Labour', hi: 'सीमित पुआल, तिरपाल व श्रम' },
        subtitle: { en: 'Resource Allocation Trade-Offs', hi: 'सीमित संसाधनों का बंटवारा' },
        desc: {
          en: 'Most households cannot cover every plot and shed at once. Without clear priority ranking, critical straw or labour gets spent on lower-risk tasks.',
          hi: 'छोटे किसानों के पास पूरे खेत और पशुशाला को एक साथ ढकने के लिए पर्याप्त पुआल, तिरपाल या श्रम नहीं होता। सही प्राथमिकता न होने से जरूरी सुरक्षा छूट जाती है।',
        },
        revealLabel: { en: 'Priority Principle', hi: 'प्राथमिकता सिद्धांत' },
        revealValue: { en: 'Livestock survival & nursery beds first', hi: 'पशु सुरक्षा व कोमल नर्सरी सबसे पहले' },
      },
      {
        num: '03',
        title: { en: 'Hidden Village Surplus Nearby', hi: 'आसपास उपलब्ध मदद की कमी' },
        subtitle: { en: 'Uncoordinated Local Supply', hi: 'गाँव में आपसी तालमेल का अभाव' },
        desc: {
          en: 'Unused straw stacks, extra jute sheets, or spare evening hands often exist within 2 km, yet farmers lack visibility to coordinate timely sharing.',
          hi: 'पास के ही गाँव या टोले में किसी किसान के पास अतिरिक्त पुआल या तिरपाल होने के बावजूद समय पर सही जानकारी और तालमेल नहीं मिल पाता।',
        },
        revealLabel: { en: 'Community Cluster Radius', hi: 'सामुदायिक सहयोग दायरा' },
        revealValue: { en: '1.0 – 3.0 km local village radius', hi: '1.0 – 3.0 किमी नजदीकी गाँव स्तर' },
      },
    ],
  },
  howItWorks: {
    eyebrow: { en: 'How KhetKavach Works', hi: 'खेतकवच कैसे काम करता है' },
    title: {
      en: 'Six Connected Steps From Local Weather to Village Action.',
      hi: 'स्थानीय मौसम से गाँव सहयोग तक छह जुड़े हुए कदम।',
    },
    steps: [
      {
        step: '01',
        title: { en: 'Check Local Weather', hi: 'स्थानीय मौसम देखें' },
        desc: {
          en: 'Inspect live Open-Meteo temperatures, overnight drop, cloud cover, humidity, wind, and daylight sunshine for your block.',
          hi: 'अपने जिले का लाइव तापमान, रात की गिरावट, बादल, नमी, हवा और दिन की धूप देखें।',
        },
      },
      {
        step: '02',
        title: { en: 'Enter Farm & Resources', hi: 'खेत व संसाधन दर्ज करें' },
        desc: {
          en: 'Add your crops (with Bigha/Acre area), livestock or poultry, shelter status, and actual straw, tarpaulin, fodder, and labour.',
          hi: 'फसलें (बीघा/एकड़ में), पशु या मुर्गी, आश्रय स्थिति और उपलब्ध पुआल, तिरपाल, चारा व श्रम दर्ज करें।',
        },
      },
      {
        step: '03',
        title: { en: 'Report Current Issues', hi: 'खेत की समस्या बताएं' },
        desc: {
          en: 'Flag visible concerns such as frost fear, fog, leaf yellowing, chilled animals, or fodder shortage before generating your plan.',
          hi: 'पाला आशंका, घना कोहरा, पत्तियाँ पीली पड़ना, पशुओं को ठंड या चारे की कमी जैसे लक्षण चिह्नित करें।',
        },
      },
      {
        step: '04',
        title: { en: 'Get Personalized Plan', hi: 'व्यक्तिगत सुरक्षा योजना पाएं' },
        desc: {
          en: 'Receive immediate, advance, and monitoring steps with visual setup guides, resource shortage alerts, and Hindi voice playback.',
          hi: 'तत्काल और आगामी कदमों की स्पष्ट सूची, दृश्य मार्गदर्शन, संसाधन कमी अलर्ट और हिन्दी ऑडियो सुनें।',
        },
      },
      {
        step: '05',
        title: { en: 'Village Cooperation', hi: 'गाँव सहयोग से मदद' },
        desc: {
          en: 'Request scarce straw, covers, or fodder locally—or safely offer genuine excess stock while keeping your own reserve protected.',
          hi: 'जरूरी सामग्री के लिए गाँव में अनुरोध भेजें या अपनी सुरक्षा सीमा रखकर अतिरिक्त स्टॉक साझा करें।',
        },
      },
      {
        step: '06',
        title: { en: 'Morning Check & Learn', hi: 'सुबह रिपोर्ट करें और सुधारें' },
        desc: {
          en: 'Log what worked overnight and record crop or shelter observations to refine your farm history and next evening priorities.',
          hi: 'रात के बाद फसल, पशु और बिछावन की स्थिति दर्ज करें ताकि अगली शाम की योजना और सटीक बने।',
        },
      },
    ],
  },
  features: {
    eyebrow: { en: 'Two Core Capabilities', hi: 'दो मुख्य क्षमताएं' },
    title: {
      en: 'Preparedness Inside the Farm. Cooperation Across the Village.',
      hi: 'खेत के भीतर सटीक तैयारी। पूरे गाँव में समय पर सहयोग।',
    },
    subtitle: {
      en: 'Hover or tap each capability card to inspect live preparedness signals and coordination workflows.',
      hi: 'तैयारी के संकेतों और सहयोग प्रक्रिया को देखने के लिए प्रत्येक कार्ड पर क्लिक करें या कर्सर ले जाएं।',
    },
    f1: {
      badge: { en: 'Capability 01 · Decision Intelligence', hi: 'क्षमता 01 · निर्णय बुद्धिमत्ता' },
      title: { en: "Today's Winter Preparation", hi: 'आज की शीत तैयारी' },
      desc: {
        en: 'Evaluates overnight weather risk alongside your real straw, tarpaulin, fodder, and labour stocks to output an exact step-by-step protection order.',
        hi: 'मौसम के जोखिम और उपलब्ध संसाधनों को समझकर बताता है कि फसल और पशुओं की सुरक्षा के लिए आज सबसे पहले क्या करना चाहिए।',
      },
      highlights: [
        { en: 'Crop & livestock priority order', hi: 'फसल व पशु सुरक्षा प्राथमिकता क्रम' },
        { en: 'Resource scarcity simulator', hi: 'संसाधन कमी सिम्युलेटर' },
        { en: 'Verified shortage & safety alerts', hi: 'सत्यापित कमी और सुरक्षा चेतावनी' },
        { en: 'Hindi & English voice briefing', hi: 'हिन्दी व अंग्रेज़ी वॉइस ब्रीफिंग' },
      ],
      metrics: {
        riskLabel: { en: 'Current Risk Level', hi: 'वर्तमान शीत जोखिम' },
        riskValue: { en: 'Frost Risk (2.8°C night min)', hi: 'पाला जोखिम (रात न्यूनतम 2.8°C)' },
        shortageLabel: { en: 'Primary Shortage', hi: 'प्रमुख संसाधन कमी' },
        shortageValue: { en: '3 Tarpaulin Sheets', hi: '3 तिरपाल चादरें' },
        priorityLabel: { en: 'Top Priority', hi: 'शीर्ष प्राथमिकता' },
        priorityValue: { en: 'Calf shelter bedding & windbreak', hi: 'बछड़ा आश्रय बिछावन व पर्दा' },
        nextActionLabel: { en: 'Next Action', hi: 'अगला आवश्यक कदम' },
        nextActionValue: { en: 'Set covers before 5:30 PM dusk', hi: 'शाम 5:30 से पहले कवर लगाएं' },
        coveragePct: 68,
      },
      cta: { en: "Open Today's Winter Prep", hi: 'आज की शीत तैयारी खोलें' },
    },
    f2: {
      badge: { en: 'Capability 02 · Community Sharing', hi: 'क्षमता 02 · सामुदायिक सहयोग' },
      title: { en: 'Village Cooperation', hi: 'गाँव सहयोग' },
      desc: {
        en: 'Matches genuine farm shortages with nearby farmers offering safe surplus straw, covers, fodder, or evening labour exchange—with approval tracking.',
        hi: 'गाँव के किसानों की वास्तविक जरूरत और सुरक्षित अतिरिक्त संसाधनों का मिलान करके जरूरतमंद किसानों तक समय पर मदद पहुँचाता है।',
      },
      highlights: [
        { en: 'Nearby surplus resource pool', hi: 'आसपास उपलब्ध अतिरिक्त संसाधन' },
        { en: 'Shortage-to-surplus matching', hi: 'कमी और अधिशेष का सटीक मिलान' },
        { en: 'Claim request & approval flow', hi: 'अनुरोध व स्वीकृति कार्यप्रणाली' },
        { en: 'Transfer & handover ledger', hi: 'हस्तांतरण व सहयोग इतिहास' },
      ],
      metrics: {
        nearbyLabel: { en: 'Nearby Surplus Pool', hi: 'नजदीकी उपलब्ध संसाधन' },
        nearbyValue: { en: '5 sheets · 140 kg straw · 2 days', hi: '5 तिरपाल · 140 किग्रा पुआल · 2 दिन' },
        shortageFarmsLabel: { en: 'Farms With Shortages', hi: 'कमी वाले नजदीकी खेत' },
        shortageFarmsValue: { en: '3 priority households (< 2.5 km)', hi: '3 प्राथमिकता परिवार (< 2.5 किमी)' },
        matchLabel: { en: 'Suggested Match', hi: 'सुझाया गया मिलान' },
        matchValue: { en: 'Fatehpur Purab → 1.4 km away', hi: 'फतेहपुर पूरब → 1.4 किमी दूर' },
        transferLabel: { en: 'Transfer Status', hi: 'हस्तांतरण स्थिति' },
        transferValue: { en: 'Claim Ready / Approval Tracked', hi: 'अनुरोध व स्वीकृति सक्रिय' },
        coveragePct: 82,
      },
      cta: { en: 'Open Village Cooperation', hi: 'गाँव सहयोग खोलें' },
    },
    learnMore: { en: 'Inspect Live Signal', hi: 'विस्तार देखें' },
    showLess: { en: 'Hide Details', hi: 'कम दिखाएं' },
  },
  demoPreview: {
    eyebrow: {
      en: 'Interactive Preview · Sample Demonstration Data',
      hi: 'इंटरैक्टिव झलक · उदाहरण डेटा',
    },
    title: {
      en: 'See How Farm Priorities & Village Sharing Work Together.',
      hi: 'देखें कि खेत प्राथमिकताएं और गाँव सहयोग एक साथ कैसे काम करते हैं।',
    },
    openFullCta: { en: 'Open Full Live Demo', hi: 'पूरा लाइव डेमो खोलें' },
    sampleBanner: { en: 'DEMO DATA', hi: 'उदाहरण डेटा' },
    clusterMeta: {
      en: 'Barabanki Cluster (Demo Data) · Frost Risk Advisory',
      hi: 'बाराबंकी क्लस्टर (उदाहरण डेटा) · पाला जोखिम सलाह',
    },
    tabPlan: { en: "Today's Winter Prep", hi: 'आज की शीत तैयारी' },
    tabVillage: { en: 'Village Cooperation', hi: 'गाँव सहयोग' },
  },
  impact: {
    eyebrow: { en: 'Impact & Mission', hi: 'प्रभाव और उद्देश्य' },
    title: {
      en: 'Clearer Signals. Earlier Preparation. Resilient Villages.',
      hi: 'बेहतर जानकारी, बेहतर तैयारी, मजबूत गाँव।',
    },
    body: {
      en: 'Winter preparedness improves when farmers do not have to guess under pressure. KhetKavach pairs transparent, resource-aware protection rules with structured village cooperation—helping households act before sundown with what they already possess.',
      hi: 'जब किसानों को दबाव में अंदाजा नहीं लगाना पड़ता, तो शीतकालीन तैयारी कहीं अधिक प्रभावी होती है। खेतकवच पारदर्शी कृषि नियमों को गाँव स्तर के सहयोग से जोड़ता है।',
    },
    bullets: [
      {
        en: 'Prioritizes livestock survival and vulnerable crop stages together',
        hi: 'पशुधन जीवन रक्षा और संवेदनशील फसल अवस्थाओं को एक साथ प्राथमिकता देता है',
      },
      {
        en: 'Never invents financial savings, guaranteed yields, or unverified advisories',
        hi: 'गलत आर्थिक दावे, मनगढ़ंत बचत या असत्यापित रासायनिक सलाह से पूरी तरह दूर रहता है',
      },
      {
        en: 'Coordinates timely sharing of surplus straw, tarpaulins, fodder, and labour',
        hi: 'अतिरिक्त पुआल, तिरपाल, चारा और श्रम के समय पर सामुदायिक उपयोग को बढ़ावा देता है',
      },
    ],
  },
  about: {
    eyebrow: { en: 'About KhetKavach', hi: 'खेतकवच के बारे में' },
    title: {
      en: 'Built for Practical Winter Decisions, Not Generic Advice.',
      hi: 'सामान्य सलाह नहीं, व्यावहारिक शीतकालीन निर्णयों के लिए निर्मित।',
    },
    p1: {
      en: 'Small and marginal farmers face interconnected winter challenges: radiation frost threatens flowering mustard and tender vegetable nurseries while cold drafts endanger young calves and dairy animals—all competing for the same limited straw, tarpaulins, fodder, and evening labour.',
      hi: 'छोटे और सीमांत किसानों के सामने सर्दियों में दोहरी चुनौती होती है: पाला जहां फूल वाली फसलों व नर्सरी को नुकसान पहुंचाता है, वहीं ठंडी हवा छोटे बछड़ों और दुधारू पशुओं के लिए खतरा बनती है।',
    },
    p2: {
      en: 'KhetKavach makes winter preparedness explainable, bilingual in English and Hindi, weather-aware via live Open-Meteo forecasts, and rooted in village mutual aid.',
      hi: 'खेतकवच शीतकालीन तैयारी को स्पष्ट, अंग्रेज़ी व हिन्दी में सुलभ, लाइव मौसम पूर्वानुमान से युक्त और गाँव के आपसी सहयोग पर आधारित बनाता है।',
    },
  },
  faq: {
    title: { en: 'Frequently Asked Questions', hi: 'अक्सर पूछे जाने वाले प्रश्न' },
    items: [
      {
        q: { en: 'How does KhetKavach prioritize farm protection?', hi: 'खेतकवच सुरक्षा प्राथमिकताएं कैसे तय करता है?' },
        a: {
          en: 'Priorities follow deterministic agricultural and livestock welfare rules. Vulnerable livestock (young calves, weak animals, lactating dairy cattle) and frost-sensitive crop stages (seedlings, vegetable nurseries, flowering mustard) are ranked first and allocated strictly against your available straw, tarpaulins, fodder, and labour.',
          hi: 'प्राथमिकताएं निर्धारित कृषि और पशुपालन नियमों पर चलती हैं। संवेदनशील पशु (बछड़े, कमजोर और दुधारू पशु) तथा पाला-संवेदनशील फसल अवस्थाएं (नर्सरी, फूल अवस्था की सरसों) सबसे पहले रखी जाती हैं।',
        },
      },
      {
        q: { en: 'Where does live weather and frost data come from?', hi: 'लाइव मौसम और पाले का डेटा कहाँ से आता है?' },
        a: {
          en: 'Live hourly temperatures, minimum night temperatures, and multi-day trends are fetched transparently from Open-Meteo for your chosen district or coordinates. Threshold-based frost risk levels are clearly separated from verified official warnings issued by NDMA Sachet.',
          hi: 'लाइव प्रति-घंटा तापमान, रात का न्यूनतम तापमान और आगामी दिनों का पूर्वानुमान Open-Meteo से लिया जाता है। तापमान आधारित पाला जोखिम को NDMA Sachet की आधिकारिक चेतावनियों से अलग और स्पष्ट दिखाया जाता है।',
        },
      },
      {
        q: { en: 'How does Village Cooperation match resources?', hi: 'गाँव सहयोग में संसाधनों का मिलान कैसे होता है?' },
        a: {
          en: 'Farmers with safe excess straw, tarpaulin sheets, fodder, or mutual labour can offer surplus, while farmers facing shortages can view nearby matches, request help, and track approvals and handovers.',
          hi: 'जिन किसानों के पास अतिरिक्त सुरक्षित पुआल, तिरपाल, चारा या श्रम होता है वे उसे साझा कर सकते हैं, और कमी वाले किसान नजदीकी मिलान देखकर अनुरोध व हस्तांतरण ट्रैक कर सकते हैं।',
        },
      },
      {
        q: { en: 'Is full Hindi and English support available everywhere?', hi: 'क्या पूरा प्लेटफॉर्म हिन्दी और अंग्रेज़ी दोनों में काम करता है?' },
        a: {
          en: 'Yes. Switching between EN and हिन्दी updates every page, dashboard panel, weather insight, form label, and spoken audio alert seamlessly without resetting your entered data.',
          hi: 'हाँ। EN और हिन्दी के बीच बदलने पर पूरी वेबसाइट, डैशबोर्ड, मौसम जानकारी, फ़ॉर्म और वॉइस अलर्ट बिना किसी दर्ज डेटा को रीसेट किए तुरंत बदल जाते हैं।',
        },
      },
      {
        q: { en: 'Are the demo numbers real farmer records?', hi: 'क्या डेमो में दिखाए गए आंकड़े वास्तविक किसानों के हैं?' },
        a: {
          en: 'No. Live Demo profiles and sample village listings are clearly marked demo records. Your personal dashboard workspace starts empty so every plan reflects your real farm.',
          hi: 'नहीं। लाइव डेमो में दिखाया गया डेटा केवल उदाहरण डेटा है। आपका मुख्य डैशबोर्ड खाली शुरू होता है ताकि आप अपने वास्तविक खेत की जानकारी दर्ज कर सकें।',
        },
      },
    ],
  },
  footer: {
    mission: {
      en: 'Winter-survival intelligence platform helping Indian farmers protect crops and livestock with limited resources and coordinate community sharing.',
      hi: 'भारतीय किसानों को सीमित संसाधनों के साथ फसल व पशुधन बचाने और सामुदायिक सहयोग में मदद करने वाला शीत-सुरक्षा मंच।',
    },
    navHeading: { en: 'Navigation', hi: 'नेविगेशन' },
    contactHeading: { en: 'Contact & KVK Pilot Inquiries', hi: 'संपर्क और KVK सहयोग' },
    regionBadge: { en: 'India Rural Preparedness Initiative', hi: 'भारतीय ग्रामीण शीत तैयारी पहल' },
    collabBadge: { en: 'Feedback & KVK Collaboration', hi: 'प्रतिक्रिया एवं KVK सहयोग' },
    emailPh: { en: 'Your email', hi: 'आपका ईमेल' },
    notePh: { en: 'District / message', hi: 'जिला / संदेश' },
    sendBtn: { en: 'Send Inquiry', hi: 'संदेश भेजें' },
    sentMsg: {
      en: 'Thank you. Your inquiry has been noted in this session.',
      hi: 'धन्यवाद। आपका संदेश इस सत्र में दर्ज कर लिया गया है।',
    },
    disclaimer: {
      en: 'Decision-support & preparedness platform. Always consult local KVK & veterinary experts for field emergencies.',
      hi: 'तैयारी और निर्णय-सहायता मंच। गंभीर क्षेत्रीय आपात स्थिति में हमेशा स्थानीय KVK व पशु चिकित्सक से सलाह लें।',
    },
  },
  sidebar: {
    overview: { en: 'Overview', hi: 'सारांश' },
    sheetTaiyari: { en: "Today's Winter Prep", hi: 'आज की शीत तैयारी' },
    gaonSahyog: { en: 'Village Cooperation', hi: 'गाँव सहयोग' },
    profile: { en: 'Farm & Resources', hi: 'खेत व संसाधन' },
    history: { en: 'Activity History', hi: 'गतिविधि इतिहास' },
    backToHome: { en: 'Public Website', hi: 'मुख्य वेबसाइट' },
    liveDemo: { en: 'Live Demo', hi: 'लाइव डेमो' },
  },
  overview: {
    welcome: {
      en: 'Winter Readiness Overview',
      hi: 'खेत सुरक्षा एवं तैयारी अवलोकन',
    },
    subtitle: {
      en: 'Track live night weather, farm crops, livestock shelter readiness, resource gaps, and nearby village sharing.',
      hi: 'लाइव रात का मौसम, फसलें, पशु आश्रय तैयारी, संसाधन कमी और गाँव सहयोग एक स्थान पर देखें।',
    },
    buildCta: { en: 'Build Farm Profile', hi: 'खेत प्रोफ़ाइल बनाएं' },
    loadSampleCta: { en: 'Try Demo Mode', hi: 'डेमो मोड देखें' },
    openTaiyariCta: { en: "Open Today's Winter Prep", hi: 'आज की शीत तैयारी खोलें' },
  },
  weather: {
    title: { en: 'Live Winter Weather & Frost Intelligence', hi: 'लाइव शीत मौसम एवं पाला विश्लेषण' },
    sourceNote: {
      en: 'Source: Open-Meteo Forecast (No fabricated figures)',
      hi: 'स्रोत: Open-Meteo लाइव पूर्वानुमान (बिना अनुमानित आंकड़े)',
    },
    locationPlaceholder: {
      en: 'Search Indian district or town (e.g. Karnal, Ludhiana, Jaipur)',
      hi: 'अपना जिला या कस्बा खोजें (जैसे करनाल, लुधियाना, बाराबंकी)',
    },
    searchBtn: { en: 'Search', hi: 'खोजें' },
    useLocationBtn: { en: 'Use My Location', hi: 'वर्तमान स्थान उपयोग करें' },
    refreshBtn: { en: 'Refresh', hi: 'रीफ़्रेश' },
    currentTemp: { en: 'Current Temp', hi: 'वर्तमान तापमान' },
    tonightMin: { en: 'Tonight Min Temp', hi: 'आज रात न्यूनतम' },
    coldestHour: { en: 'Coldest Hour', hi: 'सबसे ठंडा समय' },
    frostStatus: { en: 'Frost Risk Signal', hi: 'पाला जोखिम स्थिति' },
    isIncreasing: { en: 'Trend Next 48h', hi: 'अगले 48 घंटे का रुझान' },
    increasingYes: { en: 'Cooling / Risk Rising', hi: 'ठंड और जोखिम बढ़ रहा है' },
    increasingNo: { en: 'Stable or Warming', hi: 'स्थिर या हल्का सुधार' },
    hourlyTitle: { en: 'Next 24-Hour Temperature Curve (°C)', hi: 'अगले 24 घंटों का तापमान (°C)' },
    multiDayTitle: { en: 'Upcoming Nights Minimum Temp', hi: 'आगामी रातों का न्यूनतम तापमान' },
    applyConditionBtn: {
      en: 'Apply Derived Risk to Farm Planner',
      hi: 'मौसम जोखिम को योजना में लागू करें',
    },
    loading: { en: 'Fetching live Open-Meteo forecast...', hi: 'लाइव मौसम डेटा लोड हो रहा है...' },
    staleWarning: {
      en: 'Cached forecast is older than 45 minutes — refresh when online.',
      hi: 'यह कैश डेटा 45 मिनट से पुराना है — इंटरनेट होने पर रीफ़्रेश करें।',
    },
  },
  briefing: {
    title: { en: "Tonight's Farm Weather Briefing", hi: 'आज रात की खेत मौसम ब्रीफिंग' },
    subtitle: {
      en: 'Actionable overnight frost check, verified NDMA Sachet status, resource shortages, and Hindi voice delivery.',
      hi: 'आज रात के तापमान, पाला जोखिम, सरकारी चेतावनी स्थिति, संसाधन कमी और हिन्दी वॉइस ब्रीफिंग।',
    },
    listenBtn: { en: 'Play Hindi/English Voice Briefing', hi: 'हिन्दी वॉइस ब्रीफिंग सुनें' },
    stopBtn: { en: 'Stop Voice Briefing', hi: 'वॉइस ब्रीफिंग रोकें' },
    telegramBtn: { en: 'Send to Telegram', hi: 'टेलीग्राम पर भेजें' },
    officialAlertTitle: { en: 'Official NDMA Sachet Alert Status', hi: 'आधिकारिक NDMA Sachet चेतावनी' },
    openSachetPortal: { en: 'Verify on Sachet Official Portal', hi: 'आधिकारिक पोर्टल पर जांचें' },
    distinctionNote: {
      en: 'Transparency: (1) Temperature & frost status come from Open-Meteo thresholds (not a guarantee of physical frost). (2) Farm actions come from KhetKavach deterministic rules. (3) Official disaster alerts come strictly from NDMA Sachet.',
      hi: 'पारदर्शिता: (1) तापमान व पाला संकेत Open-Meteo डेटा पर आधारित हैं। (2) सुरक्षा कदम खेतकवच नियम इंजन से हैं। (3) आधिकारिक आपदा चेतावनी केवल NDMA Sachet स्रोत से दिखाई जाती है।',
    },
  },
};

export function t(text: BilingualText | undefined | null, lang: LanguageCode): string {
  if (!text) return '';
  return lang === 'hi' ? text.hi ?? text.en ?? '' : text.en ?? text.hi ?? '';
}

export function translateRisk(risk: RiskCategory, lang: LanguageCode): string {
  if (lang === 'en') return risk;
  switch (risk) {
    case 'Critical':
      return 'अति गंभीर';
    case 'High':
      return 'उच्च जोखिम';
    case 'Moderate':
      return 'मध्यम जोखिम';
    case 'Low':
      return 'कम जोखिम';
  }
}

export const translateRiskLabel = translateRisk;

export function translateFrostCategory(cat: FrostRiskCategory, lang: LanguageCode): string {
  const map: Record<FrostRiskCategory, BilingualText> = {
    Normal: { en: 'Normal Winter', hi: 'सामान्य सर्दी' },
    'Cold Conditions': { en: 'Cold Conditions', hi: 'तेज़ ठंड' },
    'Frost Risk': { en: 'Frost Risk', hi: 'पाला जोखिम' },
    'Severe Cold Risk': { en: 'Severe Cold Risk', hi: 'गंभीर शीत जोखिम' },
  };
  return lang === 'hi' ? map[cat].hi : map[cat].en;
}

export function translateTier(tier: ActionTier, lang: LanguageCode): string {
  if (lang === 'en') return tier;
  switch (tier) {
    case 'Immediate':
      return 'तत्काल कार्रवाई';
    case 'High Priority':
      return 'उच्च प्राथमिकता';
    case 'Preventive':
      return 'नियमित रोकथाम';
  }
}

export function translateMatchStatus(status: MatchStatus, lang: LanguageCode): string {
  const map: Record<MatchStatus, BilingualText> = {
    available: { en: 'Available', hi: 'उपलब्ध' },
    suggested: { en: 'Available Match', hi: 'उपलब्ध मिलान' },
    requested: { en: 'Request Sent', hi: 'अनुरोध भेजा गया' },
    approved: { en: 'Accepted', hi: 'स्वीकृत' },
    declined: { en: 'Cancelled / Declined', hi: 'अस्वीकृत' },
    completed: { en: 'Completed', hi: 'पूर्ण' },
    cancelled: { en: 'Cancelled', hi: 'रद्द' },
    expired: { en: 'Expired', hi: 'समय समाप्त' },
  };
  return lang === 'hi' ? map[status].hi : map[status].en;
}

const CROP_TRANSLATIONS: Record<string, BilingualText> = {
  mustard: { en: 'Mustard', hi: 'सरसों' },
  vegetable_nursery: { en: 'Vegetable Nursery', hi: 'सब्ज़ी की नर्सरी' },
  potato: { en: 'Potato', hi: 'आलू' },
  wheat: { en: 'Wheat', hi: 'गेहूँ' },
  chickpea: { en: 'Chickpea', hi: 'चना' },
  pea: { en: 'Green Pea', hi: 'मटर' },
  tomato: { en: 'Tomato', hi: 'टमाटर' },
  chilli: { en: 'Chilli', hi: 'मिर्च' },
  brinjal: { en: 'Brinjal', hi: 'बैंगन' },
  cauliflower: { en: 'Cauliflower', hi: 'फूलगोभी' },
  other: { en: 'Other Crop', hi: 'अन्य फसल' },
};

export function translateCropName(cropKey: string, fallbackName: string | undefined, lang: LanguageCode): string {
  if (cropKey === 'other' && fallbackName?.trim()) return fallbackName.trim();
  const hit = CROP_TRANSLATIONS[cropKey];
  if (hit) return lang === 'hi' ? hit.hi : hit.en;
  if (fallbackName?.trim()) return fallbackName.trim();
  return lang === 'hi' ? 'फसल' : 'Crop';
}

const ANIMAL_TRANSLATIONS: Record<string, { en: string; enPlural: string; hi: string; hiOblique: string }> = {
  cow: { en: 'Cow', enPlural: 'Cows', hi: 'गाय', hiOblique: 'गायों' },
  buffalo: { en: 'Buffalo', enPlural: 'Buffaloes', hi: 'भैंस', hiOblique: 'भैंसों' },
  calf: { en: 'Calf', enPlural: 'Calves', hi: 'बछड़ा', hiOblique: 'बछड़े' },
  goat: { en: 'Goat', enPlural: 'Goats', hi: 'बकरी', hiOblique: 'बकरियों' },
  sheep: { en: 'Sheep', enPlural: 'Sheep', hi: 'भेड़', hiOblique: 'भेड़ों' },
  poultry: { en: 'Poultry', enPlural: 'Poultry Birds', hi: 'मुर्गी', hiOblique: 'मुर्गियों' },
  other: { en: 'Animal', enPlural: 'Animals', hi: 'पशु', hiOblique: 'पशुओं' },
};

export function translateAnimalName(
  animalKey: string,
  fallbackName: string | undefined,
  count: number,
  lang: LanguageCode,
  useActionPhrase = false
): string {
  if (animalKey === 'other' && fallbackName?.trim()) return fallbackName.trim();
  const hit = ANIMAL_TRANSLATIONS[animalKey];
  if (!hit) {
    return fallbackName?.trim() || (lang === 'hi' ? 'पशु' : 'Livestock');
  }
  if (lang === 'en') {
    return count === 1 ? hit.en : hit.enPlural;
  }
  if (useActionPhrase) {
    return count === 1 ? (animalKey === 'calf' ? hit.hiOblique : hit.hi) : hit.hiOblique;
  }
  return hit.hi;
}

const GROWTH_STAGE_MAP: Record<string, BilingualText> = {
  sowing: { en: 'Sowing', hi: 'बुवाई अवस्था' },
  seedling: { en: 'Seedling / Nursery', hi: 'अंकुरण व पौध अवस्था' },
  early_growth: { en: 'Early Growth', hi: 'प्रारंभिक वृद्धि' },
  vegetative: { en: 'Vegetative Growth', hi: 'वानस्पतिक वृद्धि' },
  flowering: { en: 'Flowering Stage', hi: 'फूल आने की अवस्था' },
  fruiting: { en: 'Fruiting Stage', hi: 'फल व फली अवस्था' },
  pod_grain_filling: { en: 'Pod / Grain Filling', hi: 'दाना व फली भराव' },
  maturity: { en: 'Maturity', hi: 'पकने की अवस्था' },
  harvested: { en: 'Harvested', hi: 'कटाई हो चुकी' },
};

export function translateGrowthStage(stage: string, lang: LanguageCode): string {
  const hit = GROWTH_STAGE_MAP[stage];
  if (hit) return lang === 'hi' ? hit.hi : hit.en;
  return stage.replace(/_/g, ' ');
}

const VULNERABILITY_MAP: Record<string, BilingualText> = {
  young_calf: { en: 'Young / Calf / Kid', hi: 'कम उम्र का बच्चा / बछड़ा' },
  lactating: { en: 'Lactating / Milch', hi: 'दूध देने वाला पशु' },
  pregnant: { en: 'Pregnant', hi: 'गर्भवती' },
  aged_sick: { en: 'Aged or Weak', hi: 'कमज़ोर या वृद्ध' },
  healthy_adult: { en: 'Healthy Adult', hi: 'स्वस्थ वयस्क' },
};

export function translateVulnerability(vuln: string, lang: LanguageCode): string {
  const hit = VULNERABILITY_MAP[vuln];
  if (hit) return lang === 'hi' ? hit.hi : hit.en;
  return vuln.replace(/_/g, ' ');
}

