import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Package,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { APP_IMAGES } from '../assets/imageRegistry';
import { ResilientImage } from './ResilientImage';
import type { BilingualText, LanguageCode, VisualGuideId } from '../types/khetkavach';

interface VisualGuidanceCardProps {
  guideId: VisualGuideId;
  language: LanguageCode;
  compact?: boolean;
}

interface GuideSpec {
  title: BilingualText;
  caption: BilingualText;
  whenWhere: BilingualText;
  photoSrc?: string;
  photoAlt?: string;
  doItems: BilingualText[];
  avoidItems: BilingualText[];
  materials: BilingualText[];
  howToLink?: {
    url: string;
    sourceLabel: BilingualText;
  };
}

const GUIDE_SPECS: Record<VisualGuideId, GuideSpec> = {
  calf_shelter: {
    title: {
      en: 'Calf & Weak Animal Draft-Free Corner Setup',
      hi: 'बछड़ा व कमज़ोर पशु के लिए हवा-रोधी सूखा कोना',
    },
    caption: {
      en: '10–15 cm dry straw bedding + windward jute/tarpaulin curtain with 20 cm upper air vent.',
      hi: '10–15 सेमी सूखा पुआल बिछावन + हवा की तरफ पर्दा + ऊपर से 20 सेमी ताज़ी हवा निकासी।',
    },
    whenWhere: {
      en: 'Set up inside the driest sheltered corner (north/west wall) before 5:00 PM on cold nights.',
      hi: 'ठंडी रातों में शाम 5 बजे से पहले बाड़े के सबसे सूखे उत्तर/पश्चिम कोने में तैयार करें।',
    },
    photoSrc: APP_IMAGES.calfWinterCorner,
    photoAlt: 'Young calf resting comfortably on clean dry straw bedding inside a sheltered corner with jute windbreak curtain',
    doItems: [
      {
        en: 'Keep 10–15 cm clean dry straw under the calf.',
        hi: 'बछड़े के नीचे 10–15 सेमी साफ़ सूखा पुआल बिछाएं।',
      },
      {
        en: 'Hang curtains on north/west windward side before 5 PM.',
        hi: 'शाम 5 बजे से पहले उत्तर/पश्चिम हवा की दिशा में पर्दा लगाएं।',
      },
      {
        en: 'Leave 20 cm gap at top for moisture & ammonia exit.',
        hi: 'नमी व गैस निकलने के लिए ऊपर 20 सेमी जगह खुली रखें।',
      },
    ],
    avoidItems: [
      {
        en: 'Never light wood, dung cakes, or open fire inside closed sheds.',
        hi: 'बंद पशुशाला में कभी लकड़ी, उपले या खुला धुआं न जलाएं।',
      },
      {
        en: 'Do not leave calves on wet concrete or damp floor.',
        hi: 'बछड़ों को गीले पक्के फर्श या कीचड़ पर न छोड़ें।',
      },
    ],
    materials: [
      { en: 'Dry straw bedding', hi: 'सूखा पुआल बिछावन' },
      { en: 'Jute gunny sacks / tarpaulin', hi: 'जूट के बोरे / तिरपाल' },
      { en: 'Twine & wooden pegs', hi: 'सुतली व खूंटियाँ' },
    ],
    howToLink: {
      url: 'https://ndri.res.in',
      sourceLabel: {
        en: 'ICAR-NDRI Dairy Management Portal',
        hi: 'ICAR-NDRI डेयरी प्रबंधन पोर्टल',
      },
    },
  },
  dairy_shelter: {
    title: {
      en: 'Dairy Cattle Shed Floor Insulation & Windbreak',
      hi: 'दुधारू पशुशाला फर्श बिछावन और हवा-रोधी पर्दा',
    },
    caption: {
      en: 'Drainage channel clean + dry straw over floor + dusk windbreak curtain with upper vent.',
      hi: 'साफ़ नाली + फर्श पर सूखा पुआल + शाम का पर्दा और ऊपरी हवा निकासी।',
    },
    whenWhere: {
      en: 'Lower windward curtains at dusk in the cattle shed; roll up during midday sunshine (10:30 AM–3 PM).',
      hi: 'पशुशाला में सूर्यास्त से पहले हवा की तरफ पर्दा गिराएं और दोपहर की धूप में खोलकर फर्श सुखाएं।',
    },
    photoSrc: APP_IMAGES.dairyCattleShelter,
    photoAlt: 'Dairy cows and buffaloes standing on dry straw bedding inside a ventilated Indian cattle shed with burlap curtains',
    doItems: [
      {
        en: 'Sweep urine drain dry before spreading straw.',
        hi: 'पुआल बिछाने से पहले नाली और फर्श को सूखा करें।',
      },
      {
        en: 'Lower windward curtains at dusk; roll up during midday sun.',
        hi: 'शाम को पर्दा गिराएं और दोपहर की धूप में खोल दें।',
      },
      {
        en: 'Provide lukewarm drinking water & clean roughage.',
        hi: 'हल्का गुनगुना पानी और साफ़ सूखा चारा दें।',
      },
    ],
    avoidItems: [
      {
        en: 'Never seal the shed airtight or light indoor smoke.',
        hi: 'बाड़े को पूरी तरह बंद न करें और अंदर आग या धुआं न जलाएं।',
      },
      {
        en: 'Never feed damp or mold-spotted bhusa.',
        hi: 'फफूंद लगा या सीला हुआ भूसा पशुओं को न खिलाएं।',
      },
    ],
    materials: [
      { en: 'Dry straw bedding', hi: 'सूखा पुआल बिछावन' },
      { en: 'Tarpaulin / gunny curtains', hi: 'तिरपाल या सिले हुए बोरे' },
      { en: 'Clean dry bhusa / fodder', hi: 'साफ़ सूखा भूसा / चारा' },
    ],
    howToLink: {
      url: 'https://cirb.res.in',
      sourceLabel: {
        en: 'ICAR-CIRB Buffalo Research Portal',
        hi: 'ICAR-CIRB भैंस अनुसंधान पोर्टल',
      },
    },
  },
  small_ruminant_shelter: {
    title: {
      en: 'Elevated Dry Bedding for Goats & Sheep',
      hi: 'बकरी व भेड़ के लिए ऊंचा सूखा बिछावन व बाड़ा',
    },
    caption: {
      en: 'Wooden slat/dry plank base + straw layer + windproof side wall.',
      hi: 'फर्श से ऊंचा तख्त/सूखा आधार + पुआल परत + हवा-रोधी दीवार।',
    },
    whenWhere: {
      en: 'Use inside goat/sheep pens overnight; wait until fog clears and dew dries before morning grazing.',
      hi: 'रात में बकरी/भेड़ के बाड़े में उपयोग करें; सुबह कोहरा छंटने व ओस सूखने के बाद ही चराने भेजें।',
    },
    photoSrc: APP_IMAGES.goatSheepShelter,
    photoAlt: 'Goats and kids sheltered on elevated wooden planks covered with dry straw inside a winter pen with burlap windbreak',
    doItems: [
      {
        en: 'Keep goats/kids off cold ground on dry slats or thick straw.',
        hi: 'बकरियों और मेमनों को ठंडी ज़मीन से ऊपर तख्त या मोटे पुआल पर रखें।',
      },
      {
        en: 'Wait until fog clears and dew dries before morning grazing.',
        hi: 'कोहरा छंटने और ओस सूखने के बाद ही सुबह चरने भेजें।',
      },
    ],
    avoidItems: [
      {
        en: 'Never tie kids outside in open chill winds.',
        hi: 'मेमनों को रात में खुले या ठंडी हवा वाले हिस्से में न बांधें।',
      },
      {
        en: 'Avoid overcrowded damp pens with no upper airflow.',
        hi: 'बिना हवा निकासी वाले गीले व भीड़भाड़ वाले बाड़े से बचें।',
      },
    ],
    materials: [
      { en: 'Wooden planks / dry straw', hi: 'सूखा तख्त / पुआल' },
      { en: 'Gunny sacking windbreak', hi: 'जूट के बोरे का पर्दा' },
    ],
    howToLink: {
      url: 'https://cirg.res.in',
      sourceLabel: {
        en: 'ICAR-CIRG Goat Research Portal',
        hi: 'ICAR-CIRG बकरी अनुसंधान पोर्टल',
      },
    },
  },
  poultry_shelter: {
    title: {
      en: 'Backyard Poultry Winter Coop & Dry Litter Setup',
      hi: 'मुर्गी बाड़े में सूखा भूसा व हवा-रोधी पर्दा',
    },
    caption: {
      en: '5–8 cm dry husk/straw litter + gunny curtain on coop mesh leaving 15 cm top vent.',
      hi: '5–8 सेमी सूखा धान का भूसा/पुआल बिछावन + जाली पर बोरे का पर्दा (ऊपर 15 सेमी हवा निकासी)।',
    },
    whenWhere: {
      en: 'On coop mesh walls facing wind before 5:00 PM; refresh damp litter around drinkers every morning.',
      hi: 'हवा वाली जाली पर शाम 5 बजे से पहले लगाएं; पानी के बर्तन के पास का गीला भूसा रोज़ सुबह बदलें।',
    },
    photoSrc: APP_IMAGES.poultryWinterShelter,
    photoAlt: 'Indian backyard poultry coop protected with burlap curtain and dry husk bedding',
    doItems: [
      {
        en: 'Keep 5–8 cm clean dry rice husk or chopped straw on coop floor.',
        hi: 'फर्श पर 5–8 सेमी साफ़ सूखा भूसा या कतरा पुआल बिछाएं।',
      },
      {
        en: 'Drop windward gunny curtains at 5:00 PM keeping top 15 cm open.',
        hi: 'शाम 5 बजे जाली पर जूट बोरे का पर्दा गिराएं, ऊपर से 15 सेमी हवा निकासी खुली रखें।',
      },
      {
        en: 'Remove damp litter around drinkers every morning and offer clean water.',
        hi: 'पानी के बर्तन के पास का गीला भूसा रोज़ सुबह बदलें और साफ़ पानी दें।',
      },
    ],
    avoidItems: [
      {
        en: 'Never light smoky coal or dung fire inside closed poultry sheds.',
        hi: 'बंद मुर्गी घर में कभी धुआं या अंगीठी न जलाएं—अमोनिया और धुआं घातक है।',
      },
      {
        en: 'Never leave young chicks directly on cold wet mud or concrete.',
        hi: 'चूज़ों को सीधे गीली मिट्टी या ठंडे पक्के फर्श पर न छोड़ें।',
      },
    ],
    materials: [
      { en: 'Dry rice husk / chopped straw', hi: 'सूखा धान का भूसा / कतरा पुआल' },
      { en: 'Gunny sacks / burlap curtains', hi: 'जूट बोरे / टाट का पर्दा' },
      { en: 'Clean raised drinkers & dry feed', hi: 'ऊंचे साफ़ पानी बर्तन व सूखा दाना' },
    ],
    howToLink: {
      url: 'https://cari.res.in',
      sourceLabel: {
        en: 'ICAR-CARI Avian Research Portal',
        hi: 'ICAR-CARI पक्षी अनुसंधान पोर्टल',
      },
    },
  },
  nursery_cover: {
    title: {
      en: 'Low-Tunnel Arch Frost Cover for Vegetable Nursery',
      hi: 'सब्ज़ी नर्सरी के लिए लो-टनल आर्क पाला सुरक्षा',
    },
    caption: {
      en: 'Flexible bamboo arches 45–60 cm above seedlings + translucent/jute cover anchored at soil edges.',
      hi: 'पौध से 45–60 सेमी ऊपर बांस की कमानियाँ + पन्नी/जूट कवर को किनारों पर मिट्टी से दबाएं।',
    },
    whenWhere: {
      en: 'Over open nursery beds before 5:00 PM; uncover both ends after 9:30 AM sun to prevent heat buildup.',
      hi: 'खुली नर्सरी क्यारियों पर शाम 5 बजे से पहले ढकें; सुबह 9:30 बजे धूप आने पर दोनों सिरे खोल दें।',
    },
    photoSrc: APP_IMAGES.nurseryLowTunnel,
    photoAlt: 'Low-tunnel bamboo arch plastic cover protecting Indian vegetable seedlings',
    doItems: [
      {
        en: 'Leave 15–20 cm air clearance so the sheet does not touch leaves.',
        hi: 'पन्नी या बोरा पत्तियों को न छुए, 15–20 सेमी ऊंचाई बनाए रखें।',
      },
      {
        en: 'Cover before 5:00 PM; uncover both ends after 9:30 AM sun.',
        hi: 'शाम 5 बजे से पहले ढकें और सुबह 9:30 बजे धूप आने पर सिरे खोल दें।',
      },
    ],
    avoidItems: [
      {
        en: 'Do not lay plastic flat directly on wet tender leaves.',
        hi: 'प्लास्टिक को सीधे गीली कोमल पत्तियों के ऊपर न बिछाएं।',
      },
      {
        en: 'Do not keep closed all day in sun—trapped heat scorches seedlings.',
        hi: 'तेज़ धूप में दिनभर बंद न रखें, अंदर की गर्मी से पौध झुलस सकती है।',
      },
    ],
    materials: [
      { en: 'Bamboo strips / flexible sticks', hi: 'बांस की पतली खपच्चियाँ' },
      { en: 'Translucent sheet / dry jute cloth', hi: 'पारदर्शी पन्नी या सूखा जूट कपड़ा' },
      { en: 'Soil clods / bricks to anchor edges', hi: 'किनारे दबाने हेतु मिट्टी या ईंट' },
    ],
    howToLink: {
      url: 'https://icar.org.in',
      sourceLabel: {
        en: 'ICAR Official Agricultural Portal',
        hi: 'ICAR आधिकारिक कृषि पोर्टल',
      },
    },
  },
  mustard_irrigation: {
    title: {
      en: 'Light Evening Furrow Moisture (When Irrigation Available)',
      hi: 'सिंचाई उपलब्ध होने पर शाम की हल्की नमी (पाला नियंत्रण)',
    },
    caption: {
      en: 'Shallow light watering in afternoon/early evening releases soil warmth overnight; never flood plots.',
      hi: 'दोपहर बाद/शाम से पहले हल्की सिंचाई मिट्टी की नमी से रात की ठंड कम करती है; खेत न भरें।',
    },
    whenWhere: {
      en: 'Between 3:00–5:30 PM on dry mustard/crop plots ONLY when irrigation is available and frost is forecast.',
      hi: 'पाला पूर्वानुमान व सिंचाई सुविधा होने पर ही सूखे खेतों में दोपहर 3 से शाम 5:30 बजे के बीच करें।',
    },
    photoSrc: APP_IMAGES.mustardWinterField,
    photoAlt: 'Flowering mustard field with light furrow irrigation and north-west stalk windbreak',
    doItems: [
      {
        en: 'Apply ONLY light moisture (2–3 cm wet depth) between 3:00–5:30 PM.',
        hi: 'सिर्फ हल्की सिंचाई (दोपहर 3 से शाम 5:30 बजे के बीच) करें।',
      },
      {
        en: 'Add windbreak border with dry stalks on north-west field edge.',
        hi: 'उत्तर-पश्चिम मेड़ पर सूखे डंठलों या पुआल की हवा-रोधी बाड़ लगाएं।',
      },
    ],
    avoidItems: [
      {
        en: 'Never flood-irrigate heavy clay soils during cold waves.',
        hi: 'शीतलहर में भारी मिट्टी वाले खेत में पानी भरकर जलभराव न करें।',
      },
      {
        en: 'Do not irrigate if irrigation is unavailable—use border windbreak instead.',
        hi: 'सिंचाई न होने पर मेड़ पर हवा-रोधी बाड़ व धुआं-रहित मल्चिंग अपनाएं।',
      },
    ],
    materials: [
      { en: 'Light furrow water (if available)', hi: 'हल्की सिंचाई (यदि उपलब्ध हो)' },
      { en: 'Dry mustard/pigeonpea stalks for border', hi: 'मेड़ के लिए सूखे डंठल' },
    ],
    howToLink: {
      url: 'https://imdagrimet.gov.in',
      sourceLabel: {
        en: 'IMD Agrimet / GKMS Advisories',
        hi: 'IMD एग्रीमेट / ग्रामीण कृषि मौसम सेवा',
      },
    },
  },
  potato_ridge_mulch: {
    title: {
      en: 'Raised Ridge Earthing-Up & Straw Mulch',
      hi: 'आलू की मेड़ों पर मिट्टी चढ़ाना व पुआल मल्चिंग',
    },
    caption: {
      en: 'Keep tubers covered with 12–15 cm ridge soil + 5 cm dry straw mulch along ridge shoulders.',
      hi: 'कंदों पर 12–15 सेमी ऊंची मेड़ मिट्टी + किनारों पर 5 सेमी सूखे पुआल की मल्च।',
    },
    whenWhere: {
      en: 'Along outer cold-exposed potato rows before peak night chill; inspect exposed ridges in daytime.',
      hi: 'रात की अधिक ठंड से पहले बाहरी आलू की मेड़ों पर दिन में मिट्टी चढ़ाएं व सूखा पुआल बिछाएं।',
    },
    photoSrc: APP_IMAGES.potatoRidgeMulch,
    photoAlt: 'Raised potato crop ridges insulated with dry paddy straw mulch in a northern Indian winter field',
    doItems: [
      {
        en: 'Check ridges and pull soil gently over any exposed tubers.',
        hi: 'खुले कंदों पर सावधानी से भुरभुरी मिट्टी चढ़ाकर ढक दें।',
      },
      {
        en: 'Place thin 4–5 cm straw mulch along outer cold-exposed rows.',
        hi: 'ठंडी हवा वाली बाहरी क्यारियों पर 4–5 सेमी सूखा पुआल बिछाएं।',
      },
    ],
    avoidItems: [
      {
        en: 'Do not overwater potato furrows during high-humidity fog.',
        hi: 'घने कोहरे व अधिक नमी में आलू की नालियों में अतिरिक्त पानी न भरें।',
      },
      {
        en: 'Do not bury growing green shoots completely under thick mulch.',
        hi: 'बढ़ती हुई हरी पत्तियों को मोटी मल्च से पूरी तरह न दबाएं।',
      },
    ],
    materials: [
      { en: 'Dry paddy straw / leaf mulch', hi: 'सूखा पुआल / सूखी पत्तियां' },
      { en: 'Hand hoe (Kudali) for earthing-up', hi: 'मिट्टी चढ़ाने हेतु कुदाली' },
    ],
    howToLink: {
      url: 'https://icar.org.in',
      sourceLabel: {
        en: 'ICAR Official Agricultural Portal',
        hi: 'ICAR आधिकारिक कृषि पोर्टल',
      },
    },
  },
  wheat_winter_care: {
    title: {
      en: 'Wheat Winter Care & Resource Conservation',
      hi: 'गेहूँ की शीत सुरक्षा व संसाधन बचत',
    },
    caption: {
      en: 'Healthy wheat tolerates mild frost; inspect drainage and save straw & sheets for calves and nurseries.',
      hi: 'गेहूँ हल्का पाला सह सकता है; जल निकासी देखें और पुआल-तिरपाल बछड़ों व नर्सरी के लिए बचाएं।',
    },
    whenWhere: {
      en: 'Check low-lying field corners after rain or irrigation during winter mornings; keep drains open.',
      hi: 'बारिश या सिंचाई के बाद खेत के निचले कोनों की सुबह जांच करें और निकास नाली खुली रखें।',
    },
    photoSrc: APP_IMAGES.wheatDrainageField,
    photoAlt: 'Healthy winter wheat plot with clear narrow drainage channels preventing waterlogging in cool morning light',
    doItems: [
      {
        en: 'Avoid evening water stagnation in low-lying wheat pockets.',
        hi: 'निचली क्यारियों में रात को पानी जमा न होने दें।',
      },
      {
        en: 'Prioritize straw and sheets for nurseries & young livestock.',
        hi: 'पुआल और तिरपाल पहले नर्सरी व छोटे पशुओं के लिए उपयोग करें।',
      },
    ],
    avoidItems: [
      {
        en: 'Do not spend scarce tarpaulins or straw covering mature wheat fields.',
        hi: 'सीमित तिरपाल या पुआल को सामान्य गेहूँ के खेत पर खर्च न करें।',
      },
    ],
    materials: [
      { en: 'Spade to clear low drainage cuts', hi: 'जल निकासी साफ़ करने हेतु फावड़ा' },
    ],
    howToLink: {
      url: 'https://imdagrimet.gov.in',
      sourceLabel: {
        en: 'IMD Agrimet / GKMS Advisories',
        hi: 'IMD एग्रीमेट / ग्रामीण कृषि मौसम सेवा',
      },
    },
  },
  pulse_frost_care: {
    title: {
      en: 'Gram / Lentil / Pea Pod-Stage Frost Precaution',
      hi: 'चना / मसूर / मटर की फली अवस्था पर पाला बचाव',
    },
    caption: {
      en: 'Protect windward field boundary + light pre-frost moisture only when soil is dry and irrigation exists.',
      hi: 'हवा वाली मेड़ पर सूखे डंठलों की बाड़ + सूखी मिट्टी व सिंचाई होने पर ही हल्की नमी।',
    },
    whenWhere: {
      en: 'Erect stalk barrier along north-west boundary before dusk during flowering/pod formation.',
      hi: 'फूल व फली बनते समय शाम से पहले खेत की उत्तर-पश्चिम मेड़ पर सूखे डंठलों की आड़ लगाएं।',
    },
    photoSrc: APP_IMAGES.pulseWindbreakField,
    photoAlt: 'Pulse crop field protected along its north-west boundary by a rustic dry-stalk windbreak screen',
    doItems: [
      {
        en: 'Erect north-west windbreak barriers using dry crop stalks along field borders.',
        hi: 'उत्तर-पश्चिम मेड़ पर सूखे डंठलों से हवा-रोधी आड़ बनाएं।',
      },
      {
        en: 'Inspect pods next morning and record leaf/pod condition.',
        hi: 'अगली सुबह पत्तियों और फलियों की स्थिति जांचकर दर्ज करें।',
      },
    ],
    avoidItems: [
      {
        en: 'Never over-irrigate pulses—standing water damages roots.',
        hi: 'दलहन फसलों में जलभराव बिल्कुल न करें, जड़ें खराब हो सकती हैं।',
      },
    ],
    materials: [
      { en: 'Dry crop stalks / boundary mulch', hi: 'सूखे डंठल / मेड़ मल्च' },
    ],
    howToLink: {
      url: 'https://imdagrimet.gov.in',
      sourceLabel: {
        en: 'IMD Agrimet / GKMS Advisories',
        hi: 'IMD एग्रीमेट / ग्रामीण कृषि मौसम सेवा',
      },
    },
  },
  fog_inspection: {
    title: {
      en: 'Persistent Fog Monitoring & Dry Ventilation',
      hi: 'लगातार कोहरे में फसल निरीक्षण व सूखी हवा निकासी',
    },
    caption: {
      en: 'Keep shed litter dry, prevent moisture stagnation on leaves, and watch closely after sunrise.',
      hi: 'बाड़े का बिछावन सूखा रखें, अतिरिक्त नमी न जमने दें और सुबह पत्तियों की जांच करें।',
    },
    whenWhere: {
      en: 'Walk crop edges and livestock pens right after morning fog begins lifting (8:30–10:30 AM).',
      hi: 'कोहरा छंटना शुरू होने पर सुबह 8:30 से 10:30 बजे के बीच खेत की मेड़ व पशुशाला का निरीक्षण करें।',
    },
    photoSrc: APP_IMAGES.aboutRuralFieldMist,
    photoAlt: 'Foggy morning over rural Indian winter crops',
    doItems: [
      {
        en: 'Inspect undersides of potato & vegetable leaves once morning fog lifts.',
        hi: 'सुबह कोहरा छंटने के बाद आलू व सब्ज़ी की पत्तियों की निचली सतह जांचें।',
      },
      {
        en: 'Refresh damp livestock bedding daily during multi-day fog.',
        hi: 'लगातार कोहरे में पशुओं का गीला बिछावन रोज़ बदलें।',
      },
    ],
    avoidItems: [
      {
        en: 'Do not irrigate crops during heavy foggy, humid days.',
        hi: 'घने कोहरे और अधिक नमी वाले दिनों में अनावश्यक सिंचाई न करें।',
      },
    ],
    materials: [
      { en: 'Dry replacement straw', hi: 'बदलने हेतु सूखा पुआल' },
    ],
    howToLink: {
      url: 'https://imdagrimet.gov.in',
      sourceLabel: {
        en: 'IMD Agrimet / GKMS Advisories',
        hi: 'IMD एग्रीमेट / ग्रामीण कृषि मौसम सेवा',
      },
    },
  },
};

const DiagramSvg: React.FC<{ guideId: VisualGuideId; lang: LanguageCode }> = ({ guideId, lang }) => {
  const isHi = lang === 'hi';

  if (guideId === 'poultry_shelter') {
    return (
      <svg
        viewBox="0 0 420 195"
        className="w-full h-auto rounded-lg bg-[#FAF7F0] border border-[#183D2B]/15"
        role="img"
        aria-label={isHi ? 'मुर्गी बाड़ा शीत सुरक्षा आरेख' : 'Poultry coop winter protection diagram'}
      >
        <path d="M12 72 L46 72 M38 66 L46 72 L38 78" stroke="#183D2B" strokeWidth="2.2" fill="none" />
        <text x="8" y="56" fontSize="11" fontWeight="700" fill="#183D2B">
          {isHi ? 'ठंडी हवा' : 'Cold Draft'}
        </text>
        <polygon points="56,42 252,22 256,30 58,50" fill="#183D2B" />
        <rect x="242" y="28" width="12" height="130" fill="#183D2B" />
        <rect x="48" y="158" width="220" height="12" fill="#183D2B" opacity="0.2" />
        <rect x="56" y="48" width="10" height="18" fill="none" stroke="#E8A72E" strokeWidth="1.8" strokeDasharray="3 2" />
        <text x="72" y="59" fontSize="11" fontWeight="700" fill="#183D2B">
          {isHi ? '15 सेमी ऊपरी हवा निकासी' : '15 cm Top Air Vent'}
        </text>
        <rect x="56" y="68" width="10" height="88" rx="2" fill="#E8A72E" stroke="#183D2B" strokeWidth="1.5" />
        <text x="72" y="92" fontSize="11" fontWeight="600" fill="#183D2B">
          {isHi ? 'जाली पर बोरे का पर्दा' : 'Gunny Sack Curtain'}
        </text>
        <rect x="70" y="143" width="168" height="15" rx="3" fill="#E8A72E" opacity="0.55" stroke="#183D2B" strokeWidth="1.2" />
        <text x="80" y="135" fontSize="11" fontWeight="700" fill="#183D2B">
          {isHi ? '5–8 सेमी सूखा भूसा / पुआल' : '5–8 cm Dry Husk Litter'}
        </text>
        {[125, 165, 200].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy="124" rx="10" ry="7" fill="#183D2B" />
            <circle cx={cx + 8} cy="116" r="4" fill="#183D2B" />
          </g>
        ))}
        <rect x="268" y="30" width="144" height="138" rx="8" fill="#F5F0E6" stroke="#183D2B" strokeOpacity="0.25" />
        <text x="278" y="52" fontSize="11.5" fontWeight="700" fill="#183D2B">
          {isHi ? 'पोल्ट्री सुरक्षा नियम' : 'Poultry Safety'}
        </text>
        <text x="278" y="78" fontSize="10.2" fontWeight="700" fill="#183D2B">
          {isHi ? '✗ बंद में धुआं नहीं' : '✗ NO indoor smoke'}
        </text>
        <text x="278" y="104" fontSize="10.2" fontWeight="600" fill="#183D2B">
          {isHi ? '✓ गीला भूसा बदलें' : '✓ Replace wet litter'}
        </text>
        <text x="278" y="128" fontSize="10.2" fontWeight="600" fill="#183D2B">
          {isHi ? '✓ गुनगुना पानी' : '✓ Warm clean water'}
        </text>
      </svg>
    );
  }

  if (guideId === 'calf_shelter' || guideId === 'dairy_shelter' || guideId === 'small_ruminant_shelter') {
    return (
      <svg
        viewBox="0 0 420 195"
        className="w-full h-auto rounded-lg bg-[#FAF7F0] border border-[#183D2B]/15"
        role="img"
        aria-label={isHi ? 'पशुशाला शीत सुरक्षा आरेख' : 'Livestock shelter winter protection diagram'}
      >
        <path d="M12 72 L46 72 M38 66 L46 72 L38 78" stroke="#183D2B" strokeWidth="2.2" fill="none" />
        <path d="M12 104 L46 104 M38 98 L46 104 L38 110" stroke="#183D2B" strokeWidth="2.2" fill="none" />
        <text x="8" y="56" fontSize="11" fontWeight="700" fill="#183D2B">
          {isHi ? 'ठंडी हवा' : 'Cold Wind'}
        </text>
        <polygon points="56,42 252,22 256,30 58,50" fill="#183D2B" />
        <rect x="242" y="28" width="12" height="130" fill="#183D2B" />
        <rect x="48" y="158" width="220" height="12" fill="#183D2B" opacity="0.2" />
        <rect x="56" y="48" width="10" height="22" fill="none" stroke="#E8A72E" strokeWidth="1.8" strokeDasharray="3 2" />
        <text x="74" y="59" fontSize="11" fontWeight="700" fill="#183D2B">
          {isHi ? '20 सेमी हवा निकासी (खुला)' : '20 cm Upper Air Vent'}
        </text>
        <rect x="56" y="72" width="10" height="84" rx="2" fill="#E8A72E" stroke="#183D2B" strokeWidth="1.5" />
        <text x="74" y="96" fontSize="11" fontWeight="600" fill="#183D2B">
          {isHi ? 'तिरपाल / बोरे का पर्दा' : 'Jute / Tarpaulin Curtain'}
        </text>
        <rect x="70" y="140" width="168" height="18" rx="3" fill="#E8A72E" opacity="0.55" stroke="#183D2B" strokeWidth="1.2" />
        <path d="M80 149 L98 144 M112 152 L134 145 M150 150 L174 145 M192 151 L220 145" stroke="#183D2B" strokeWidth="1.3" />
        <text x="88" y="133" fontSize="11" fontWeight="700" fill="#183D2B">
          {guideId === 'small_ruminant_shelter'
            ? isHi
              ? 'ऊंचा तख्त + सूखा पुआल'
              : 'Elevated Planks + Straw'
            : isHi
            ? '10–15 सेमी सूखा पुआल'
            : '10–15 cm Dry Straw'}
        </text>
        <ellipse cx="176" cy="116" rx="26" ry="15" fill="#183D2B" opacity="0.85" />
        <circle cx="206" cy="106" r="8" fill="#183D2B" opacity="0.85" />
        <rect x="157" y="128" width="5" height="13" fill="#183D2B" opacity="0.85" />
        <rect x="188" y="128" width="5" height="13" fill="#183D2B" opacity="0.85" />
        <rect x="268" y="30" width="144" height="138" rx="8" fill="#F5F0E6" stroke="#183D2B" strokeOpacity="0.25" />
        <text x="278" y="52" fontSize="11.5" fontWeight="700" fill="#183D2B">
          {isHi ? 'सुरक्षा नियम' : 'Safety Rule'}
        </text>
        <circle cx="290" cy="78" r="9" fill="#E8A72E" opacity="0.35" stroke="#183D2B" strokeWidth="1.5" />
        <path d="M285 73 L295 83 M295 73 L285 83" stroke="#183D2B" strokeWidth="2" />
        <text x="304" y="76" fontSize="10.2" fontWeight="700" fill="#183D2B">
          {isHi ? 'अंदर आग/धुआं' : 'NO Indoor Fire'}
        </text>
        <text x="304" y="89" fontSize="10" fill="#183D2B">
          {isHi ? 'न जलाएं' : 'or Smoke Inside'}
        </text>
        <text x="278" y="118" fontSize="10.2" fontWeight="600" fill="#183D2B">
          {isHi ? '✓ गुनगुना पानी दें' : '✓ Lukewarm water'}
        </text>
        <text x="278" y="138" fontSize="10.2" fontWeight="600" fill="#183D2B">
          {isHi ? '✓ गीला पुआल हटाएं' : '✓ Replace wet straw'}
        </text>
        <text x="278" y="158" fontSize="10.2" fontWeight="600" fill="#183D2B">
          {isHi ? '✓ 5 PM से पहले तैयार' : '✓ Setup before 5 PM'}
        </text>
      </svg>
    );
  }

  if (guideId === 'nursery_cover') {
    return (
      <svg
        viewBox="0 0 420 195"
        className="w-full h-auto rounded-lg bg-[#FAF7F0] border border-[#183D2B]/15"
        role="img"
        aria-label={isHi ? 'सब्ज़ी नर्सरी लो-टनल आर्क आरेख' : 'Vegetable nursery low-tunnel arch diagram'}
      >
        <rect x="24" y="148" width="232" height="22" rx="4" fill="#183D2B" opacity="0.22" />
        {[68, 96, 124, 152, 180, 208].map((x) => (
          <g key={x}>
            <line x1={x} y1="148" x2={x} y2="128" stroke="#183D2B" strokeWidth="2.5" />
            <ellipse cx={x - 5} cy="126" rx="5" ry="3" fill="#23543C" />
            <ellipse cx={x + 5} cy="126" rx="5" ry="3" fill="#23543C" />
          </g>
        ))}
        <path
          d="M42 148 Q138 38 234 148"
          fill="#E8A72E"
          fillOpacity="0.16"
          stroke="#183D2B"
          strokeWidth="3"
        />
        <path
          d="M34 150 Q138 26 242 150"
          fill="none"
          stroke="#E8A72E"
          strokeWidth="3.5"
          strokeDasharray="6 3"
        />
        <rect x="26" y="142" width="16" height="10" rx="2" fill="#183D2B" />
        <rect x="234" y="142" width="16" height="10" rx="2" fill="#183D2B" />
        <line x1="138" y1="86" x2="138" y2="120" stroke="#183D2B" strokeWidth="1.5" strokeDasharray="3 2" />
        <text x="80" y="75" fontSize="11" fontWeight="700" fill="#183D2B">
          {isHi ? 'पौध से 20 सेमी ऊंचा आर्क' : '20 cm Gap Above Leaves'}
        </text>
        <text x="20" y="185" fontSize="10.5" fontWeight="600" fill="#183D2B">
          {isHi ? 'किनारों पर मिट्टी से दबाएं' : 'Anchor sheet edges with soil'}
        </text>
        <rect x="264" y="24" width="148" height="148" rx="8" fill="#F5F0E6" stroke="#183D2B" strokeOpacity="0.25" />
        <text x="274" y="46" fontSize="11.5" fontWeight="700" fill="#183D2B">
          {isHi ? 'कब ढकें और खोलें' : 'Cover Timing'}
        </text>
        <text x="274" y="68" fontSize="10.2" fontWeight="600" fill="#183D2B">
          {isHi ? '✓ शाम 5 बजे से पहले' : '✓ Cover before 5 PM'}
        </text>
        <text x="274" y="90" fontSize="10.2" fontWeight="600" fill="#183D2B">
          {isHi ? '✓ सुबह 9:30 बजे खोलें' : '✓ Open at 9:30 AM'}
        </text>
        <text x="274" y="118" fontSize="10" fontWeight="700" fill="#183D2B">
          {isHi ? '✗ पत्तियों पर पन्नी नहीं' : '✗ Keep off leaves'}
        </text>
        <text x="274" y="144" fontSize="10" fontWeight="700" fill="#183D2B">
          {isHi ? '✗ दिनभर बंद न रखें' : '✗ Don’t trap midday heat'}
        </text>
      </svg>
    );
  }

  if (guideId === 'potato_ridge_mulch') {
    return (
      <svg
        viewBox="0 0 420 195"
        className="w-full h-auto rounded-lg bg-[#FAF7F0] border border-[#183D2B]/15"
        role="img"
        aria-label={isHi ? 'आलू मेड़ मिट्टी और पुआल मल्च आरेख' : 'Potato raised ridge and straw mulch diagram'}
      >
        <path d="M24 156 L58 98 L108 98 L142 156 L176 98 L226 98 L260 156 Z" fill="#183D2B" opacity="0.22" stroke="#183D2B" strokeWidth="1.5" />
        <ellipse cx="83" cy="134" rx="14" ry="9" fill="#E8A72E" stroke="#183D2B" strokeWidth="1.2" />
        <ellipse cx="201" cy="134" rx="14" ry="9" fill="#E8A72E" stroke="#183D2B" strokeWidth="1.2" />
        <line x1="83" y1="98" x2="83" y2="62" stroke="#183D2B" strokeWidth="3" />
        <ellipse cx="73" cy="64" rx="9" ry="5" fill="#23543C" />
        <ellipse cx="93" cy="64" rx="9" ry="5" fill="#23543C" />
        <line x1="201" y1="98" x2="201" y2="62" stroke="#183D2B" strokeWidth="3" />
        <ellipse cx="191" cy="64" rx="9" ry="5" fill="#23543C" />
        <ellipse cx="211" cy="64" rx="9" ry="5" fill="#23543C" />
        <path d="M54 96 L112 96 M172 96 L230 96" stroke="#E8A72E" strokeWidth="6" strokeDasharray="8 3" />
        <text x="42" y="42" fontSize="11" fontWeight="700" fill="#183D2B">
          {isHi ? 'मेड़ पर 5 सेमी सूखा पुआल मल्च' : '5 cm Dry Straw Mulch'}
        </text>
        <text x="36" y="178" fontSize="10.5" fontWeight="600" fill="#183D2B">
          {isHi ? 'कंदों के ऊपर 12–15 सेमी मिट्टी रखें' : 'Keep 12–15 cm soil over tubers'}
        </text>
        <rect x="268" y="28" width="144" height="136" rx="8" fill="#F5F0E6" stroke="#183D2B" strokeOpacity="0.25" />
        <text x="278" y="50" fontSize="11.5" fontWeight="700" fill="#183D2B">
          {isHi ? 'मुख्य सावधानियाँ' : 'Key Checks'}
        </text>
        <text x="278" y="76" fontSize="10.2" fontWeight="600" fill="#183D2B">
          {isHi ? '✓ खुले कंद ढकें' : '✓ Cover exposed tubers'}
        </text>
        <text x="278" y="100" fontSize="10.2" fontWeight="600" fill="#183D2B">
          {isHi ? '✓ बाहरी क्यारी पहले' : '✓ Cold-side rows first'}
        </text>
        <text x="278" y="128" fontSize="10.2" fontWeight="700" fill="#183D2B">
          {isHi ? '✗ कोहरे में जलभराव नहीं' : '✗ No furrow flooding'}
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 420 195"
      className="w-full h-auto rounded-lg bg-[#FAF7F0] border border-[#183D2B]/15"
      role="img"
      aria-label={isHi ? 'खेत सीमा व हल्की नमी सुरक्षा आरेख' : 'Field boundary windbreak and moisture schematic'}
    >
      <path d="M12 64 L44 64 M36 58 L44 64 L36 70" stroke="#183D2B" strokeWidth="2.2" fill="none" />
      <text x="8" y="48" fontSize="10.5" fontWeight="700" fill="#183D2B">
        {isHi ? 'ठंडी हवा' : 'NW Draft'}
      </text>
      <rect x="52" y="46" width="12" height="106" rx="3" fill="#E8A72E" stroke="#183D2B" strokeWidth="1.5" />
      <text x="42" y="34" fontSize="10.5" fontWeight="700" fill="#183D2B">
        {isHi ? 'मेड़ बाड़ (सूखे डंठल)' : 'Border Stalk Windbreak'}
      </text>
      <rect x="64" y="142" width="194" height="18" rx="3" fill="#183D2B" opacity="0.2" />
      {guideId === 'mustard_irrigation' && (
        <rect x="74" y="142" width="174" height="6" fill="#23543C" opacity="0.45" />
      )}
      {[88, 128, 168, 208].map((x) => (
        <g key={x}>
          <line x1={x} y1="142" x2={x} y2="86" stroke="#183D2B" strokeWidth="2.5" />
          <circle cx={x} cy="80" r="6" fill={guideId === 'mustard_irrigation' ? '#E8A72E' : '#23543C'} />
          <circle cx={x - 6} cy="92" r="4" fill={guideId === 'mustard_irrigation' ? '#E8A72E' : '#23543C'} />
          <circle cx={x + 6} cy="92" r="4" fill={guideId === 'mustard_irrigation' ? '#E8A72E' : '#23543C'} />
        </g>
      ))}
      <text x="68" y="178" fontSize="10.2" fontWeight="600" fill="#183D2B">
        {guideId === 'mustard_irrigation'
          ? isHi
            ? 'सिंचाई उपलब्ध होने पर ही हल्की शाम नमी'
            : 'Light dusk moisture ONLY if irrigation exists'
          : isHi
          ? 'जलभराव रोकें और सुबह पत्तियाँ जांचें'
          : 'Prevent waterlogging & check at dawn'}
      </text>
      <rect x="268" y="28" width="144" height="136" rx="8" fill="#F5F0E6" stroke="#183D2B" strokeOpacity="0.25" />
      <text x="278" y="50" fontSize="11.5" fontWeight="700" fill="#183D2B">
        {isHi ? 'खेत कार्रवाई' : 'Field Action'}
      </text>
      <text x="278" y="76" fontSize="10.2" fontWeight="600" fill="#183D2B">
        {isHi ? '✓ बाहरी मेड़ सुरक्षित' : '✓ Shield cold border'}
      </text>
      <text x="278" y="100" fontSize="10.2" fontWeight="600" fill="#183D2B">
        {isHi ? '✓ सुबह पाला जांच' : '✓ Morning leaf check'}
      </text>
      <text x="278" y="128" fontSize="10.2" fontWeight="700" fill="#183D2B">
        {isHi ? '✗ खेत में पानी न भरें' : '✗ Never flood field'}
      </text>
    </svg>
  );
};

export const VisualGuidanceCard: React.FC<VisualGuidanceCardProps> = ({
  guideId,
  language,
  compact = false,
}) => {
  const isHi = language === 'hi';
  const spec = GUIDE_SPECS[guideId] ?? GUIDE_SPECS.nursery_cover;
  const [speaking, setSpeaking] = useState(false);

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (canSpeak) window.speechSynthesis.cancel();
    };
  }, [canSpeak, guideId]);

  const handleSpeakGuide = () => {
    if (!canSpeak) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const textParts = [
      isHi ? spec.title.hi : spec.title.en,
      isHi ? spec.caption.hi : spec.caption.en,
      ...spec.doItems.map((i) => (isHi ? i.hi : i.en)),
    ];
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textParts.join('. '));
    utterance.lang = isHi ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="rounded-xl border border-[#183D2B]/15 bg-[#F5F0E6] p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#183D2B]/10 pb-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-[#183D2B]/70">
            {isHi ? 'दृश्य कृषि मार्गदर्शन' : 'Visual Agricultural Guidance'}
          </p>
          <h5 className="font-display text-lg sm:text-xl font-bold text-[#183D2B] mt-0.5">
            {isHi ? spec.title.hi : spec.title.en}
          </h5>
          <p className="mt-1 text-base text-[#183D2B]/80 leading-relaxed">
            {isHi ? spec.caption.hi : spec.caption.en}
          </p>
        </div>
        {(canSpeak || spec.howToLink) && (
          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
            {canSpeak && (
              <button
                type="button"
                onClick={handleSpeakGuide}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#183D2B]/25 bg-[#FAF7F0] px-4 py-2 text-sm font-bold text-[#183D2B] hover:border-[#E8A72E]"
              >
                {speaking ? (
                  <>
                    <Square className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                    <span>{isHi ? 'रोकें' : 'Stop'}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-[#E8A72E]" aria-hidden="true" />
                    <span>{isHi ? 'निर्देश सुनें' : 'Listen'}</span>
                  </>
                )}
              </button>
            )}
            {spec.howToLink && (
              <a
                href={spec.howToLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-[#183D2B] px-4 py-2 text-sm font-bold text-[#F5F0E6] hover:bg-[#23543C] transition-colors whitespace-nowrap"
              >
                <span>{isHi ? 'देखें कैसे करें →' : 'See How It Works →'}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#E8A72E]" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Schematic Diagram + Bundled Real Photography */}
      <div
        className={`grid grid-cols-1 ${spec.photoSrc && !compact ? 'md:grid-cols-12' : ''} gap-4 items-stretch`}
      >
        <div className={spec.photoSrc && !compact ? 'md:col-span-7 lg:col-span-8' : ''}>
          <DiagramSvg guideId={guideId} lang={language} />
        </div>
        {spec.photoSrc && !compact && (
          <div className="md:col-span-5 lg:col-span-4 flex flex-col rounded-lg overflow-hidden border border-[#183D2B]/15 bg-[#FAF7F0]">
            <ResilientImage
              src={spec.photoSrc}
              alt={spec.photoAlt || spec.title.en}
              fallbackTitle={isHi ? spec.title.hi : spec.title.en}
              loading="lazy"
              className="w-full aspect-[4/3] object-cover"
            />
            <p className="p-3 text-sm leading-snug text-[#183D2B]/85">
              {isHi ? spec.caption.hi : spec.caption.en}
            </p>
          </div>
        )}
      </div>

      {/* When & Where Practical Band */}
      <div className="rounded-lg border border-[#183D2B]/12 bg-[#FAF7F0] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <p className="text-sm sm:text-base text-[#183D2B]/90 flex items-start gap-2">
          <Clock className="w-4 h-4 text-[#E8A72E] shrink-0 mt-1" aria-hidden="true" />
          <span>
            <strong className="text-[#183D2B]">
              {isHi ? 'कब और कहाँ करें:' : 'When & Where:'}
            </strong>{' '}
            {isHi ? spec.whenWhere.hi : spec.whenWhere.en}
          </span>
        </p>
        {spec.howToLink && (
          <a
            href={spec.howToLink.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-bold text-[#183D2B] underline underline-offset-4 hover:text-[#23543C] inline-flex items-center gap-1 shrink-0"
          >
            <span>{isHi ? spec.howToLink.sourceLabel.hi : spec.howToLink.sourceLabel.en}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Do / Avoid / Materials 3-column Key */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-base">
        <div className="rounded-lg border border-[#183D2B]/12 bg-[#FAF7F0] p-4 space-y-2">
          <p className="font-bold text-[#183D2B] inline-flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#183D2B] shrink-0" aria-hidden="true" />
            <span>{isHi ? 'क्या करें' : 'What To Do'}</span>
          </p>
          <ul className="space-y-1.5 text-sm sm:text-base text-[#183D2B]/90 leading-relaxed">
            {spec.doItems.map((item) => (
              <li key={item.en}>• {isHi ? item.hi : item.en}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-[#E8A72E]/50 bg-[#E8A72E]/15 p-4 space-y-2">
          <p className="font-bold text-[#183D2B] inline-flex items-center gap-2">
            <XCircle className="w-5 h-5 text-[#183D2B] shrink-0" aria-hidden="true" />
            <span>{isHi ? 'सुरक्षा नियम / क्या न करें' : 'Safety Rules / Avoid'}</span>
          </p>
          <ul className="space-y-1.5 text-sm sm:text-base text-[#183D2B]/95 leading-relaxed">
            {spec.avoidItems.map((item) => (
              <li key={item.en}>• {isHi ? item.hi : item.en}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-[#183D2B]/12 bg-[#FAF7F0] p-4 space-y-2">
          <p className="font-bold text-[#183D2B] inline-flex items-center gap-2">
            <Package className="w-5 h-5 text-[#E8A72E] shrink-0" aria-hidden="true" />
            <span>{isHi ? 'आवश्यक सामग्री' : 'Materials Needed'}</span>
          </p>
          <ul className="space-y-1.5 text-sm sm:text-base text-[#183D2B]/90 leading-relaxed">
            {spec.materials.map((item) => (
              <li key={item.en}>• {isHi ? item.hi : item.en}</li>
            ))}
          </ul>
        </div>
      </div>

      <p className="text-sm text-[#183D2B]/75 inline-flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-[#E8A72E] shrink-0 mt-1" aria-hidden="true" />
        <span>
          {isHi
            ? 'चित्र केवल व्यावहारिक तैयारी के लिए है; सटीक मात्रा आपके खेत के अनुसार ऊपर योजना कार्ड में दिखाई गई है। किसी आपात स्थिति में स्थानीय कृषि विज्ञान केंद्र (KVK) या पशु चिकित्सक की सलाह लें।'
            : 'Visual guide illustrates practical winter setup; exact material quantities are calculated for your farm inside the plan card above. Consult your local KVK or veterinarian for emergencies.'}
        </span>
      </p>
    </div>
  );
};
