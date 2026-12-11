// Words for the step-by-step "New call" screen, in each call-guide language.
// Kept short and plain: many users read Hindi or Odia more easily than English.
import type { GuideLanguage } from "@/lib/playbooks/languages";

export type CallFlowText = {
  title: string;
  subtitle: string;
  steps: [string, string, string, string];
  greet: string;
  purposeQ: string;
  tour: string;
  tourHint: string;
  cab: string;
  cabHint: string;
  nameSay: string;
  name: string;
  phone: string;
  phoneHint: string;
  foundVia: string;
  foundOptions: Record<string, string>;
  questions: string;
  questionsHint: string;
  notes: string;
  notesHint: string;
  who: string;
  auto: string;
  autoHint: string;
  me: string;
  someoneElse: string;
  spoke: string;
  spokeYes: string;
  spokeNo: string;
  followUp: string;
  followUpDefault: string;
  back: string;
  next: string;
  save: string;
  change: string;
  errName: string;
  errPhone: string;
  errFound: string;
  errPurpose: string;
  dup: string;
  openLead: string;
  summary: string;
};

export const CALL_FLOW_TEXT: Record<GuideLanguage, CallFlowText> = {
  en: {
    title: "New call",
    subtitle: "Someone called? Follow these steps while you talk.",
    steps: ["What they want", "Name & number", "Questions", "Save"],
    greet: "Namaste! I'm {rep} from Holiday Planner. How can I help you?",
    purposeQ: "What are they calling about?",
    tour: "Tour package",
    tourHint: "Puri, Konark, Gangasagar, Odisha tours",
    cab: "Car rental",
    cabHint: "Only a car, from one place to another",
    nameSay: "May I know your good name, please?",
    name: "Customer name",
    phone: "Mobile number",
    phoneHint: "10 digits. Ask if it is on WhatsApp.",
    foundVia: "How did they hear about us?",
    foundOptions: { Google: "Google", "Meta / Instagram": "Instagram / Facebook", Referral: "A friend told them", "Walk-in": "Walked in", "Repeat customer": "Came before", Other: "Other" },
    questions: "Ask these questions",
    questionsHint: "Skip what they don't know. It stays on the lead to ask later.",
    notes: "Anything else they said",
    notesHint: "Optional",
    who: "Who will handle this customer?",
    auto: "Automatic",
    autoHint: "Goes to {rep}, who has the fewest new leads",
    me: "Me",
    someoneElse: "Someone else",
    spoke: "Did you finish talking to the customer?",
    spokeYes: "Yes, I talked to them",
    spokeNo: "No, call them back",
    followUp: "When to follow up?",
    followUpDefault: "In 1 hour, to send the price",
    back: "Back",
    next: "Next",
    save: "Save lead",
    change: "Change",
    errName: "Write the customer's name.",
    errPhone: "Write a 10-digit mobile number.",
    errFound: "Choose one.",
    errPurpose: "Choose tour package or car rental.",
    dup: "This number already called on {date} as {name}.",
    openLead: "Open that lead",
    summary: "Summary",
  },
  hi: {
    title: "नई कॉल",
    subtitle: "किसी ने कॉल किया? बात करते हुए ये स्टेप भरें।",
    steps: ["क्या चाहिए", "नाम और नंबर", "सवाल", "सेव"],
    greet: "नमस्ते! मैं Holiday Planner से {rep} बोल रहा/रही हूँ। बताइए, मैं आपकी क्या मदद कर सकता/सकती हूँ?",
    purposeQ: "ग्राहक किस लिए कॉल कर रहे हैं?",
    tour: "टूर पैकेज",
    tourHint: "पुरी, कोणार्क, गंगासागर, ओडिशा टूर",
    cab: "गाड़ी बुकिंग",
    cabHint: "सिर्फ़ गाड़ी, एक जगह से दूसरी जगह",
    nameSay: "आपका शुभ नाम जान सकता/सकती हूँ?",
    name: "ग्राहक का नाम",
    phone: "मोबाइल नंबर",
    phoneHint: "10 अंक। पूछें कि WhatsApp इसी नंबर पर है या नहीं।",
    foundVia: "उन्हें हमारे बारे में कैसे पता चला?",
    foundOptions: { Google: "Google", "Meta / Instagram": "Instagram / Facebook", Referral: "किसी जान-पहचान वाले से", "Walk-in": "ऑफ़िस आए", "Repeat customer": "पहले भी आ चुके हैं", Other: "कुछ और" },
    questions: "ये सवाल पूछें",
    questionsHint: "जो पता न हो, छोड़ दें। बाद में लीड पर पूछ सकते हैं।",
    notes: "और कुछ कहा हो तो लिखें",
    notesHint: "ज़रूरी नहीं",
    who: "यह ग्राहक कौन संभालेगा?",
    auto: "अपने-आप",
    autoHint: "{rep} को जाएगा, जिनके पास सबसे कम नई लीड हैं",
    me: "मैं",
    someoneElse: "कोई और",
    spoke: "क्या ग्राहक से बात पूरी हो गई?",
    spokeYes: "हाँ, बात हो गई",
    spokeNo: "नहीं, वापस कॉल करना है",
    followUp: "फॉलो-अप कब करना है?",
    followUpDefault: "1 घंटे में, रेट भेजने के लिए",
    back: "पीछे",
    next: "आगे",
    save: "लीड सेव करें",
    change: "बदलें",
    errName: "ग्राहक का नाम लिखें।",
    errPhone: "10 अंकों का मोबाइल नंबर लिखें।",
    errFound: "कोई एक चुनें।",
    errPurpose: "टूर पैकेज या गाड़ी बुकिंग चुनें।",
    dup: "यह नंबर {date} को {name} नाम से पहले ही कॉल कर चुका है।",
    openLead: "वह लीड खोलें",
    summary: "सारांश",
  },
  hinglish: {
    title: "Nayi call",
    subtitle: "Kisi ne call kiya? Baat karte hue ye steps bhariye.",
    steps: ["Kya chahiye", "Naam aur number", "Sawaal", "Save"],
    greet: "Namaste! Main Holiday Planner se {rep} bol raha/rahi hoon. Bataiye, main aapki kya madad kar sakta/sakti hoon?",
    purposeQ: "Customer kis liye call kar rahe hain?",
    tour: "Tour package",
    tourHint: "Puri, Konark, Gangasagar, Odisha tours",
    cab: "Gaadi booking",
    cabHint: "Sirf gaadi, ek jagah se doosri jagah",
    nameSay: "Aapka shubh naam jaan sakta/sakti hoon?",
    name: "Customer ka naam",
    phone: "Mobile number",
    phoneHint: "10 digit. Poochhiye WhatsApp isi number par hai ya nahi.",
    foundVia: "Unhe humare baare mein kaise pata chala?",
    foundOptions: { Google: "Google", "Meta / Instagram": "Instagram / Facebook", Referral: "Kisi jaan-pehchaan wale se", "Walk-in": "Office aaye", "Repeat customer": "Pehle bhi aa chuke hain", Other: "Kuch aur" },
    questions: "Ye sawaal poochhiye",
    questionsHint: "Jo pata na ho, chhod dijiye. Baad mein lead par poochh sakte hain.",
    notes: "Aur kuch kaha ho toh likhiye",
    notesHint: "Zaroori nahi",
    who: "Ye customer kaun handle karega?",
    auto: "Apne-aap",
    autoHint: "{rep} ko jaayega, jinke paas sabse kam nayi leads hain",
    me: "Main",
    someoneElse: "Koi aur",
    spoke: "Kya customer se baat poori ho gayi?",
    spokeYes: "Haan, baat ho gayi",
    spokeNo: "Nahi, wapas call karna hai",
    followUp: "Follow-up kab karna hai?",
    followUpDefault: "1 ghante mein, rate bhejne ke liye",
    back: "Peeche",
    next: "Aage",
    save: "Lead save kijiye",
    change: "Badliye",
    errName: "Customer ka naam likhiye.",
    errPhone: "10 digit ka mobile number likhiye.",
    errFound: "Koi ek chuniye.",
    errPurpose: "Tour package ya gaadi booking chuniye.",
    dup: "Ye number {date} ko {name} naam se pehle hi call kar chuka hai.",
    openLead: "Woh lead kholiye",
    summary: "Summary",
  },
  or: {
    title: "ନୂଆ କଲ୍",
    subtitle: "କେହି କଲ୍ କଲେ? କଥା ହେବା ସମୟରେ ଏହି ଷ୍ଟେପ୍ ଭରନ୍ତୁ।",
    steps: ["କ'ଣ ଦରକାର", "ନାମ ଓ ନମ୍ବର", "ପ୍ରଶ୍ନ", "ସେଭ୍"],
    greet: "ନମସ୍କାର! ମୁଁ Holiday Planner ରୁ {rep} କହୁଛି। କୁହନ୍ତୁ, ମୁଁ ଆପଣଙ୍କୁ କିପରି ସାହାଯ୍ୟ କରିପାରିବି?",
    purposeQ: "ଗ୍ରାହକ କାହିଁକି କଲ୍ କରୁଛନ୍ତି?",
    tour: "ଟୁର୍ ପ୍ୟାକେଜ୍",
    tourHint: "ପୁରୀ, କୋଣାର୍କ, ଗଙ୍ଗାସାଗର, ଓଡ଼ିଶା ଟୁର୍",
    cab: "ଗାଡ଼ି ବୁକିଂ",
    cabHint: "କେବଳ ଗାଡ଼ି, ଗୋଟିଏ ଜାଗାରୁ ଅନ୍ୟ ଜାଗାକୁ",
    nameSay: "ଆପଣଙ୍କ ଶୁଭ ନାମ ଜାଣିପାରିବି କି?",
    name: "ଗ୍ରାହକଙ୍କ ନାମ",
    phone: "ମୋବାଇଲ୍ ନମ୍ବର",
    phoneHint: "10 ଅଙ୍କ। ଏହି ନମ୍ବରରେ WhatsApp ଅଛି କି ନାହିଁ ପଚାରନ୍ତୁ।",
    foundVia: "ସେମାନେ ଆମ ବିଷୟରେ କିପରି ଜାଣିଲେ?",
    foundOptions: { Google: "Google", "Meta / Instagram": "Instagram / Facebook", Referral: "ଚିହ୍ନା ଲୋକଙ୍କଠାରୁ", "Walk-in": "ଅଫିସ୍ ଆସିଥିଲେ", "Repeat customer": "ଆଗରୁ ଆସିଥିଲେ", Other: "ଅନ୍ୟ" },
    questions: "ଏହି ପ୍ରଶ୍ନ ପଚାରନ୍ତୁ",
    questionsHint: "ଯାହା ଜଣା ନାହିଁ, ଛାଡ଼ିଦିଅନ୍ତୁ। ପରେ ଲିଡ୍‌ରେ ପଚାରିପାରିବେ।",
    notes: "ଆଉ କିଛି କହିଥିଲେ ଲେଖନ୍ତୁ",
    notesHint: "ଜରୁରୀ ନୁହେଁ",
    who: "ଏହି ଗ୍ରାହକଙ୍କୁ କିଏ ଦେଖିବେ?",
    auto: "ନିଜେ ନିଜେ",
    autoHint: "{rep} ଙ୍କ ପାଖକୁ ଯିବ, ଯାହାଙ୍କ ପାଖରେ ସବୁଠାରୁ କମ୍ ନୂଆ ଲିଡ୍ ଅଛି",
    me: "ମୁଁ",
    someoneElse: "ଅନ୍ୟ କେହି",
    spoke: "ଗ୍ରାହକଙ୍କ ସହ କଥା ସରିଗଲା କି?",
    spokeYes: "ହଁ, କଥା ହୋଇଗଲା",
    spokeNo: "ନା, ପୁଣି କଲ୍ କରିବାକୁ ହେବ",
    followUp: "ଫଲୋ-ଅପ୍ କେବେ କରିବେ?",
    followUpDefault: "1 ଘଣ୍ଟାରେ, ରେଟ୍ ପଠାଇବା ପାଇଁ",
    back: "ପଛକୁ",
    next: "ଆଗକୁ",
    save: "ଲିଡ୍ ସେଭ୍ କରନ୍ତୁ",
    change: "ବଦଳାନ୍ତୁ",
    errName: "ଗ୍ରାହକଙ୍କ ନାମ ଲେଖନ୍ତୁ।",
    errPhone: "10 ଅଙ୍କର ମୋବାଇଲ୍ ନମ୍ବର ଲେଖନ୍ତୁ।",
    errFound: "ଗୋଟିଏ ବାଛନ୍ତୁ।",
    errPurpose: "ଟୁର୍ ପ୍ୟାକେଜ୍ କିମ୍ବା ଗାଡ଼ି ବୁକିଂ ବାଛନ୍ତୁ।",
    dup: "ଏହି ନମ୍ବର {date} ରେ {name} ନାମରେ ଆଗରୁ କଲ୍ କରିସାରିଛି।",
    openLead: "ସେହି ଲିଡ୍ ଖୋଲନ୍ତୁ",
    summary: "ସାରାଂଶ",
  },
};

export function t(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
}
