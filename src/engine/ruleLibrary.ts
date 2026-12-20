import type {
  AgriculturalRule,
  FarmResources,
  FarmResourcesInventoryMeta,
  ShelterCondition,
  ShelterType,
} from '../types/khetkavach';

/**
 * Modular library of deterministic, verified winter preparedness rules.
 * Agricultural safety boundaries:
 * - No fabricated yield loss percentages or monetary savings
 * - No claims of guaranteed crop survival
 * - Never recommend indoor open fires or smoke in enclosed animal shelters
 * - Explicit verifiedCalculationAvailable: false when quantitative ratios are unsupported
 */
export const AGRICULTURAL_RULE_LIBRARY: AgriculturalRule[] = [
  // =========================================================
  // LIVESTOCK RULES (Welfare & young/weak animal safety first)
  // =========================================================
  {
    ruleId: 'KK-LIVE-CALF-COLD-01',
    sourceReference: 'NDDB & ICAR-CIRB Winter Calf Care Extension Guidelines',
    category: 'livestock',
    subjectKeys: ['buffalo', 'cow', 'cattle', 'calf'],
    stagesOrVulnerabilities: ['young_calf', 'aged_sick'],
    conditions: ['frost_risk', 'cold_wave', 'dense_fog', 'normal_winter'],
    regionApplicability: 'North, Central & Eastern India Winter Regions',
    baseRiskScore: 98,
    verifiedCalculationAvailable: true,
    visualGuideId: 'calf_shelter',
    timingCategory: 'before_sunset',
    perUnitNeed: {
      dryStrawKg: 20, // 7-day dry bedding buffer (~3 kg/day refreshed)
      coveringSheets: 1, // windbreak curtain for calf corner
      fodderKg: 35, // 7-day clean roughage buffer
      labourUnits: 0.5,
    },
    recommendation: {
      en: 'Protect young calves and weak animals before sunset in a dry, draft-free shelter corner with thick straw bedding and windward curtains.',
      hi: 'सूर्यास्त से पहले छोटे बछड़ों और कमजोर पशुओं को सूखे, हवा-रोधी कोने में मोटे पुआल के बिछावन और हवा की दिशा में पर्दे के साथ सुरक्षित करें।',
    },
    actionSteps: [
      {
        en: 'Move the calf or weak animal to the driest interior corner before 5:00 PM.',
        hi: 'शाम 5:00 बजे से पहले बछड़े या कमजोर पशु को बाड़े के सबसे सूखे अंदरूनी कोने में लाएं।',
      },
      {
        en: 'Spread 10–15 cm of clean, dry straw bedding; remove damp straw immediately.',
        hi: 'फर्श पर 10–15 सेमी साफ और सूखे पुआल का बिछावन बिछाएं; गीला बिछावन तुरंत हटा दें।',
      },
      {
        en: 'Hang jute gunny sacks or tarpaulin on the windward (north/west) opening while keeping the upper 20 cm open for ventilation.',
        hi: 'हवा वाली (उत्तर/पश्चिम) दिशा में जूट के बोरे या तिरपाल का पर्दा लगाएं, पर ऊपर से 20 सेमी हवा निकासी खुली रखें।',
      },
      {
        en: 'Offer clean, lukewarm drinking water instead of ice-cold standing water.',
        hi: 'बर्फ जैसा ठंडा पानी न देकर साफ और हल्का गुनगुना पीने का पानी दें।',
      },
    ],
    reasonTemplate: {
      en: 'Young calves and weak/aged animals lose body heat rapidly during overnight cold drops and face severe chill stress on damp floors.',
      hi: 'छोटे बछड़े और कमजोर/वृद्ध पशु ठंडी रातों में तेजी से शरीर की गर्मी खोते हैं और गीले फर्श पर गंभीर ठंड के तनाव में आ जाते हैं।',
    },
    safetyNotes: {
      en: 'SAFETY WARNING: Never light indoor open fires, wood, or dung cakes inside closed shelters—smoke causes fatal suffocation.',
      hi: 'सुरक्षा चेतावनी: बंद पशुशाला के अंदर कभी भी लकड़ी, उपले या खुला धुआं न जलाएं—धुएं से दम घुटने का जानलेवा खतरा होता है।',
    },
    fallbackAlternative: {
      en: 'If tarpaulin is unavailable, stitch clean dry jute gunny sacks together for windbreaks and layer dry wheat/rice husk over elevated planks.',
      hi: 'यदि तिरपाल नहीं है, तो साफ सूखे जूट के बोरे सिलकर हवा-रोधी पर्दा बनाएं और सूखे तख्त या भूसे की मोटी परत बिछाएं।',
    },
  },
  {
    ruleId: 'KK-LIVE-BUFFALO-DAIRY-02',
    sourceReference: 'ICAR-NDRI & State Animal Husbandry Winter Dairy Advisory',
    category: 'livestock',
    subjectKeys: ['buffalo', 'cow', 'cattle', 'other'],
    stagesOrVulnerabilities: ['lactating', 'pregnant', 'healthy_adult'],
    conditions: ['frost_risk', 'cold_wave', 'dense_fog', 'normal_winter'],
    regionApplicability: 'Indo-Gangetic Plains & Northern Dairy Belt',
    baseRiskScore: 90,
    verifiedCalculationAvailable: true,
    visualGuideId: 'dairy_shelter',
    timingCategory: 'before_sunset',
    perUnitNeed: {
      dryStrawKg: 35, // 7-day dry floor bedding (~5 kg/day)
      coveringSheets: 0.75,
      fodderKg: 105, // ~15 kg/day roughage equivalent
      labourUnits: 0.35,
    },
    recommendation: {
      en: 'Insulate concrete or damp floors with dry straw bedding, shield windward shed sides after dusk, and maintain clean dry fodder and lukewarm water.',
      hi: 'पक्के या नम फर्श पर सूखे पुआल का बिछावन बिछाएं, शाम के बाद हवा की दिशा में पर्दा लगाएं और साफ चारा व गुनगुना पानी दें।',
    },
    actionSteps: [
      {
        en: 'Clear urine channels and sweep shed floor dry before laying fresh straw bedding.',
        hi: 'ताजा पुआल बिछाने से पहले नाली साफ करें और फर्श को सूखा करें।',
      },
      {
        en: 'Drop windward curtains at dusk while maintaining upper cross-ventilation to prevent moisture buildup.',
        hi: 'शाम ढलने पर हवा वाली दिशा के पर्दे गिरा दें, लेकिन नमी बाहर निकलने के लिए ऊपरी हवा निकासी खुली रखें।',
      },
      {
        en: 'Feed dry roughage together with clean fodder before nightfall to support natural body warmth.',
        hi: 'शरीर की प्राकृतिक गर्मी बनाए रखने के लिए रात से पहले साफ सूखा व हरा चारा संतुलित मात्रा में दें।',
      },
    ],
    reasonTemplate: {
      en: 'Cold drafts and wet concrete drain energy from lactating and pregnant buffaloes and cows, increasing winter stress.',
      hi: 'ठंडी हवा और गीला पक्का फर्श दुधारू व गर्भवती भैंस और गाय की ऊर्जा घटाकर शीत तनाव बढ़ाता है।',
    },
    safetyNotes: {
      en: 'SAFETY WARNING: Never feed moldy or spoiled stored fodder during shortages, and never burn waste inside enclosed animal sheds.',
      hi: 'सुरक्षा चेतावनी: कमी होने पर भी सड़ा या फफूंद लगा चारा न खिलाएं और बंद बाड़े में कभी आग न जलाएं।',
    },
    fallbackAlternative: {
      en: 'If straw is short, prioritize dry bedding strictly under lactating/pregnant animals and use dry crop stalks or clean gunny mats for others.',
      hi: 'यदि पुआल कम है, तो पहले दुधारू/गर्भवती पशुओं के नीचे सूखा बिछावन दें और अन्य के लिए सूखे डंठल या जूट की टाट बिछाएं।',
    },
  },
  {
    ruleId: 'KK-LIVE-SMALL-RUM-03',
    sourceReference: 'ICAR-CIRG Small Ruminant Winter Management Advisory',
    category: 'livestock',
    subjectKeys: ['goat', 'sheep'],
    stagesOrVulnerabilities: ['young_calf', 'pregnant', 'lactating', 'healthy_adult', 'aged_sick'],
    conditions: ['frost_risk', 'cold_wave', 'dense_fog', 'normal_winter'],
    regionApplicability: 'Arid, Semi-Arid & Northern Winter Regions',
    baseRiskScore: 86,
    verifiedCalculationAvailable: true,
    visualGuideId: 'small_ruminant_shelter',
    timingCategory: 'before_sunset',
    perUnitNeed: {
      dryStrawKg: 10,
      coveringSheets: 0.25,
      fodderKg: 21,
      labourUnits: 0.15,
    },
    recommendation: {
      en: 'Raise goats and sheep off damp soil using wooden slats or thick dry straw, and block north/west night winds before sunset.',
      hi: 'बकरियों और भेड़ों को गीली मिट्टी से ऊपर लकड़ी के तख्त या सूखे पुआल पर रखें और सूर्यास्त से पहले उत्तर/पश्चिम की ठंडी हवा रोकें।',
    },
    actionSteps: [
      {
        en: 'Keep kids and pregnant goats on raised dry bedding or slatted wooden platforms.',
        hi: 'छोटे मेमनों और गर्भवती बकरियों को सूखे बिछावन या ऊंचे लकड़ी के तख्तों पर रखें।',
      },
      {
        en: 'Wait until morning fog lifts and grass dries slightly before turning goats/sheep out to graze.',
        hi: 'सुबह का घना कोहरा छंटने और घास की ओस सूखने के बाद ही बकरी/भेड़ को बाहर चराने निकालें।',
      },
    ],
    reasonTemplate: {
      en: 'Goats and sheep—especially young kids and pregnant does/ewes—are highly prone to chill from damp bedding and cold morning fog.',
      hi: 'बकरी और भेड़—खासकर छोटे मेमने और गर्भवती पशु—गीले बिछावन और सुबह के ठंडे कोहरे से जल्दी बीमार पड़ते हैं।',
    },
    safetyNotes: {
      en: 'SAFETY WARNING: Do not seal pens tightly without upper ventilation; keep kids off bare damp mud floors.',
      hi: 'सुरक्षा चेतावनी: बाड़े को बिना ऊपरी हवा निकासी के पूरी तरह बंद न करें और मेमनों को सीधे गीली मिट्टी पर न सुलाएं।',
    },
    fallbackAlternative: {
      en: 'Use dry bamboo/wooden charpai frames with clean gunny sacks if straw stock is low.',
      hi: 'पुआल कम होने पर साफ जूट बोरे बिछी लकड़ी की चौकी या बांस की टट्टर का उपयोग करें।',
    },
  },
  {
    ruleId: 'KK-LIVE-POULTRY-04',
    sourceReference: 'ICAR-CARI Backyard Poultry Winter Shed & Litter Management',
    category: 'livestock',
    subjectKeys: ['poultry'],
    stagesOrVulnerabilities: ['young_calf', 'healthy_adult', 'aged_sick', 'lactating', 'pregnant'],
    conditions: ['frost_risk', 'cold_wave', 'dense_fog', 'normal_winter'],
    regionApplicability: 'Rural Backyard & Smallholder Poultry Units',
    baseRiskScore: 89,
    verifiedCalculationAvailable: true,
    visualGuideId: 'poultry_shelter',
    timingCategory: 'before_sunset',
    perUnitNeed: {
      dryStrawKg: 0.5, // dry husk / chopped straw litter per bird
      coveringSheets: 0.08, // burlap/gunny curtain around coop
      fodderKg: 0.8, // 7-day dry grain/feed buffer
      labourUnits: 0.03,
    },
    recommendation: {
      en: 'Spread dry husk or chopped straw litter 5–8 cm deep on poultry coop floor, lower gunny curtains before sunset leaving upper ventilation, and keep waterers clean and ice-free.',
      hi: 'मुर्गी घर के फर्श पर 5–8 सेमी सूखा भूसा या कतरा पुआल बिछाएं, सूर्यास्त से पहले जूट के पर्दे गिराकर ऊपर से हवा निकासी खुली रखें और साफ गुनगुना पानी दें।',
    },
    actionSteps: [
      {
        en: 'Keep chicks and backyard birds off damp mud with fresh dry rice husk or straw litter.',
        hi: 'चूजों व मुर्गियों को गीली जमीन से बचाने के लिए फर्श पर सूखा धान का भूसा या पुआल बिछाएं।',
      },
      {
        en: 'Drop gunny-bag curtains on windward coop wire mesh at 5:00 PM while keeping top 15 cm open.',
        hi: 'शाम 5:00 बजे हवा की दिशा वाली जाली पर बोरे के पर्दे लगाएं और ऊपर 15 सेमी हवा निकासी छोड़ें।',
      },
      {
        en: 'Remove wet litter patches around drinkers every morning to prevent damp chill.',
        hi: 'पानी के बर्तन के पास का गीला भूसा रोज सुबह बदलें ताकि ठंड व नमी न फैले।',
      },
    ],
    reasonTemplate: {
      en: 'Backyard birds and young chicks lose heat rapidly on damp floors and in night drafts during cold waves and fog.',
      hi: 'शीतलहर और कोहरे में गीले फर्श व ठंडी हवा से मुर्गियों और चूजों का तापमान तेजी से गिरता है।',
    },
    safetyNotes: {
      en: 'SAFETY WARNING: Never place smoky coal or dung fires inside closed poultry coops—ammonia and smoke cause fatal suffocation. Consult a local veterinarian if birds droop or stop feeding.',
      hi: 'सुरक्षा चेतावनी: बंद मुर्गी घर में कभी धुआं या अंगीठी न जलाएं—इससे दम घुट सकता है। पक्षी सुस्त दिखें तो पशु चिकित्सक को दिखाएं।',
    },
    fallbackAlternative: {
      en: 'Move chicks at night into a raised dry bamboo basket/box lined with clean dry husk and covered loosely with cotton/jute cloth.',
      hi: 'रात में चूजों को सूखे भूसे से भरी टोकरी या बक्से में रखकर ऊपर से सूती कपड़ा/जूट बोरा (हवा निकासी के साथ) ढकें।',
    },
  },

  // =========================================================
  // CROP RULES (Distinct crop + growth stage + weather logic)
  // =========================================================
  {
    ruleId: 'KK-CROP-NURSERY-FROST-01',
    sourceReference: 'ICAR Vegetable Nursery Cold & Frost Protection Advisory',
    category: 'crop',
    subjectKeys: ['vegetable_nursery', 'tomato', 'chilli', 'brinjal'],
    stagesOrVulnerabilities: ['sowing', 'seedling', 'early_growth'],
    conditions: ['frost_risk', 'cold_wave'],
    regionApplicability: 'North & Central India Rabi Vegetable Zones',
    baseRiskScore: 91,
    verifiedCalculationAvailable: true,
    visualGuideId: 'nursery_cover',
    timingCategory: 'before_sunset',
    perUnitNeed: {
      mulchKg: 600, // 150 kg per 0.25 acre raised nursery bed
      coveringSheets: 16, // 4 low-tunnel sheets per 0.25 acre
      labourUnits: 4, // 1 person-day per 0.25 acre
    },
    recommendation: {
      en: 'Erect low-tunnel night covers over nursery beds before sunset, mulch root rows, and open one side during sunny daytime hours.',
      hi: 'सूर्यास्त से पहले नर्सरी क्यारियों पर लो-टनल रात का कवर लगाएं, जड़ों के बीच सूखी पलवार डालें और दिन में धूप निकलने पर एक तरफ से खोल दें।',
    },
    actionSteps: [
      {
        en: 'Bend flexible bamboo/stick arches 45–60 cm above seedling beds before 5:00 PM.',
        hi: 'शाम 5:00 बजे से पहले क्यारियों के ऊपर बांस/लकड़ी की 45–60 सेमी ऊंची कमान लगाएं।',
      },
      {
        en: 'Drape tarpaulin, poly-sheet, or jute cloth over arches without touching tender leaves, weighting edges with soil.',
        hi: 'कमान पर तिरपाल/पॉलीथीन या जूट कपड़ा इस तरह डालें कि वह पत्तियों को न छुए, और किनारों पर मिट्टी दबा दें।',
      },
      {
        en: 'Spread a thin dry mulch layer between rows; uncover during sunlit daytime (10 AM–3 PM) for airflow.',
        hi: 'कतारों के बीच हल्की सूखी पलवार बिछाएं और दिन में धूप (सुबह 10 से दोपहर 3 बजे) के समय हवा के लिए कवर खोलें।',
      },
    ],
    reasonTemplate: {
      en: 'Tender vegetable seedlings have shallow roots and exposed growing tips vulnerable to overnight frost and cold winds.',
      hi: 'सब्जी की कोमल नर्सरी की जड़ें उथली होती हैं और ऊपरी अंकुर रात के पाले व ठंडी हवा से सबसे पहले झुलसते हैं।',
    },
    safetyNotes: {
      en: 'SAFETY NOTE: Always open covers during sunny daytime to avoid excess heat/fungal humidity. Do not spray unverified "frost-proof" chemicals.',
      hi: 'सुरक्षा चेतावनी: दिन की धूप में कवर जरूर खोलें ताकि अधिक नमी से सड़न न हो। किसी भी अप्रमाणित रसायन का छिड़काव न करें।',
    },
    fallbackAlternative: {
      en: 'If tarpaulin sheets are short, build slanted paddy-straw thatch screens (tattis) along the north-west side of nursery beds.',
      hi: 'यदि तिरपाल कम हैं, तो नर्सरी क्यारियों की उत्तर-पश्चिम दिशा में पुआल या सरकंडे की झुकी हुई टट्टी (टाट) खड़ी करें।',
    },
  },
  {
    ruleId: 'KK-CROP-NURSERY-FOG-02',
    sourceReference: 'KVK Protected Nursery Winter Fog Management Guidelines',
    category: 'crop',
    subjectKeys: ['vegetable_nursery', 'tomato', 'chilli', 'brinjal', 'cauliflower', 'pea'],
    stagesOrVulnerabilities: ['sowing', 'seedling', 'early_growth', 'vegetative'],
    conditions: ['dense_fog', 'normal_winter'],
    regionApplicability: 'Indo-Gangetic Plains',
    baseRiskScore: 70,
    verifiedCalculationAvailable: true,
    visualGuideId: 'fog_inspection',
    timingCategory: 'morning',
    perUnitNeed: {
      mulchKg: 400,
      coveringSheets: 8,
      labourUnits: 2,
    },
    recommendation: {
      en: 'Keep root zones lightly mulched, ensure raised-bed drainage during persistent fog, and inspect seedlings each morning for damping-off.',
      hi: 'लगातार कोहरे में जड़ों के पास हल्की पलवार रखें, उठी हुई क्यारियों में जल निकासी साफ रखें और सुबह पौधों के तने की जांच करें।',
    },
    actionSteps: [
      {
        en: 'Clear standing water in nursery furrows so cold fog moisture does not rot seedling stems.',
        hi: 'नर्सरी नालियों से अतिरिक्त पानी निकाल दें ताकि ठंडे कोहरे में तना गलन न बढ़े।',
      },
      {
        en: 'Shield the windward edge of beds with thatch or gunny strips during cold foggy afternoons.',
        hi: 'ठंडे कोहरे के दौरान हवा आने वाली दिशा से क्यारियों के किनारों को जूट या पुआल से ढाल दें।',
      },
    ],
    reasonTemplate: {
      en: 'Persistent dense fog keeps soil cold and humid, slowing seedling growth and encouraging stem rot if over-watered.',
      hi: 'लगातार घना कोहरा मिट्टी को ठंडा व अधिक नम रखता है, जिससे पौधों की बढ़वार रुकती है और गलन का खतरा बढ़ता है।',
    },
    safetyNotes: {
      en: 'SAFETY NOTE: Avoid heavy evening watering during dense fog. Remove any rotted seedlings early and consult KVK if yellowing spreads.',
      hi: 'सुरक्षा चेतावनी: घने कोहरे में शाम को भारी सिंचाई न करें। गले हुए पौधे अलग करें और लक्षण बढ़ने पर KVK से सलाह लें।',
    },
    fallbackAlternative: {
      en: 'Use dry leaf litter or chopped straw along bed shoulders if commercial mulch sheets are unavailable.',
      hi: 'बाजार की मल्च न होने पर क्यारी के किनारों पर सूखी पत्तियां या कतरा हुआ पुआल बिछाएं।',
    },
  },
  {
    ruleId: 'KK-CROP-MUSTARD-FLOWER-01',
    sourceReference: 'ICAR-DRMR Mustard Frost & Cold Wave Management Advisory',
    category: 'crop',
    subjectKeys: ['mustard'],
    stagesOrVulnerabilities: ['flowering', 'fruiting', 'pod_grain_filling'],
    conditions: ['frost_risk', 'cold_wave'],
    regionApplicability: 'Rajasthan, Haryana, Punjab, UP, MP & Bihar Rabi Belt',
    baseRiskScore: 84,
    verifiedCalculationAvailable: true,
    visualGuideId: 'mustard_irrigation',
    timingCategory: 'before_sunset',
    perUnitNeed: {
      labourUnits: 1, // light evening irrigation & bund check per acre
    },
    recommendation: {
      en: 'Give light evening irrigation to flowering/podding mustard when frost is forecast, and maintain north-west bund windbreaks.',
      hi: 'पाले के पूर्वानुमान पर फूल और फली अवस्था वाली सरसों में शाम को हल्की सिंचाई करें और उत्तर-पश्चिम मेड़ पर हवा-रोधी बचाव जांचें।',
    },
    actionSteps: [
      {
        en: 'If irrigation is available and soil is dry, apply a light evening irrigation before dusk (avoid standing water).',
        hi: 'यदि सिंचाई उपलब्ध है और खेत सूखा है, तो शाम ढलने से पहले हल्की सिंचाई करें (खेत में पानी न भरने दें)।',
      },
      {
        en: 'Moist topsoil releases stored daytime warmth slowly through the coldest 2 AM–6 AM window.',
        hi: 'नम ऊपरी मिट्टी दिन की गर्मी को रात 2 से सुबह 6 बजे के बीच धीरे-धीरे छोड़कर फसल को ठंड से राहत देती है।',
      },
      {
        en: 'Inspect flower clusters and young green pods after sunrise for browning or cold curling.',
        hi: 'सूर्योदय के बाद फूलों और नई फलियों में सिकुड़न या भूरेपन की जांच करें।',
      },
    ],
    reasonTemplate: {
      en: 'Mustard in flowering and early pod-filling is far more cold-sensitive than vegetative mustard during calm clear frost nights.',
      hi: 'फूल आने और फली भरने की अवस्था में सरसों शांत व साफ पाले वाली रातों में सबसे अधिक संवेदनशील होती है।',
    },
    safetyNotes: {
      en: 'ADVISORY NOTE: Light irrigation moderates field air temperature but does not guarantee total frost immunity. Never flood-irrigate tall flowering mustard.',
      hi: 'सलाह नोट: हल्की सिंचाई पाले का असर कम करने में मदद करती है, परंतु पूर्ण सुरक्षा की गारंटी नहीं देती। खड़ी सरसों में भारी पानी न भरें।',
    },
    fallbackAlternative: {
      en: 'If no irrigation is available, erect dry stalk windbreaks along north/west field bunds and prioritize straw/covers for nurseries & livestock rather than open mustard acres.',
      hi: 'यदि सिंचाई उपलब्ध नहीं है, तो उत्तर/पश्चिम मेड़ पर सूखे डंठलों की आड़ लगाएं और पुआल/तिरपाल को नर्सरी व पशुओं के लिए बचाएं।',
    },
  },
  {
    ruleId: 'KK-CROP-MUSTARD-GENERAL-02',
    sourceReference: 'ICAR-DRMR Rabi Mustard Field Preparedness Guidelines',
    category: 'crop',
    subjectKeys: ['mustard'],
    stagesOrVulnerabilities: ['sowing', 'seedling', 'early_growth', 'vegetative', 'maturity'],
    conditions: ['normal_winter', 'dense_fog', 'frost_risk', 'cold_wave'],
    regionApplicability: 'Northern & Central India Mustard Regions',
    baseRiskScore: 54,
    verifiedCalculationAvailable: false,
    visualGuideId: 'fog_inspection',
    timingCategory: 'morning',
    recommendation: {
      en: 'Inspect open-field vegetative or maturing mustard at dawn, clear waterlogging channels during fog, and conserve straw/covers for nursery & livestock.',
      hi: 'वानस्पतिक या पकती सरसों का सुबह निरीक्षण करें, कोहरे में जल निकासी साफ रखें और पुआल व तिरपाल नर्सरी व पशुओं के लिए सुरक्षित रखें।',
    },
    actionSteps: [
      {
        en: 'Check outer field rows after morning fog clears for white rust spots or aphid clusters on tender shoots.',
        hi: 'सुबह का कोहरा छंटने के बाद खेत के किनारों पर सफेद रतुआ या माहू (चेपा) की निगरानी करें।',
      },
      {
        en: 'Keep field drainage clear; do not divert scarce straw or tarpaulin sheets to open vegetative mustard.',
        hi: 'जल निकासी साफ रखें; सीमित पुआल या तिरपाल को खुले सरसों खेत में खर्च न करें।',
      },
    ],
    reasonTemplate: {
      en: 'Vegetative and near-maturity mustard tolerates cool weather better than flowering mustard, while persistent fog mainly raises moisture/pest watch needs.',
      hi: 'वानस्पतिक और पकने के करीब सरसों ठंड को बेहतर सहती है, जबकि घने कोहरे में मुख्य ध्यान नमी व कीट निगरानी पर होना चाहिए।',
    },
    safetyNotes: {
      en: 'VERIFICATION NOTE: Open-acre tarpaulin or straw covering is impractical per acre; consult your local KVK before any foliar spray.',
      hi: 'सत्यापन नोट: पूरे सरसों खेत को पुआल/तिरपाल से ढकना व्यावहारिक नहीं है; किसी भी छिड़काव से पहले KVK से पूछें।',
    },
    fallbackAlternative: {
      en: 'Focus zero-cost morning monitoring and bund drainage clearing.',
      hi: 'बिना किसी खर्च के सुबह खेत की निगरानी और मेड़ सफाई पर ध्यान दें।',
    },
  },
  {
    ruleId: 'KK-CROP-POTATO-FROST-01',
    sourceReference: 'ICAR-CPRI Potato Frost & Earthing-Up Advisory',
    category: 'crop',
    subjectKeys: ['potato'],
    stagesOrVulnerabilities: ['sowing', 'seedling', 'early_growth', 'vegetative', 'flowering', 'fruiting', 'pod_grain_filling'],
    conditions: ['frost_risk', 'cold_wave', 'dense_fog', 'normal_winter'],
    regionApplicability: 'Indo-Gangetic & Sub-Himalayan Potato Belt',
    baseRiskScore: 86,
    verifiedCalculationAvailable: true,
    visualGuideId: 'potato_ridge_mulch',
    timingCategory: 'before_sunset',
    perUnitNeed: {
      mulchKg: 300, // exposed border ridge mulch per acre
      labourUnits: 1.5,
    },
    recommendation: {
      en: 'Earth up soil firmly over exposed tubers, run shallow furrow moisture before forecast frost nights, and mulch exposed border ridges.',
      hi: 'खुले कंदों पर मेड़ की मिट्टी अच्छी तरह चढ़ाएं, पाले की रात से पहले नालियों में हल्की नमी दें और बाहरी मेड़ों पर सूखी पलवार बिछाएं।',
    },
    actionSteps: [
      {
        en: 'Repair thin or cracked ridges so developing tubers remain covered by 8–10 cm of soil.',
        hi: 'टूटी या पतली मेड़ों पर मिट्टी चढ़ाएं ताकि कंद कम से कम 8–10 सेमी मिट्टी से ढके रहें।',
      },
      {
        en: 'Apply shallow furrow irrigation (half-ridge level only) before clear frost nights when irrigation is available.',
        hi: 'पाले की साफ रात से पहले सिंचाई सुविधा होने पर नालियों में केवल आधी मेड़ तक हल्का पानी दें।',
      },
      {
        en: 'Place dry straw mulch along windward border ridges; inspect foliage early morning during fog for late blight spots.',
        hi: 'हवा वाली बाहरी मेड़ों पर सूखा पुआल बिछाएं और कोहरे में सुबह पत्तियों पर झुलसा लक्षण जांचें।',
      },
    ],
    reasonTemplate: {
      en: 'Potato foliage collapses quickly under sub-4°C frost and exposed tubers turn cold-damaged if ridges are thin or dry.',
      hi: '4°C से कम पाले में आलू की पत्तियां जल्दी झुलसती हैं और सूखी या पतली मेड़ों में कंदों को नुकसान पहुंच सकता है।',
    },
    safetyNotes: {
      en: 'SAFETY WARNING: Never flood over ridge tops during persistent fog—waterlogged tubers rot quickly. Consult KVK before fungicide use.',
      hi: 'सुरक्षा चेतावनी: लगातार कोहरे में मेड़ों के ऊपर पानी न भरें—जलभराव से कंद सड़ सकते हैं। दवा से पहले KVK से सलाह लें।',
    },
    fallbackAlternative: {
      en: 'If mulch is unavailable, prioritize earthing-up border rows thoroughly and applying light furrow moisture where water is available.',
      hi: 'यदि मल्च उपलब्ध नहीं है, तो बाहरी मेड़ों पर मिट्टी चढ़ाने और हल्की नाली सिंचाई को प्राथमिकता दें।',
    },
  },
  {
    ruleId: 'KK-CROP-WHEAT-WINTER-01',
    sourceReference: 'ICAR-IIWBR Wheat Cold & Crown Root Advisory',
    category: 'crop',
    subjectKeys: ['wheat'],
    stagesOrVulnerabilities: ['sowing', 'seedling', 'early_growth', 'vegetative', 'flowering', 'fruiting', 'pod_grain_filling', 'maturity'],
    conditions: ['normal_winter', 'dense_fog', 'frost_risk', 'cold_wave'],
    regionApplicability: 'North-West & North-East Plain Zone',
    baseRiskScore: 38,
    verifiedCalculationAvailable: false,
    visualGuideId: 'wheat_winter_care',
    timingCategory: 'morning',
    recommendation: {
      en: 'Keep wheat on scheduled critical-stage irrigation without ponding; save dry straw and tarpaulins for nurseries and livestock.',
      hi: 'गेहूं में जलभराव के बिना केवल निर्धारित अवस्थाओं पर समय से सिंचाई करें; पुआल और तिरपाल नर्सरी व पशुओं के लिए सुरक्षित रखें।',
    },
    actionSteps: [
      {
        en: 'Avoid applying straw mulch or tarpaulins over standing wheat—it does not require frost covers.',
        hi: 'खड़ी गेहूं की फसल पर पुआल या तिरपाल न डालें—इसे ढकने की आवश्यकता नहीं होती।',
      },
      {
        en: 'Ensure timely light irrigation at crown-root (21 days) or ear/grain stage, draining excess rain or fog water.',
        hi: 'ताज जड़ (21 दिन) या बाली अवस्था पर हल्की सिंचाई सुनिश्चित करें और अतिरिक्त पानी बाहर निकालें।',
      },
    ],
    reasonTemplate: {
      en: 'Cool winter temperatures naturally support wheat tillering; wheat is far more cold-tolerant than vegetable nurseries or flowering mustard.',
      hi: 'ठंडा मौसम गेहूं में कल्ले फूटने के लिए अनुकूल है; गेहूं सब्जी नर्सरी या सरसों की तुलना में काफी अधिक ठंड सहनशील है।',
    },
    safetyNotes: {
      en: 'VERIFICATION NOTE: Conserve straw and cover sheets strictly for high-vulnerability livestock and nurseries.',
      hi: 'सत्यापन नोट: पुआल और चादरें केवल अधिक संवेदनशील पशुओं और नर्सरी के लिए बचाकर रखें।',
    },
    fallbackAlternative: {
      en: 'No extra winter covering materials needed; focus on field drainage and timely KVK yellow-rust checks during dense fog.',
      hi: 'कोई अतिरिक्त ढकने की सामग्री आवश्यक नहीं; कोहरे में जल निकासी और पीला रतुआ जांच पर ध्यान दें।',
    },
  },
  {
    ruleId: 'KK-CROP-PULSE-PEA-01',
    sourceReference: 'ICAR-IIPR Chickpea & Field Pea Frost Management Advisory',
    category: 'crop',
    subjectKeys: ['chickpea', 'pea'],
    stagesOrVulnerabilities: ['flowering', 'fruiting', 'pod_grain_filling'],
    conditions: ['frost_risk', 'cold_wave'],
    regionApplicability: 'Central & Northern India Pulse Regions',
    baseRiskScore: 78,
    verifiedCalculationAvailable: true,
    visualGuideId: 'pulse_frost_care',
    timingCategory: 'before_sunset',
    perUnitNeed: {
      labourUnits: 1,
    },
    recommendation: {
      en: 'Provide a single light evening irrigation only if topsoil is dry ahead of a clear frost night; prevent standing water.',
      hi: 'यदि साफ पाले वाली रात से पहले मिट्टी सूखी हो, तो शाम को केवल एक हल्की सिंचाई करें; खेत में पानी जमा न होने दें।',
    },
    actionSteps: [
      {
        en: 'Check 5 cm topsoil moisture first; irrigate lightly only if dry and frost is forecast.',
        hi: 'पहले 5 सेमी गहरी मिट्टी की नमी जांचें; सूखी होने और पाले की चेतावनी पर ही हल्की सिंचाई करें।',
      },
      {
        en: 'Keep field bund outlets open to prevent stagnant water that causes wilt or root rot.',
        hi: 'खेत की मेड़ से अतिरिक्त पानी निकालने का रास्ता खुला रखें ताकि उकठा या जड़ गलन न हो।',
      },
    ],
    reasonTemplate: {
      en: 'Dry soils during frost trigger flower and young-pod drop in chickpea and field pea.',
      hi: 'सूखे खेत में पाला पड़ने पर चना और मटर में फूल व छोटी फलियां झड़ने का खतरा बढ़ जाता है।',
    },
    safetyNotes: {
      en: 'SAFETY WARNING: Pulses suffer severely in waterlogged cold soils—never flood-irrigate.',
      hi: 'सुरक्षा चेतावनी: दलहन फसलें ठंडे खड़े पानी में जल्दी खराब होती हैं—कभी भारी सिंचाई न करें।',
    },
    fallbackAlternative: {
      en: 'If irrigation is unavailable, avoid disturbing soil crust before frost and protect windward edges with dry bund vegetation.',
      hi: 'सिंचाई न होने पर पाले से पहले जुताई न करें और हवा वाले किनारों पर सूखी मेड़ घास/आड़ बनाए रखें।',
    },
  },
  {
    ruleId: 'KK-CROP-HARVESTED-COVER-01',
    sourceReference: 'Post-Harvest Winter Moisture & Fog Protection Guidance',
    category: 'crop',
    subjectKeys: ['mustard', 'wheat', 'potato', 'chickpea', 'pea', 'other'],
    stagesOrVulnerabilities: ['harvested'],
    conditions: ['dense_fog', 'frost_risk', 'cold_wave', 'normal_winter'],
    regionApplicability: 'All Winter Farming Zones',
    baseRiskScore: 60,
    verifiedCalculationAvailable: true,
    visualGuideId: 'fog_inspection',
    timingCategory: 'before_sunset',
    perUnitNeed: {
      coveringSheets: 2,
      labourUnits: 0.5,
    },
    recommendation: {
      en: 'Cover harvested produce stacks off bare damp ground with tarpaulin before evening dew and fog settle.',
      hi: 'कटी हुई उपज या ढेर को गीली जमीन से ऊपर रखकर शाम की ओस और कोहरे से पहले तिरपाल से ढक दें।',
    },
    actionSteps: [
      {
        en: 'Place straw or wooden pallets underneath harvested bags/heaps so ground dampness does not enter.',
        hi: 'कटी उपज या बोरों के नीचे पुआल या लकड़ी बिछाएं ताकि जमीन की नमी न चढ़े।',
      },
      {
        en: 'Cover stacks securely before sunset and air during dry midday sun.',
        hi: 'सूर्यास्त से पहले तिरपाल से अच्छी तरह ढक दें और दोपहर की धूप में हल्की हवा लगने दें।',
      },
    ],
    reasonTemplate: {
      en: 'Winter night dew and persistent fog rapidly raise moisture in uncovered harvested produce.',
      hi: 'सर्दी की रात की ओस और लगातार कोहरा खुली कटी उपज में नमी और फफूंद बढ़ा सकता है।',
    },
    safetyNotes: {
      en: 'SAFETY NOTE: Leave a side slit open during sunny midday hours so trapped moisture escapes.',
      hi: 'सुरक्षा चेतावनी: दोपहर की धूप में तिरपाल का किनारा खोल दें ताकि अंदर की नमी सूख सके।',
    },
    fallbackAlternative: {
      en: 'Move harvested produce into a dry indoor room or under an elevated thatch roof if sheets are unavailable.',
      hi: 'तिरपाल न होने पर कटी उपज को सूखे कमरे या ऊंचे छप्पर के नीचे रखें।',
    },
  },
  {
    ruleId: 'KK-CROP-GENERAL-UNVERIFIED',
    sourceReference: 'KhetKavach Conservative Agricultural Safety Fallback',
    category: 'crop',
    subjectKeys: ['other'],
    stagesOrVulnerabilities: [
      'sowing',
      'seedling',
      'early_growth',
      'vegetative',
      'flowering',
      'fruiting',
      'pod_grain_filling',
      'maturity',
    ],
    conditions: ['normal_winter', 'dense_fog', 'frost_risk', 'cold_wave'],
    regionApplicability: 'General Advisory (Local KVK Confirmation Recommended)',
    baseRiskScore: 56,
    verifiedCalculationAvailable: false,
    visualGuideId: 'fog_inspection',
    timingCategory: 'morning',
    recommendation: {
      en: 'Exact per-acre material quantities are not pre-calculated for this custom crop; avoid waterlogging, keep windward bunds tidy, and verify stage protection with your local KVK.',
      hi: 'इस कस्टम फसल के लिए निश्चित प्रति-एकड़ सामग्री गणना उपलब्ध नहीं है; जलभराव से बचें, मेड़ साफ रखें और स्थानीय कृषि विज्ञान केंद्र (KVK) से पुष्टि करें।',
    },
    actionSteps: [
      {
        en: 'Inspect young shoots and flowers right after sunrise following cold nights for wilting or frost scorch.',
        hi: 'ठंडी रात के बाद सूर्योदय पर नई पत्तियों और फूलों में मुरझाने या पाले के असर की जांच करें।',
      },
      {
        en: 'Keep root-zone drainage clear and avoid unnecessary evening flooding during dense fog.',
        hi: 'जड़ों के पास जल निकासी साफ रखें और घने कोहरे में शाम की भारी सिंचाई से बचें।',
      },
    ],
    reasonTemplate: {
      en: 'KhetKavach avoids fabricating unverified resource ratios when crop-specific data falls outside the verified extension rule set.',
      hi: 'सत्यापित कृषि नियम डेटा के बाहर की फसलों के लिए खेतकवच मनगढ़ंत सामग्री मात्रा का अनुमान नहीं लगाता।',
    },
    safetyNotes: {
      en: 'TRANSPARENCY NOTICE: KhetKavach does not invent material quantities, yield-loss percentages, or disease diagnoses without verified rules.',
      hi: 'पारदर्शिता सूचना: खेतकवच बिना सत्यापित नियम के सामग्री मात्रा, उपज नुकसान प्रतिशत या रोग निदान का दावा नहीं करता।',
    },
    fallbackAlternative: {
      en: 'Consult your nearest KVK helpline and reserve scarce straw/tarpaulins for verified high-risk nurseries and livestock.',
      hi: 'नजदीकी KVK केंद्र से सलाह लें और सीमित पुआल व तिरपाल सत्यापित उच्च जोखिम नर्सरी व पशुओं के लिए सुरक्षित रखें।',
    },
  },
];

export const CROP_OPTIONS = [
  { key: 'mustard', en: 'Mustard', hi: 'सरसों' },
  { key: 'vegetable_nursery', en: 'Vegetable Nursery', hi: 'सब्ज़ी की नर्सरी' },
  { key: 'potato', en: 'Potato', hi: 'आलू' },
  { key: 'wheat', en: 'Wheat', hi: 'गेहूँ' },
  { key: 'chickpea', en: 'Chickpea', hi: 'चना' },
  { key: 'pea', en: 'Green Pea', hi: 'मटर' },
  { key: 'tomato', en: 'Tomato', hi: 'टमाटर' },
  { key: 'chilli', en: 'Chilli', hi: 'मिर्च' },
  { key: 'brinjal', en: 'Brinjal', hi: 'बैंगन' },
  { key: 'cauliflower', en: 'Cauliflower', hi: 'फूलगोभी' },
  { key: 'other', en: 'Other Crop', hi: 'अन्य फसल' },
] as const;

export const GROWTH_STAGE_OPTIONS = [
  { key: 'sowing', en: 'Sowing', hi: 'बुवाई अवस्था' },
  { key: 'seedling', en: 'Seedling / Nursery', hi: 'अंकुरण व पौध अवस्था' },
  { key: 'early_growth', en: 'Early Growth', hi: 'प्रारंभिक वृद्धि' },
  { key: 'vegetative', en: 'Vegetative', hi: 'वानस्पतिक वृद्धि' },
  { key: 'flowering', en: 'Flowering', hi: 'फूल आने की अवस्था' },
  { key: 'fruiting', en: 'Fruiting / Pod Set', hi: 'फल व फली अवस्था' },
  { key: 'pod_grain_filling', en: 'Pod / Grain Filling', hi: 'दाना व फली भराव' },
  { key: 'maturity', en: 'Maturity', hi: 'पकने की अवस्था' },
  { key: 'harvested', en: 'Harvested (In Field/Stack)', hi: 'कटाई हो चुकी (खलिहान)' },
] as const;

export const LIVESTOCK_OPTIONS = [
  { key: 'cow', en: 'Cow', hi: 'गाय' },
  { key: 'buffalo', en: 'Buffalo', hi: 'भैंस' },
  { key: 'calf', en: 'Calf', hi: 'बछड़ा' },
  { key: 'goat', en: 'Goat', hi: 'बकरी' },
  { key: 'sheep', en: 'Sheep', hi: 'भेड़' },
  { key: 'poultry', en: 'Poultry', hi: 'मुर्गी पालन' },
  { key: 'other', en: 'Other Livestock', hi: 'अन्य पशु' },
] as const;

export const FARMER_PROBLEM_OPTIONS = [
  { key: 'frost_risk' as const, en: 'Risk of Night Frost (Pala)', hi: 'पाले की आशंका' },
  { key: 'leaves_yellowing' as const, en: 'Crop Leaves Turning Yellow', hi: 'फसल पीली पड़ रही है' },
  { key: 'cold_effect_plants' as const, en: 'Cold / Scorch Effect on Plants', hi: 'पौधों पर ठंड का असर' },
  { key: 'livestock_chilled' as const, en: 'Livestock Shivering / Cold Stress', hi: 'पशुओं को ठंड लग रही है' },
  { key: 'dense_fog' as const, en: 'Very Dense Persistent Fog', hi: 'बहुत घना कोहरा' },
  { key: 'fodder_shortage' as const, en: 'Fodder Shortage', hi: 'चारे की कमी' },
  { key: 'shelter_shortage' as const, en: 'Lack of Proper Shelter / Covers', hi: 'आश्रय या ढकने की कमी' },
  { key: 'none_currently' as const, en: 'No Current Problem (Preventive Check)', hi: 'फिलहाल कोई समस्या नहीं' },
  { key: 'other' as const, en: 'Other Problem', hi: 'अन्य समस्या' },
] as const;

export const BIGHA_CONVERSION_PRESETS = [
  { key: 'pucca_up_bihar', acresPerBigha: 0.625, en: 'UP / Bihar Standard Pucca Bigha (1 Bigha = 0.625 acre)', hi: 'उ.प्र. / बिहार मानक पक्का बीघा (1 बीघा = 0.625 एकड़)' },
  { key: 'rajasthan_mp', acresPerBigha: 0.4, en: 'Rajasthan / MP Bigha (1 Bigha = 0.40 acre)', hi: 'राजस्थान / म.प्र. बीघा (1 बीघा = 0.40 एकड़)' },
  { key: 'kachcha_north', acresPerBigha: 0.21, en: 'Kachcha Bigha / Northern Hills (1 Bigha = 0.21 acre)', hi: 'कच्चा बीघा / पहाड़ी क्षेत्र (1 बीघा = 0.21 एकड़)' },
  { key: 'bengal_assam', acresPerBigha: 0.33, en: 'Eastern India Bigha (1 Bigha = 0.33 acre)', hi: 'पूर्वी भारत बीघा (1 बीघा = 0.33 एकड़)' },
] as const;

export function convertAreaToAcres(value: number, unit: 'acre' | 'hectare' | 'bigha', bighaAcres = 0.625): number {
  const safeVal = Math.max(0, Number.isFinite(value) ? value : 0);
  if (unit === 'hectare') return Math.round(safeVal * 2.47105 * 100) / 100;
  if (unit === 'bigha') return Math.round(safeVal * bighaAcres * 100) / 100;
  return Math.round(safeVal * 100) / 100;
}

export const AGE_GROUP_OPTIONS = [
  { key: 'young', en: 'Young (Calf / Kid / Lamb)', hi: 'छोटा (बछड़ा / मेमना)' },
  { key: 'adult', en: 'Adult', hi: 'वयस्क' },
  { key: 'old', en: 'Old / Aged', hi: 'वृद्ध' },
] as const;

export const SPECIAL_CONDITION_OPTIONS = [
  { key: 'none', en: 'Normal / None', hi: 'सामान्य' },
  { key: 'lactating', en: 'Lactating / Milch', hi: 'दुधारू' },
  { key: 'pregnant', en: 'Pregnant', hi: 'गर्भवती' },
  { key: 'weak_recovering', en: 'Weak or Recovering', hi: 'कमजोर या अस्वस्थ' },
] as const;

export const VULNERABILITY_OPTIONS = [
  { key: 'young_calf', en: 'Young / Calf / Kid', hi: 'छोटा बछड़ा / मेमना' },
  { key: 'lactating', en: 'Lactating / Milch', hi: 'दुधारू पशु' },
  { key: 'pregnant', en: 'Pregnant', hi: 'गर्भवती' },
  { key: 'aged_sick', en: 'Aged / Weak', hi: 'वृद्ध / कमजोर' },
  { key: 'healthy_adult', en: 'Healthy Adult', hi: 'स्वस्थ वयस्क' },
] as const;

export const SHELTER_TYPE_OPTIONS: Array<{ key: ShelterType; en: string; hi: string }> = [
  { key: 'pucca_shed', en: 'Pucca / Roofed Brick Shed', hi: 'पक्का छत वाला बाड़ा' },
  { key: 'semi_covered', en: 'Semi-Covered Shed / Veranda', hi: 'अर्ध-ढका छप्पर / बरामदा' },
  { key: 'open_thatch', en: 'Thatched / Kuccha Shelter', hi: 'फूस / कच्चा छप्पर' },
  { key: 'open_yard', en: 'Open Yard / No Roof', hi: 'खुला आंगन (बिना छत)' },
];

export const SHELTER_CONDITION_OPTIONS: Array<{ key: ShelterCondition; en: string; hi: string }> = [
  { key: 'good', en: 'Dry Floor & Wind-Protected', hi: 'सूखा फर्श व हवा से सुरक्षित' },
  { key: 'drafty', en: 'Cold Wind Enters (Open Sides)', hi: 'किनारों से ठंडी हवा आती है' },
  { key: 'damp_floor', en: 'Damp / Wet Flooring', hi: 'फर्श नम या गीला रहता है' },
  { key: 'needs_repair', en: 'Roof / Wall Gaps Need Cover', hi: 'छत या दीवार में खुलापन/दरार है' },
];

export const WINTER_CONDITION_OPTIONS = [
  {
    key: 'normal_winter' as const,
    en: 'Normal Winter',
    hi: 'सामान्य सर्दी',
    descEn: 'Cool nights (8–14°C), clear days, routine preventive care.',
    descHi: 'ठंडी रातें (8–14°C), साफ दिन और नियमित बचाव देखभाल।',
  },
  {
    key: 'dense_fog' as const,
    en: 'Dense Fog',
    hi: 'घना कोहरा',
    descEn: 'Low daytime sunlight, high humidity, delayed drying.',
    descHi: 'दिन में कम धूप, अधिक नमी और गीलापन बना रहना।',
  },
  {
    key: 'frost_risk' as const,
    en: 'Frost Risk',
    hi: 'पाला (तुषार) जोखिम',
    descEn: 'Clear calm nights dropping near 0–4°C with surface ice risk.',
    descHi: 'साफ शांत रातों में तापमान 0–4°C तक गिरना और पाला पड़ने का खतरा।',
  },
  {
    key: 'cold_wave' as const,
    en: 'Cold Wave',
    hi: 'शीतलहर',
    descEn: 'Severe chilling winds and prolonged low temperatures.',
    descHi: 'तेज बर्फीली हवाएं और लगातार अत्यधिक ठंड।',
  },
] as const;

export const INDIAN_STATES = [
  'Uttar Pradesh',
  'Bihar',
  'Madhya Pradesh',
  'Rajasthan',
  'Punjab',
  'Haryana',
  'Uttarakhand',
  'Jharkhand',
  'Chhattisgarh',
  'West Bengal',
  'Maharashtra',
  'Gujarat',
  'Himachal Pradesh',
  'Other State',
] as const;

export function createEmptyInventoryMeta(): FarmResourcesInventoryMeta {
  return {
    dryStraw: { status: 'not_sure', rawValue: null, unit: 'kg' },
    tarpaulinSheets: { status: 'not_sure', rawValue: null },
    gunnyBags: { status: 'not_sure', rawValue: null },
    dryFodder: { status: 'not_sure', rawValue: null, unit: 'kg' },
    greenFodder: { status: 'not_sure', rawValue: null, unit: 'kg' },
    cropCoverMaterial: { status: 'not_sure', rawValue: null },
    mulch: { status: 'not_sure', rawValue: null, unit: 'kg' },
    labour: { status: 'not_sure', rawValue: null },
    budget: { status: 'not_sure', rawValue: null },
    shelterType: 'semi_covered',
    shelterCondition: 'drafty',
  };
}

export const BORI_APPROX_KG = 25;

export function inventoryMetaToFarmResources(meta: FarmResourcesInventoryMeta): FarmResources {
  const toKg = (f: {
    status: string;
    rawValue: number | null;
    unit?: 'kg' | 'quintal' | 'bori';
    committedToOtherUse?: boolean;
    committedQuantity?: number | null;
  }) => {
    if (f.status !== 'available' || f.rawValue === null || Number.isNaN(f.rawValue)) return 0;
    const multiplier = f.unit === 'quintal' ? 100 : f.unit === 'bori' ? BORI_APPROX_KG : 1;
    const totalKg = Math.max(0, f.rawValue * multiplier);
    const committedRaw = f.committedToOtherUse ? Math.max(0, f.committedQuantity ?? 0) : 0;
    const committedKg = committedRaw * multiplier;
    return Math.max(0, Math.round(totalKg - committedKg));
  };
  const toNum = (f: {
    status: string;
    rawValue: number | null;
    committedToOtherUse?: boolean;
    committedQuantity?: number | null;
  }) => {
    if (f.status !== 'available' || f.rawValue === null || Number.isNaN(f.rawValue)) return 0;
    const committed = f.committedToOtherUse ? Math.max(0, f.committedQuantity ?? 0) : 0;
    return Math.max(0, f.rawValue - committed);
  };

  const tarps = toNum(meta.tarpaulinSheets);
  const gunny = toNum(meta.gunnyBags);
  const cropCovers = toNum(meta.cropCoverMaterial);
  // Every 4 gunny bags roughly serve as 1 curtain/sheet equivalent for windbreaks
  const effectiveSheets = Math.round((tarps + cropCovers + gunny * 0.25) * 10) / 10;

  return {
    dryStrawKg: toKg(meta.dryStraw),
    mulchKg: toKg(meta.mulch),
    coveringSheets: effectiveSheets,
    fodderKg: toKg(meta.dryFodder) + Math.round(toKg(meta.greenFodder) * 0.35),
    labourUnits: toNum(meta.labour),
    budgetInr: Math.round(toNum(meta.budget)),
  };
}
