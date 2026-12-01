import type { SupportedLanguage } from "@/types/auth";

export const LANGUAGE_OPTIONS: { value: SupportedLanguage; nativeLabel: string }[] = [
  { value: "English", nativeLabel: "English" },
  { value: "Tamil", nativeLabel: "தமிழ்" },
  { value: "Hindi", nativeLabel: "हिन्दी" },
  { value: "Kannada", nativeLabel: "ಕನ್ನಡ" },
];

export const TRANSLATIONS: Record<
  SupportedLanguage,
  {
    appName: string;
    welcomeBack: string;
    dashboardSubtitle: string;
    nav: {
      dashboard: string;
      assistant: string;
      cropGuidance: string;
      diseaseManagement: string;
      weather: string;
      mandiPrices: string;
      governmentSchemes: string;
      chatHistory: string;
      settings: string;
      logout: string;
    };
    actions: {
      send: string;
      askPlaceholder: string;
      clearChat: string;
      saveChanges: string;
      loading: string;
      sources: string;
      recordVoice: string;
      stopRecording: string;
      uploadAudio: string;
    };
  }
> = {
  English: {
    appName: "Smart Farming AI",
    welcomeBack: "Welcome back",
    dashboardSubtitle: "Your smart farming assistant is ready to help.",
    nav: {
      dashboard: "Dashboard",
      assistant: "AI Farming Assistant",
      cropGuidance: "Crop Guidance",
      diseaseManagement: "Disease Management",
      weather: "Weather",
      mandiPrices: "Mandi Prices",
      governmentSchemes: "Government Schemes",
      chatHistory: "Chat History",
      settings: "Settings",
      logout: "Logout",
    },
    actions: {
      send: "Send",
      askPlaceholder: "Ask your agricultural question...",
      clearChat: "Clear Conversation",
      saveChanges: "Save Changes",
      loading: "Processing...",
      sources: "Verified Sources",
      recordVoice: "Record Voice",
      stopRecording: "Stop Recording",
      uploadAudio: "Upload Audio",
    },
  },
  Tamil: {
    appName: "ஸ்மார்ட் விவசாய AI",
    welcomeBack: "நல்வரவு",
    dashboardSubtitle: "உங்கள் ஸ்மார்ட் விவசாய உதவியாளர் உதவத் தயாராக உள்ளது.",
    nav: {
      dashboard: "முகப்பு",
      assistant: "AI விவசாய உதவியாளர்",
      cropGuidance: "பயிர் வழிகாட்டல்",
      diseaseManagement: "நோய் மற்றும் பூச்சி மேலாண்மை",
      weather: "வானிலை",
      mandiPrices: "மண்டி விலைகள்",
      governmentSchemes: "அரசு திட்டங்கள்",
      chatHistory: "உரையாடல் வரலாறு",
      settings: "அமைப்புகள்",
      logout: "வெளியேறு",
    },
    actions: {
      send: "அனுப்பு",
      askPlaceholder: "உங்கள் விவசாயக் கேள்வியை கேளுங்கள்...",
      clearChat: "உரையாடலை அழி",
      saveChanges: "மாற்றங்களைச் சேமி",
      loading: "செயலாக்கப்படுகிறது...",
      sources: "சரிபார்க்கப்பட்ட ஆதாரங்கள்",
      recordVoice: "குரல் பதிவு",
      stopRecording: "பதிவை நிறுத்து",
      uploadAudio: "ஆடியோ பதிவேற்று",
    },
  },
  Hindi: {
    appName: "स्मार्ट कृषि AI",
    welcomeBack: "वापसी पर स्वागत है",
    dashboardSubtitle: "आपका स्मार्ट कृषि सहायक मदद के लिए तैयार है।",
    nav: {
      dashboard: "डैशबोर्ड",
      assistant: "AI कृषि सहायक",
      cropGuidance: "फसल मार्गदर्शन",
      diseaseManagement: "रोग एवं कीट प्रबंधन",
      weather: "मौसम",
      mandiPrices: "मंडी भाव",
      governmentSchemes: "सरकारी योजनाएँ",
      chatHistory: "चैट इतिहास",
      settings: "सेटिंग्स",
      logout: "लॉग आउट",
    },
    actions: {
      send: "भेजें",
      askPlaceholder: "अपना कृषि प्रश्न पूछें...",
      clearChat: "बातचीत साफ़ करें",
      saveChanges: "परिवर्तन सहेजें",
      loading: "प्रक्रिया चल रही है...",
      sources: "सत्यापित स्रोत",
      recordVoice: "आवाज़ रिकॉर्ड करें",
      stopRecording: "रिकॉर्डिंग रोकें",
      uploadAudio: "ऑडियो अपलोड करें",
    },
  },
  Kannada: {
    appName: "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ AI",
    welcomeBack: "ಮರಳಿ ಸ್ವಾಗತ",
    dashboardSubtitle: "ನಿಮ್ಮ ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಸಹಾಯಕ ಸಹಾಯ ಮಾಡಲು ಸಿದ್ಧವಾಗಿದೆ.",
    nav: {
      dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      assistant: "AI ಕೃಷಿ ಸಹಾಯಕ",
      cropGuidance: "ಬೆಳೆ ಮಾರ್ಗದರ್ಶನ",
      diseaseManagement: "ರೋಗ ಮತ್ತು ಕೀಟ ನಿರ್ವಹಣೆ",
      weather: "ಹವಾಮಾನ",
      mandiPrices: "ಮಂಡಿ ಬೆಲೆಗಳು",
      governmentSchemes: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
      chatHistory: "ಚಾಟ್ ಇತಿಹಾಸ",
      settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
      logout: "ಲಾಗ್ ಔಟ್",
    },
    actions: {
      send: "ಕಳುಹಿಸಿ",
      askPlaceholder: "ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ...",
      clearChat: "ಸಂಭಾಷಣೆ ತೆರವುಗೊಳಿಸಿ",
      saveChanges: "ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ",
      loading: "ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ...",
      sources: "ಪರಿಶೀಲಿಸಿದ ಮೂಲಗಳು",
      recordVoice: "ಧ್ವನಿ ರೆಕಾರ್ಡ್ ಮಾಡಿ",
      stopRecording: "ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ",
      uploadAudio: "ಆಡಿಯೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    },
  },
};
