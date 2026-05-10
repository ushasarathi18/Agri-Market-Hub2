import { createContext, useContext, useState, ReactNode } from "react";

export type Lang = "en" | "hi" | "kn" | "te" | "ml" | "ta";

export const LANGUAGES: { code: Lang; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिंदी" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "ml", label: "Malayalam", native: "മലയാളം" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
];

type Translations = Record<string, Record<Lang, string>>;

const T: Translations = {
  home: { en: "Home", hi: "होम", kn: "ಮುಖ್ಯ", te: "హోమ్", ml: "ഹോം", ta: "முகப்பு" },
  products: { en: "Products", hi: "उत्पाद", kn: "ಉತ್ಪನ್ನಗಳು", te: "ఉత్పత్తులు", ml: "ഉൽപ്പന്നങ്ങൾ", ta: "பொருட்கள்" },
  cart: { en: "Cart", hi: "कार्ट", kn: "ಕಾರ್ಟ್", te: "కార్ట్", ml: "കാർട്ട്", ta: "வண்டி" },
  orders: { en: "Orders", hi: "ऑर्डर", kn: "ಆದೇಶಗಳು", te: "ఆర్డర్లు", ml: "ഓർഡറുകൾ", ta: "ஆர்டர்கள்" },
  schemes: { en: "Govt Schemes", hi: "सरकारी योजनाएं", kn: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು", te: "ప్రభుత్వ పథకాలు", ml: "സർക്കാർ പദ്ധതികൾ", ta: "அரசு திட்டங்கள்" },
  disease: { en: "Disease Detect", hi: "रोग पहचान", kn: "ರೋಗ ಪತ್ತೆ", te: "వ్యాధి పత్తా", ml: "രോഗ കണ്ടെത്തൽ", ta: "நோய் கண்டறிதல்" },
  chatbot: { en: "AgriBot", hi: "एग्रीबॉट", kn: "ಅಗ್ರಿಬಾಟ್", te: "అగ్రిబాట్", ml: "അഗ്രിബോട്ട്", ta: "அக்ரிபாட்" },
  login: { en: "Login", hi: "लॉगिन", kn: "ಲಾಗಿನ್", te: "లాగిన్", ml: "ലോഗിൻ", ta: "உள்நுழைவு" },
  logout: { en: "Logout", hi: "लॉगआउट", kn: "ಲಾಗ್ ಔಟ್", te: "లాగ్ అవుట్", ml: "ലോഗ് ഔട്ട്", ta: "வெளியேறு" },
  register: { en: "Register", hi: "रजिस्टर", kn: "ನೋಂದಾಯಿಸಿ", te: "నమోదు", ml: "രജിസ്ട്ടർ", ta: "பதிவு" },
  search: { en: "Search products...", hi: "उत्पाद खोजें...", kn: "ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕಿ...", te: "ఉత్పత్తులు వెతకండి...", ml: "ഉൽപ്പന്നങ്ങൾ തിരയുക...", ta: "பொருட்களை தேடுங்கள்..." },
  addToCart: { en: "Add to Cart", hi: "कार्ट में डालें", kn: "ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ", te: "కార్ట్‌కు జోడించు", ml: "കാർട്ടിൽ ചേർക്കുക", ta: "வண்டியில் சேர்" },
  outOfStock: { en: "Out of Stock", hi: "स्टॉक नहीं", kn: "ಸ್ಟಾಕ್ ಇಲ್ಲ", te: "స్టాక్ లేదు", ml: "സ്റ്റോക്ക് ഇല്ല", ta: "கையிருப்பில் இல்லை" },
  limited: { en: "Limited Stock", hi: "सीमित स्टॉक", kn: "ಸೀಮಿತ ಸ್ಟಾಕ್", te: "పరిమిత స్టాక్", ml: "പരിമിത സ్టോക്ക്", ta: "குறைந்த கையிருப்பு" },
  checkout: { en: "Checkout", hi: "चेकआउट", kn: "ಚೆಕ್‌ಔಟ್", te: "చెక్‌అవుట్", ml: "ചെക്ക്ഔട്ട്", ta: "கட்டணம் செலுத்து" },
  vegetables: { en: "Vegetables", hi: "सब्जियां", kn: "ತರಕಾರಿಗಳು", te: "కూరగాయలు", ml: "പച്ചക്കറികൾ", ta: "காய்கறிகள்" },
  fruits: { en: "Fruits", hi: "फल", kn: "ಹಣ್ಣುಗಳು", te: "పండ్లు", ml: "പഴങ്ങൾ", ta: "பழங்கள்" },
  soil: { en: "Soil & Fertilizers", hi: "मिट्टी और खाद", kn: "ಮಣ್ಣು ಮತ್ತು ಗೊಬ್ಬರ", te: "నేల మరియు ఎరువులు", ml: "മണ്ണ് & വളം", ta: "மண் & உரம்" },
  priceHistory: { en: "Price History & Forecast", hi: "मूल्य इतिहास और पूर्वानुमान", kn: "ಬೆಲೆ ಇತಿಹಾಸ ಮತ್ತು ಮುನ್ಸೂಚನೆ", te: "ధర చరిత్ర & అంచనా", ml: "വില ചരിത്രം & പ്രവചനം", ta: "விலை வரலாறு & முன்னறிவிப்பு" },
  dashboard: { en: "Dashboard", hi: "डैशबोर्ड", kn: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", te: "డాష్‌బోర్డ్", ml: "ഡാഷ്ബോർഡ്", ta: "டாஷ்போர்டு" },
  profile: { en: "My Profile", hi: "मेरी प्रोफ़ाइल", kn: "ನನ್ನ ಪ್ರೊಫೈಲ್", te: "నా ప్రొఫైల్", ml: "എന്റെ പ്രൊഫൈൽ", ta: "என் சுயவிவரம்" },
  welcome: { en: "Welcome to AgriMarket 2026", hi: "AgriMarket 2026 में आपका स्वागत है", kn: "AgriMarket 2026 ಗೆ ಸ್ವಾಗತ", te: "AgriMarket 2026 కి స్వాగతం", ml: "AgriMarket 2026 ൽ സ്വാഗതം", ta: "AgriMarket 2026 க்கு வரவேற்கிறோம்" },
  heroSub: { en: "India's Premier Agricultural Marketplace — Fresh, Direct & Affordable", hi: "भारत का प्रमुख कृषि बाजार — ताज़ा, सीधा और किफायती", kn: "ಭಾರತದ ಪ್ರಮುಖ ಕೃಷಿ ಮಾರುಕಟ್ಟೆ — ತಾಜಾ, ನೇರ ಮತ್ತು ಕೈಗೆಟಕುವ", te: "భారతదేశపు ప్రధాన వ్యవసాయ మార్కెట్ — తాజా, నేరు & అందుబాటు ధరలో", ml: "ഇന്ത്യയുടെ പ്രധാന കർഷക മാർക്കറ്റ്", ta: "இந்தியாவின் முதன்மை விவசாய சந்தை" },
  onlineDiscount: { en: "5% OFF on Online Payment", hi: "ऑनलाइन भुगतान पर 5% छूट", kn: "ಆನ್‌ಲೈನ್ ಪಾವತಿಯಲ್ಲಿ 5% ರಿಯಾಯಿತಿ", te: "ఆన్‌లైన్ చెల్లింపుపై 5% తగ్గింపు", ml: "ഓൺലൈൻ പേയ്മെന്റിൽ 5% കിഴിവ്", ta: "ஆன்லைன் கட்டணத்தில் 5% தள்ளுபடி" },
  viewAll: { en: "View All", hi: "सभी देखें", kn: "ಎಲ್ಲ ನೋಡಿ", te: "అన్నీ చూడు", ml: "എല്ലാം കാണുക", ta: "அனைத்தும் காண்க" },
  buyNow: { en: "Shop Now", hi: "अभी खरीदें", kn: "ಈಗ ಖರೀದಿಸಿ", te: "ఇప్పుడే కొనండి", ml: "ഇപ്പോൾ വാങ്ങുക", ta: "இப்போது வாங்கு" },
  sellerDashboard: { en: "Seller Dashboard", hi: "विक्रेता डैशबोर्ड", kn: "ವಿಕ್ರೇತ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", te: "విక్రేత డాష్‌బోర్డ్", ml: "വിൽപ്പനക്കാരൻ ഡാഷ്ബോർഡ്", ta: "விற்பனையாளர் டாஷ்போர்டு" },
  adminDashboard: { en: "Admin Dashboard", hi: "एडमिन डैशबोर्ड", kn: "ನಿರ್ವಾಹಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", te: "అడ్మిన్ డాష్‌బోర్డ్", ml: "അഡ്മിൻ ഡാഷ്ബോർഡ്", ta: "நிர்வாக டாஷ்போர்டு" },
  downloadSlip: { en: "Download Payment Slip", hi: "भुगतान पर्ची डाउनलोड करें", kn: "ಪಾವತಿ ಸ್ಲಿಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ", te: "చెల్లింపు స్లిప్ డౌన్‌లోడ్ చేయి", ml: "പേയ്മെന്റ് സ്ലിപ്പ് ഡൗൺലോഡ്", ta: "கட்டண ரசீது பதிவிறக்கம்" },
  allProducts: { en: "All Products", hi: "सभी उत्पाद", kn: "ಎಲ್ಲ ಉತ್ಪನ್ನಗಳು", te: "అన్ని ఉత్పత్తులు", ml: "എല്ലാ ഉൽപ്പന്നങ്ങൾ", ta: "அனைத்து பொருட்கள்" },
  inStock: { en: "In Stock Only", hi: "केवल उपलब्ध", kn: "ಲಭ್ಯವಿರುವ ಮಾತ್ರ", te: "అందుబాటులో ఉన్నవి మాత్రమే", ml: "ലഭ്യമായവ മാത്രം", ta: "கிடைக்கும் பொருட்கள்" },
  noProducts: { en: "No products found", hi: "कोई उत्पाद नहीं मिला", kn: "ಯಾವುದೇ ಉತ್ಪನ್ನಗಳು ಕಂಡುಬಂದಿಲ್ಲ", te: "ఉత్పత్తులు కనుగొనబడలేదు", ml: "ഉൽപ്പന്നങ്ങൾ ലഭ്യമല്ല", ta: "பொருட்கள் கிடைக்கவில்லை" },
  total: { en: "Total", hi: "कुल", kn: "ಒಟ್ಟು", te: "మొత్తం", ml: "ആകെ", ta: "மொத்தம்" },
  discount: { en: "Discount", hi: "छूट", kn: "ರಿಯಾಯಿತಿ", te: "తగ్గింపు", ml: "കിഴிവ്", ta: "தள்ளுபடி" },
  shipping: { en: "Shipping", hi: "डिलीवरी शुल्क", kn: "ಶಿಪ್ಪಿಂಗ್", te: "షిప్పింగ్", ml: "ഡെലിവറി", ta: "ஷிப்பிங்" },
  cod: { en: "Cash on Delivery", hi: "कैश ऑन डिलीवरी", kn: "ನಗದು ವಿತರಣೆ", te: "కాష్ ఆన్ డెలివరీ", ml: "ഡെലിവറിയിൽ ക്യാഷ്", ta: "டெலிவரியில் பணம்" },
  online: { en: "Online Payment", hi: "ऑनलाइन भुगतान", kn: "ಆನ್‌ಲೈನ್ ಪಾವತಿ", te: "ఆన్‌లైన్ చెల్లింపు", ml: "ഓൺലൈൻ പേയ്മെന്റ്", ta: "ஆன்லைன் கட்டணம்" },
  placeOrder: { en: "Place Order", hi: "ऑर्डर दें", kn: "ಆದೇಶ ನೀಡಿ", te: "ఆర్డర్ ఇవ్వండి", ml: "ഓർഡർ നൽകുക", ta: "ஆர்டர் கொடு" },
  orderPlaced: { en: "Order Placed Successfully!", hi: "ऑर्डर सफलतापूर्वक दिया गया!", kn: "ಆದೇಶ ಯಶಸ್ವಿಯಾಗಿ ನೀಡಲಾಗಿದೆ!", te: "ఆర్డర్ విజయవంతంగా ఇవ్వబడింది!", ml: "ഓർഡർ വിജയകരമായി നൽകി!", ta: "ஆர்டர் வெற்றிகரமாக வழங்கப்பட்டது!" },
  typeMessage: { en: "Type your farming question...", hi: "अपना कृषि सवाल टाइप करें...", kn: "ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆ ಟೈಪ್ ಮಾಡಿ...", te: "మీ వ్యవసాయ ప్రశ్న టైప్ చేయండి...", ml: "നിങ്ങളുടെ കൃഷി ചോദ്യം ടൈപ്പ് ചെയ്യൂ...", ta: "உங்கள் விவசாய கேள்வியை டைப் செய்யுங்கள்..." },
};

interface LanguageContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem("agri_lang") as Lang) || "en");

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("agri_lang", l);
  };

  const t = (key: string): string => T[key]?.[lang] ?? T[key]?.["en"] ?? key;

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}

export function getProductName(product: { name: string; nameHi?: string | null; nameKn?: string | null; nameTe?: string | null; nameMl?: string | null; nameTa?: string | null }, lang: Lang): string {
  if (lang === "hi" && product.nameHi) return product.nameHi;
  if (lang === "kn" && product.nameKn) return product.nameKn;
  if (lang === "te" && product.nameTe) return product.nameTe;
  if (lang === "ml" && product.nameMl) return product.nameMl;
  if (lang === "ta" && product.nameTa) return product.nameTa;
  return product.name;
}
