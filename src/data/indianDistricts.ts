export interface IndianDistrictPreset {
  name: string;
  hiName: string;
  lat: number;
  lon: number;
}

export const STATE_DISTRICT_DIRECTORY: Record<string, IndianDistrictPreset[]> = {
  'Uttar Pradesh': [
    { name: 'Barabanki', hiName: 'बाराबंकी', lat: 26.9238, lon: 81.1924 },
    { name: 'Lucknow', hiName: 'लखनऊ', lat: 26.8467, lon: 80.9462 },
    { name: 'Varanasi', hiName: 'वाराणसी', lat: 25.3176, lon: 82.9739 },
    { name: 'Ayodhya', hiName: 'अयोध्या', lat: 26.7922, lon: 82.1998 },
    { name: 'Prayagraj', hiName: 'प्रयागराज', lat: 25.4358, lon: 81.8463 },
    { name: 'Kanpur Nagar', hiName: 'कानपुर नगर', lat: 26.4499, lon: 80.3319 },
    { name: 'Gorakhpur', hiName: 'गोरखपुर', lat: 26.7606, lon: 83.3732 },
    { name: 'Meerut', hiName: 'मेरठ', lat: 28.9845, lon: 77.7064 },
    { name: 'Agra', hiName: 'आगरा', lat: 27.1767, lon: 78.0081 },
    { name: 'Sitapur', hiName: 'सीतापुर', lat: 27.5619, lon: 80.6826 },
    { name: 'Hardoi', hiName: 'हरदोई', lat: 27.3959, lon: 80.1312 },
    { name: 'Jhansi', hiName: 'झांसी', lat: 25.4484, lon: 78.5685 },
  ],
  Bihar: [
    { name: 'Patna', hiName: 'पटना', lat: 25.5941, lon: 85.1376 },
    { name: 'Muzaffarpur', hiName: 'मुजफ्फरपुर', lat: 26.1209, lon: 85.3647 },
    { name: 'Gaya', hiName: 'गया', lat: 24.7914, lon: 85.0002 },
    { name: 'Darbhanga', hiName: 'दरभंगा', lat: 26.1542, lon: 85.8918 },
    { name: 'Bhagalpur', hiName: 'भागलपुर', lat: 25.2425, lon: 86.9842 },
    { name: 'Samastipur', hiName: 'समस्तीपुर', lat: 25.8629, lon: 85.781 },
    { name: 'Purnia', hiName: 'पूर्णिया', lat: 25.7771, lon: 87.4753 },
  ],
  Haryana: [
    { name: 'Karnal', hiName: 'करनाल', lat: 29.6857, lon: 76.9905 },
    { name: 'Hisar', hiName: 'हिसार', lat: 29.1492, lon: 75.7217 },
    { name: 'Kurukshetra', hiName: 'कुरुक्षेत्र', lat: 29.9695, lon: 76.8783 },
    { name: 'Rohtak', hiName: 'रोहतक', lat: 28.8955, lon: 76.6066 },
    { name: 'Sirsa', hiName: 'सिरसा', lat: 29.5321, lon: 75.0318 },
    { name: 'Ambala', hiName: 'अंबाला', lat: 30.3782, lon: 76.7767 },
  ],
  Punjab: [
    { name: 'Ludhiana', hiName: 'लुधियाना', lat: 30.901, lon: 75.8573 },
    { name: 'Amritsar', hiName: 'अमृतसर', lat: 31.634, lon: 74.8723 },
    { name: 'Patiala', hiName: 'पटियाला', lat: 30.3398, lon: 76.3869 },
    { name: 'Bathinda', hiName: 'बठिंडा', lat: 30.211, lon: 74.9455 },
    { name: 'Jalandhar', hiName: 'जालंधर', lat: 31.326, lon: 75.5762 },
    { name: 'Moga', hiName: 'मोगा', lat: 30.8165, lon: 75.1717 },
  ],
  Rajasthan: [
    { name: 'Jaipur', hiName: 'जयपुर', lat: 26.9124, lon: 75.7873 },
    { name: 'Sikar', hiName: 'सीकर', lat: 27.6094, lon: 75.1398 },
    { name: 'Alwar', hiName: 'अलवर', lat: 27.553, lon: 76.6346 },
    { name: 'Sri Ganganagar', hiName: 'श्रीगंगानगर', lat: 29.9094, lon: 73.8799 },
    { name: 'Bikaner', hiName: 'बीकानेर', lat: 28.0229, lon: 73.3119 },
    { name: 'Kota', hiName: 'कोटा', lat: 25.2138, lon: 75.8648 },
    { name: 'Jodhpur', hiName: 'जोधपुर', lat: 26.2389, lon: 73.0243 },
  ],
  'Madhya Pradesh': [
    { name: 'Bhopal', hiName: 'भोपाल', lat: 23.2599, lon: 77.4126 },
    { name: 'Indore', hiName: 'इंदौर', lat: 22.7196, lon: 75.8577 },
    { name: 'Ujjain', hiName: 'उज्जैन', lat: 23.1765, lon: 75.7885 },
    { name: 'Jabalpur', hiName: 'जबलपुर', lat: 23.1815, lon: 79.9864 },
    { name: 'Gwalior', hiName: 'ग्वालियर', lat: 26.2183, lon: 78.1828 },
    { name: 'Sagar', hiName: 'सागर', lat: 23.8388, lon: 78.7378 },
    { name: 'Rewa', hiName: 'रीवा', lat: 24.5362, lon: 81.3037 },
  ],
  Uttarakhand: [
    { name: 'Dehradun', hiName: 'देहरादून', lat: 30.3165, lon: 78.0322 },
    { name: 'Udham Singh Nagar', hiName: 'उधम सिंह नगर', lat: 28.975, lon: 79.402 },
    { name: 'Haridwar', hiName: 'हरिद्वार', lat: 29.9457, lon: 78.1642 },
    { name: 'Nainital', hiName: 'नैनीताल', lat: 29.3919, lon: 79.4542 },
  ],
  Jharkhand: [
    { name: 'Ranchi', hiName: 'रांची', lat: 23.3441, lon: 85.3096 },
    { name: 'Hazaribagh', hiName: 'हजारीबाग', lat: 23.9925, lon: 85.3637 },
    { name: 'Dhanbad', hiName: 'धनबाद', lat: 23.7957, lon: 86.4304 },
  ],
  Chhattisgarh: [
    { name: 'Raipur', hiName: 'रायपुर', lat: 21.2514, lon: 81.6296 },
    { name: 'Bilaspur', hiName: 'बिलासपुर', lat: 22.0797, lon: 82.1409 },
    { name: 'Durg', hiName: 'दुर्ग', lat: 21.1904, lon: 81.2849 },
  ],
  'West Bengal': [
    { name: 'Bardhaman', hiName: 'बर्धमान', lat: 23.2324, lon: 87.8615 },
    { name: 'Hooghly', hiName: 'हुगली', lat: 22.8963, lon: 88.2461 },
    { name: 'Nadia', hiName: 'नादिया', lat: 23.471, lon: 88.5565 },
  ],
  Maharashtra: [
    { name: 'Nashik', hiName: 'नासिक', lat: 19.9975, lon: 73.7898 },
    { name: 'Pune', hiName: 'पुणे', lat: 18.5204, lon: 73.8567 },
    { name: 'Nagpur', hiName: 'नागपुर', lat: 21.1458, lon: 79.0882 },
  ],
  Gujarat: [
    { name: 'Anand', hiName: 'आणंद', lat: 22.5645, lon: 72.9289 },
    { name: 'Banaskantha', hiName: 'बनासकांठा', lat: 24.1724, lon: 72.4346 },
    { name: 'Rajkot', hiName: 'राजकोट', lat: 22.3039, lon: 70.8022 },
  ],
  'Himachal Pradesh': [
    { name: 'Shimla', hiName: 'शिमला', lat: 31.1048, lon: 77.1734 },
    { name: 'Kangra', hiName: 'कांगड़ा', lat: 32.0998, lon: 76.2691 },
    { name: 'Mandi', hiName: 'मंडी', lat: 31.7087, lon: 76.932 },
  ],
};

export const INDIAN_STATE_LABELS_HI: Record<string, string> = {
  'Uttar Pradesh': 'उत्तर प्रदेश',
  Bihar: 'बिहार',
  'Madhya Pradesh': 'मध्य प्रदेश',
  Rajasthan: 'राजस्थान',
  Punjab: 'पंजाब',
  Haryana: 'हरियाणा',
  Uttarakhand: 'उत्तराखंड',
  Jharkhand: 'झारखंड',
  Chhattisgarh: 'छत्तीसगढ़',
  'West Bengal': 'पश्चिम बंगाल',
  Maharashtra: 'महाराष्ट्र',
  Gujarat: 'गुजरात',
  'Himachal Pradesh': 'हिमाचल प्रदेश',
  'Other State': 'अन्य राज्य',
};

export function translateStateLabel(state: string, lang: 'en' | 'hi'): string {
  if (lang === 'en') return state;
  return INDIAN_STATE_LABELS_HI[state] || state;
}

export function translateDistrictLabel(district: string, lang: 'en' | 'hi'): string {
  if (lang === 'en') return district;
  for (const list of Object.values(STATE_DISTRICT_DIRECTORY)) {
    const found = list.find((d) => d.name.toLowerCase() === district.trim().toLowerCase());
    if (found) return found.hiName;
  }
  return district;
}
