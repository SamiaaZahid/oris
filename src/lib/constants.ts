export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  speechCode: string;
  rtl: boolean;
}

export const LANGUAGES: LanguageOption[] = [
  { code: "en", name: "English", nativeName: "English", speechCode: "en-US", rtl: false },
  { code: "ur", name: "Urdu", nativeName: "اردو", speechCode: "ur-PK", rtl: true },
  { code: "ar", name: "Arabic", nativeName: "العربية", speechCode: "ar-SA", rtl: true },
  { code: "fa", name: "Persian", nativeName: "فارسی", speechCode: "fa-IR", rtl: true },
  { code: "he", name: "Hebrew", nativeName: "עברית", speechCode: "he-IL", rtl: true },
  { code: "es", name: "Spanish", nativeName: "Español", speechCode: "es-ES", rtl: false },
  { code: "fr", name: "French", nativeName: "Français", speechCode: "fr-FR", rtl: false },
  { code: "de", name: "German", nativeName: "Deutsch", speechCode: "de-DE", rtl: false },
  { code: "it", name: "Italian", nativeName: "Italiano", speechCode: "it-IT", rtl: false },
  { code: "pt", name: "Portuguese", nativeName: "Português", speechCode: "pt-PT", rtl: false },
  { code: "ja", name: "Japanese", nativeName: "日本語", speechCode: "ja-JP", rtl: false },
  { code: "ko", name: "Korean", nativeName: "한국어", speechCode: "ko-KR", rtl: false },
  { code: "zh", name: "Chinese (Simplified)", nativeName: "简体中文", speechCode: "zh-CN", rtl: false },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", speechCode: "hi-IN", rtl: false },
  { code: "ru", name: "Russian", nativeName: "Русский", speechCode: "ru-RU", rtl: false },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", speechCode: "tr-TR", rtl: false },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", speechCode: "id-ID", rtl: false },
  { code: "zu", name: "Zulu", nativeName: "isiZulu", speechCode: "zu-ZA", rtl: false },
  { code: "el", name: "Greek", nativeName: "Ελληνικά", speechCode: "el-GR", rtl: false },
  { code: "sv", name: "Swedish", nativeName: "Svenska", speechCode: "sv-SE", rtl: false },
  { code: "pl", name: "Polish", nativeName: "Polski", speechCode: "pl-PL", rtl: false },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", speechCode: "vi-VN", rtl: false },
  { code: "hu", name: "Hungarian", nativeName: "Magyar", speechCode: "hu-HU", rtl: false },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", speechCode: "nl-NL", rtl: false },
];

export const RTL_LANG_CODES = new Set(LANGUAGES.filter((l) => l.rtl).map((l) => l.code));

export function isRtlLanguage(code: string): boolean {
  return RTL_LANG_CODES.has(code);
}

export function getLanguageByCode(code: string): LanguageOption | undefined {
  return LANGUAGES.find((l) => l.code === code);
}

export const TONES = [
  "Standard",
  "Formal",
  "Casual",
  "Professional",
  "Academic",
] as const;

export type ToneOption = (typeof TONES)[number];

export const PRELOADER_GREETINGS = [
  "Hello",
  "سلام",
  "مرحبا",
  "Bonjour",
  "Hola",
  "Ciao",
  "Hallo",
  "こんにちは",
  "안녕하세요",
  "Olá",
  "नमस्ते",
  "Привет",
  "Merhaba",
  "Halo",
  "Sawubona",
  "Γεια",
  "Hej",
  "Cześć",
  "Xin chào",
  "Szia",
] as const;

export interface TravelPhrase {
  id: string;
  category: "Airport" | "Hotel" | "Food" | "Emergency" | "Directions";
  english: string;
  translations: Record<string, string>;
}

export const TRAVEL_PHRASES: TravelPhrase[] = [
  {
    id: "air-1",
    category: "Airport",
    english: "Where is the boarding gate for this flight?",
    translations: {
      es: "¿Dónde está la puerta de embarque para este vuelo?",
      fr: "Où se trouve la porte d'embarquement pour ce vol ?",
      ur: "اس پرواز کا بورڈنگ گیٹ کہاں ہے؟",
      ar: "أين بوابة الصعود لهذه الرحلة؟",
      ja: "この便の搭乗口はどこですか？",
      de: "Wo ist das Boarding-Gate für diesen Flug?",
    },
  },
  {
    id: "air-2",
    category: "Airport",
    english: "My luggage did not arrive on the carousel.",
    translations: {
      es: "Mi equipaje no llegó a la cinta.",
      fr: "Mes bagages ne sont pas arrivés sur le tapis.",
      ur: "میرا سامان بیلٹ پر نہیں آیا۔",
      ar: "لم تصل أمتعتي على الحزام الناقل.",
      ja: "私の荷物がターンテーブルに届いていません。",
      de: "Mein Gepäck ist nicht auf dem Band angekommen.",
    },
  },
  {
    id: "hot-1",
    category: "Hotel",
    english: "I have a reservation under my name.",
    translations: {
      es: "Tengo una reserva a mi nombre.",
      fr: "J'ai une réservation à mon nom.",
      ur: "میرے نام پر ایک بکنگ ہے۔",
      ar: "لدي حجز باسمي.",
      ja: "私の名前で予約があります。",
      de: "Ich habe eine Reservierung auf meinen Namen.",
    },
  },
  {
    id: "hot-2",
    category: "Hotel",
    english: "Could I request a late check-out?",
    translations: {
      es: "¿Podría solicitar un check-out tardío?",
      fr: "Puis-je demander un départ tardif ?",
      ur: "کیا میں دیر سے چیک آؤٹ کی درخواست کر سکتا ہوں؟",
      ar: "هل يمكنني طلب تسجيل مغادرة متأخر؟",
      ja: "レイトチェックアウトをお願いできますか？",
      de: "Könnte ich einen späten Check-out anfragen?",
    },
  },
  {
    id: "food-1",
    category: "Food",
    english: "Does this dish contain nuts or dairy?",
    translations: {
      es: "¿Este plato contiene frutos secos o lácteos?",
      fr: "Ce plat contient-il des noix ou des produits laitiers ?",
      ur: "کیا اس ڈش میں گری دار میوے یا دودھ کی مصنوعات شامل ہیں؟",
      ar: "هل يحتوي هذا الطبق على مكسرات أو ألبان؟",
      ja: "この料理にはナッツや乳製品が含まれていますか？",
      de: "Enthält dieses Gericht Nüsse oder Milchprodukte?",
    },
  },
  {
    id: "food-2",
    category: "Food",
    english: "Could we have the bill, please?",
    translations: {
      es: "¿Nos trae la cuenta, por favor?",
      fr: "Pourrions-nous avoir l'addition, s'il vous plaît ?",
      ur: "براہ کرم بل لے آئیں۔",
      ar: "هل يمكننا الحصول على الفاتورة، من فضلك؟",
      ja: "お会計をお願いします。",
      de: "Könnten wir bitte die Rechnung haben?",
    },
  },
  {
    id: "emg-1",
    category: "Emergency",
    english: "I need medical assistance immediately.",
    translations: {
      es: "Necesito asistencia médica de inmediato.",
      fr: "J'ai besoin d'une assistance médicale immédiatement.",
      ur: "مجھے فوری طبی امداد کی ضرورت ہے۔",
      ar: "أحتاج إلى مساعدة طبية فوراً.",
      ja: "至急、医療の助けが必要です。",
      de: "Ich benötige sofort medizinische Hilfe.",
    },
  },
  {
    id: "emg-2",
    category: "Emergency",
    english: "Please contact the nearest embassy.",
    translations: {
      es: "Por favor, contacte con la embajada más cercana.",
      fr: "Veuillez contacter l'ambassade la plus proche.",
      ur: "براہ کرم قریبی سفارت خانے سے رابطہ کریں۔",
      ar: "يرجى الاتصال بأقرب سفارة.",
      ja: "最寄りの大使館に連絡してください。",
      de: "Bitte kontaktieren Sie die nächste Botschaft.",
    },
  },
  {
    id: "dir-1",
    category: "Directions",
    english: "How far is the central train station on foot?",
    translations: {
      es: "¿A qué distancia está la estación central de tren a pie?",
      fr: "À quelle distance se trouve la gare centrale à pied ?",
      ur: "مرکزی ریلوے اسٹیشن پیدل کتنی دور ہے؟",
      ar: "كم تبعد محطة القطار المركزية سيراً على الأقدام؟",
      ja: "中央駅まで歩いてどのくらいかかりますか？",
      de: "Wie weit ist der Hauptbahnhof zu Fuß entfernt?",
    },
  },
  {
    id: "dir-2",
    category: "Directions",
    english: "Could you point me toward the main square?",
    translations: {
      es: "¿Podría indicarme hacia la plaza principal?",
      fr: "Pourriez-vous m'indiquer la place principale ?",
      ur: "کیا آپ مجھے مرکزی چوک کا راستہ بتا سکتے ہیں؟",
      ar: "هل يمكنك إرشادي إلى الساحة الرئيسية؟",
      ja: "中央広場への道を教えていただけますか？",
      de: "Könnten Sie mir den Weg zum Hauptplatz zeigen?",
    },
  },
];

export const DEFAULT_PLANS = [
  {
    id: "guest",
    name: "Guest",
    daily_limit: 5,
    max_chars: 1000,
    can_upload_files: false,
    price_monthly: 0,
  },
  {
    id: "free",
    name: "Free",
    daily_limit: 25,
    max_chars: 2500,
    can_upload_files: false,
    price_monthly: 0,
  },
  {
    id: "premium",
    name: "Premium",
    daily_limit: 500,
    max_chars: 12000,
    can_upload_files: true,
    price_monthly: 19,
  },
];

export const DEFAULT_FAQS = [
  {
    id: "faq-1",
    question: "How accurate are Oris translations?",
    answer:
      "Oris uses Google Gemini models with tone and context calibration to deliver natural, accurate translations across 24+ languages, including full right-to-left script support.",
    sort_order: 1,
    is_published: true,
  },
  {
    id: "faq-2",
    question: "What is included in the Guest tier?",
    answer:
      "Guests can run instant text and voice translations with a daily quota without creating an account. History saving and document scanning require a registered account.",
    sort_order: 2,
    is_published: true,
  },
  {
    id: "faq-3",
    question: "How does Document and Image Scan Translation work?",
    answer:
      "Premium and Admin accounts can upload JPG, PNG, WEBP, PDF, or TXT files. Oris extracts the source text server-side and translates it while preserving structure.",
    sort_order: 3,
    is_published: true,
  },
  {
    id: "faq-4",
    question: "Is billing live or in test mode?",
    answer:
      "All plan upgrades and subscription checkouts currently operate strictly in test mode so you can evaluate Premium features without real charges.",
    sort_order: 4,
    is_published: true,
  },
];
