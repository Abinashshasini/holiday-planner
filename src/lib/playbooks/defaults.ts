// The agency's call process, as the starting playbooks (admins edit them in /admin/playbooks).
// Used by the database seed (scripts/seed-data.ts) and by the CRM screens until they read from Postgres.
// Placeholders: {name} (first name) · {package} · {rep} · {ref} · {helpline}
import type { LeadAnswerField, PlaybookConditions, PlaybookItemI18n } from "../db/schema";

export type DefaultPlaybookItem = {
  key: string; // stable id for the demo screens
  kind: "question" | "section" | "task";
  text: string;
  tip?: string;
  answerType?: "text" | "choice" | "number" | "date" | "time";
  options?: string[];
  mapsTo?: LeadAnswerField;
  requiredForStatus?: "qualified" | "quotation_sent" | "negotiation" | "booked";
  i18n: PlaybookItemI18n;
};

export type DefaultPlaybook = { key: string; name: string; conditions: PlaybookConditions; items: DefaultPlaybookItem[] };

export const DEFAULT_PLAYBOOKS: DefaultPlaybook[] = [
  {
    key: "pb-first-call",
    name: "First call — trip details",
    conditions: { channels: [], statuses: ["new", "contacted", "qualified"], tripTypes: [], services: ["package"] },
    items: [
      {
        key: "fc-open",
        kind: "section",
        text: "Namaste {name} ji, this is {rep} from Holiday Planner. You enquired about {package}. Do you have 2 minutes to plan your trip?",
        i18n: {
          hi: { text: "नमस्ते {name} जी, मैं Holiday Planner से {rep} बोल रहा/रही हूँ। आपने {package} के बारे में पूछा था। क्या आपके पास ट्रिप प्लान करने के लिए 2 मिनट हैं?" },
          hinglish: { text: "Namaste {name} ji, main Holiday Planner se {rep} bol raha/rahi hoon. Aapne {package} ke baare mein enquiry ki thi. Kya aapke paas trip plan karne ke liye 2 minute hain?" },
          or: { text: "ନମସ୍କାର {name} ଜୀ, ମୁଁ Holiday Planner ରୁ {rep} କହୁଛି। ଆପଣ {package} ବିଷୟରେ ପଚାରିଥିଲେ। ଆପଣଙ୍କ ଯାତ୍ରା ପ୍ଲାନ କରିବା ପାଇଁ 2 ମିନିଟ୍ ସମୟ ଅଛି କି?" },
        },
      },
      {
        key: "fc-places",
        kind: "question",
        text: "Which places would you like to visit?",
        tip: "If they already chose a package ({package}), just confirm it.",
        answerType: "text",
        mapsTo: "package_name",
        requiredForStatus: "qualified",
        i18n: {
          hi: { text: "आप कौन-कौन सी जगहें घूमना चाहते हैं?", tip: "अगर पैकेज ({package}) पहले से चुना है, तो बस उसे कन्फर्म करें।" },
          hinglish: { text: "Aap kaun-kaun si jagah ghoomna chahte hain?", tip: "Agar package ({package}) pehle se chuna hai, toh bas confirm kar lijiye." },
          or: { text: "ଆପଣ କେଉଁ କେଉଁ ଜାଗା ବୁଲିବାକୁ ଚାହୁଁଛନ୍ତି?", tip: "ଯଦି ପ୍ୟାକେଜ୍ ({package}) ଆଗରୁ ବାଛିଛନ୍ତି, କେବଳ ସେଇଟା କନଫର୍ମ କରନ୍ତୁ।" },
        },
      },
      {
        key: "fc-adults",
        kind: "question",
        text: "How many adults are travelling?",
        tip: "If the form already has it, just confirm the number.",
        answerType: "number",
        mapsTo: "adults",
        requiredForStatus: "qualified",
        i18n: {
          hi: { text: "कितने बड़े (एडल्ट) यात्रा करेंगे?", tip: "अगर फॉर्म में पहले से है, तो बस संख्या कन्फर्म करें।" },
          hinglish: { text: "Kitne adults travel karenge?", tip: "Form mein pehle se hai toh bas number confirm kar lijiye." },
          or: { text: "କେତେ ଜଣ ବଡ଼ (ଆଡଲ୍ଟ) ଯାତ୍ରା କରିବେ?", tip: "ଫର୍ମରେ ଆଗରୁ ଥିଲେ, କେବଳ ସଂଖ୍ୟା କନଫର୍ମ କରନ୍ତୁ।" },
        },
      },
      {
        key: "fc-children",
        kind: "question",
        text: "How many children are coming?",
        tip: "Enter 0 if none.",
        answerType: "number",
        mapsTo: "children",
        i18n: {
          hi: { text: "कितने बच्चे साथ आएँगे?", tip: "कोई बच्चा नहीं है तो 0 लिखें।" },
          hinglish: { text: "Kitne bachche saath aayenge?", tip: "Koi bachcha nahi hai toh 0 likhiye." },
          or: { text: "କେତେ ଜଣ ପିଲା ସାଙ୍ଗରେ ଆସିବେ?", tip: "କେହି ପିଲା ନ ଥିଲେ 0 ଲେଖନ୍ତୁ।" },
        },
      },
      {
        key: "fc-child-ages",
        kind: "question",
        text: "What are the children's ages?",
        tip: "Child rates depend on age; note each child's age (e.g. 4, 9).",
        answerType: "text",
        i18n: {
          hi: { text: "बच्चों की उम्र क्या है?", tip: "बच्चों का रेट उम्र पर निर्भर करता है; हर बच्चे की उम्र लिखें (जैसे 4, 9)।" },
          hinglish: { text: "Bachchon ki umar kya hai?", tip: "Bachchon ka rate umar par depend karta hai; har bachche ki umar likhiye (jaise 4, 9)." },
          or: { text: "ପିଲାମାନଙ୍କ ବୟସ କେତେ?", tip: "ପିଲାଙ୍କ ରେଟ୍ ବୟସ ଉପରେ ନିର୍ଭର କରେ; ପ୍ରତ୍ୟେକ ପିଲାଙ୍କ ବୟସ ଲେଖନ୍ତୁ (ଯେପରି 4, 9)।" },
        },
      },
      {
        key: "fc-arrival-date",
        kind: "question",
        text: "On what date will you arrive?",
        answerType: "date",
        mapsTo: "preferred_date",
        requiredForStatus: "qualified",
        i18n: {
          hi: { text: "आप किस तारीख को पहुँचेंगे?" },
          hinglish: { text: "Aap kis date ko pahunchenge?" },
          or: { text: "ଆପଣ କେଉଁ ତାରିଖରେ ପହଞ୍ଚିବେ?" },
        },
      },
      {
        key: "fc-transport",
        kind: "question",
        text: "How will you arrive — by flight or by train?",
        answerType: "choice",
        options: ["Flight (airport)", "Train (railway station)", "Road (bus / own car)"],
        i18n: {
          hi: { text: "आप कैसे आएँगे — फ्लाइट से या ट्रेन से?", options: ["फ्लाइट (एयरपोर्ट)", "ट्रेन (रेलवे स्टेशन)", "सड़क (बस / अपनी गाड़ी)"] },
          hinglish: { text: "Aap kaise aayenge — flight se ya train se?", options: ["Flight (airport)", "Train (railway station)", "Road (bus / apni gaadi)"] },
          or: { text: "ଆପଣ କିପରି ଆସିବେ — ଫ୍ଲାଇଟରେ ନା ଟ୍ରେନରେ?", options: ["ଫ୍ଲାଇଟ୍ (ଏୟାରପୋର୍ଟ)", "ଟ୍ରେନ୍ (ରେଳ ଷ୍ଟେସନ)", "ସଡ଼କ (ବସ୍ / ନିଜ ଗାଡ଼ି)"] },
        },
      },
      {
        key: "fc-arrival-place",
        kind: "question",
        text: "Where exactly will you arrive? (e.g. Bhubaneswar airport, Puri station)",
        tip: "This is where the driver will pick them up.",
        answerType: "text",
        mapsTo: "pickup_city",
        requiredForStatus: "qualified",
        i18n: {
          hi: { text: "आप ठीक कहाँ पहुँचेंगे? (जैसे भुवनेश्वर एयरपोर्ट, पुरी स्टेशन)", tip: "ड्राइवर यहीं से पिक-अप करेगा।" },
          hinglish: { text: "Aap exactly kahan pahunchenge? (jaise Bhubaneswar airport, Puri station)", tip: "Driver yahin se pick-up karega." },
          or: { text: "ଆପଣ ଠିକ୍ କେଉଁଠି ପହଞ୍ଚିବେ? (ଯେପରି ଭୁବନେଶ୍ୱର ଏୟାରପୋର୍ଟ, ପୁରୀ ଷ୍ଟେସନ)", tip: "ଡ୍ରାଇଭର ଏଠୁ ହିଁ ପିକ୍-ଅପ୍ କରିବେ।" },
        },
      },
      {
        key: "fc-departure-date",
        kind: "question",
        text: "On what date will you leave?",
        answerType: "date",
        requiredForStatus: "qualified",
        i18n: {
          hi: { text: "आप किस तारीख को वापस जाएँगे?" },
          hinglish: { text: "Aap kis date ko wapas jaayenge?" },
          or: { text: "ଆପଣ କେଉଁ ତାରିଖରେ ଫେରିବେ?" },
        },
      },
      {
        key: "fc-hotel",
        kind: "question",
        text: "Which hotel are you looking for — 2, 3 or 4 star?",
        tip: "More stars, higher price; the quotation is based on this.",
        answerType: "choice",
        options: ["2★", "3★", "4★"],
        mapsTo: "hotel_category",
        i18n: {
          hi: { text: "आप कौन-सा होटल चाहते हैं — 2, 3 या 4 स्टार?", tip: "जितने ज़्यादा स्टार, उतना ज़्यादा रेट; कोटेशन इसी से बनेगा।", options: ["2★ स्टार", "3★ स्टार", "4★ स्टार"] },
          hinglish: { text: "Aapko kaun sa hotel chahiye — 2, 3 ya 4 star?", tip: "Jitne zyada star, utna zyada rate; quotation isi se banega.", options: ["2★ star", "3★ star", "4★ star"] },
          or: { text: "ଆପଣ କେଉଁ ହୋଟେଲ ଚାହୁଁଛନ୍ତି — 2, 3 ନା 4 ଷ୍ଟାର?", tip: "ଯେତେ ବେଶି ଷ୍ଟାର, ସେତେ ବେଶି ରେଟ୍; କୋଟେସନ ଏହା ଉପରେ ହିଁ ହେବ।", options: ["2★ ଷ୍ଟାର", "3★ ଷ୍ଟାର", "4★ ଷ୍ଟାର"] },
        },
      },
      {
        key: "fc-close",
        kind: "section",
        text: "Thank you, {name} ji. I'll send your quotation on WhatsApp within 1 hour.",
        i18n: {
          hi: { text: "धन्यवाद {name} जी। मैं 1 घंटे के अंदर आपका कोटेशन WhatsApp पर भेज दूँगा/दूँगी।" },
          hinglish: { text: "Thank you {name} ji. Main 1 ghante ke andar aapka quotation WhatsApp par bhej doonga/doongi." },
          or: { text: "ଧନ୍ୟବାଦ {name} ଜୀ। ମୁଁ 1 ଘଣ୍ଟା ଭିତରେ ଆପଣଙ୍କ କୋଟେସନ୍ WhatsApp ରେ ପଠାଇଦେବି।" },
        },
      },
      {
        key: "fc-quote",
        kind: "task",
        text: "Send the quotation within 1 hour",
        tip: "Then move the lead to Quotation sent.",
        i18n: {
          hi: { text: "1 घंटे के अंदर कोटेशन भेजें", tip: "फिर लीड को Quotation sent में डालें।" },
          hinglish: { text: "1 ghante ke andar quotation bhejiye", tip: "Phir lead ko Quotation sent mein move kijiye." },
          or: { text: "1 ଘଣ୍ଟା ଭିତରେ କୋଟେସନ୍ ପଠାନ୍ତୁ", tip: "ତା'ପରେ ଲିଡ୍‌କୁ Quotation sent କୁ ନିଅନ୍ତୁ।" },
        },
      },
    ],
  },
  {
    key: "pb-after-booking",
    name: "After booking",
    conditions: { channels: [], statuses: ["booked"], tripTypes: [], services: ["package"] },
    items: [
      {
        key: "ab-advance",
        kind: "task",
        text: "Collect the 10% advance",
        tip: "The booking is confirmed only after the advance. Add a note with the amount and payment mode.",
        i18n: {
          hi: { text: "10% एडवांस लें", tip: "एडवांस मिलने के बाद ही बुकिंग कन्फर्म होती है। रकम और पेमेंट का तरीका नोट में लिखें।" },
          hinglish: { text: "10% advance lijiye", tip: "Advance milne ke baad hi booking confirm hoti hai. Amount aur payment mode note mein likhiye." },
          or: { text: "10% ଆଡଭାନ୍ସ ନିଅନ୍ତୁ", tip: "ଆଡଭାନ୍ସ ମିଳିବା ପରେ ହିଁ ବୁକିଂ କନଫର୍ମ ହୁଏ। ଟଙ୍କା ପରିମାଣ ଓ ପେମେଣ୍ଟ ମାଧ୍ୟମ ନୋଟରେ ଲେଖନ୍ତୁ।" },
        },
      },
      {
        key: "ab-tour-voucher",
        kind: "task",
        text: "Send the tour confirmation voucher",
        i18n: {
          hi: { text: "टूर कन्फर्मेशन वाउचर भेजें" },
          hinglish: { text: "Tour confirmation voucher bhejiye" },
          or: { text: "ଟୁର୍ କନଫର୍ମେସନ୍ ଭାଉଚର ପଠାନ୍ତୁ" },
        },
      },
      {
        key: "ab-hotel-voucher",
        kind: "task",
        text: "Send the hotel confirmation voucher",
        i18n: {
          hi: { text: "होटल कन्फर्मेशन वाउचर भेजें" },
          hinglish: { text: "Hotel confirmation voucher bhejiye" },
          or: { text: "ହୋଟେଲ କନଫର୍ମେସନ୍ ଭାଉଚର ପଠାନ୍ତୁ" },
        },
      },
      {
        key: "ab-helpline",
        kind: "task",
        text: "Share our helpline number: {helpline}",
        i18n: {
          hi: { text: "हमारा हेल्पलाइन नंबर दें: {helpline}" },
          hinglish: { text: "Hamara helpline number share kijiye: {helpline}" },
          or: { text: "ଆମ ହେଲ୍ପଲାଇନ ନମ୍ବର ଦିଅନ୍ତୁ: {helpline}" },
        },
      },
      {
        key: "ab-driver",
        kind: "task",
        text: "1 day before arrival: share the driver's name, number and car details",
        i18n: {
          hi: { text: "पहुँचने से 1 दिन पहले: ड्राइवर का नाम, नंबर और गाड़ी की जानकारी भेजें" },
          hinglish: { text: "Arrival se 1 din pehle: driver ka naam, number aur car details bhejiye" },
          or: { text: "ପହଞ୍ଚିବାର 1 ଦିନ ଆଗରୁ: ଡ୍ରାଇଭରଙ୍କ ନାମ, ନମ୍ବର ଓ ଗାଡ଼ି ବିବରଣୀ ପଠାନ୍ତୁ" },
        },
      },
      {
        key: "ab-welcome-kit",
        kind: "task",
        text: "Welcome kit ready in the car",
        tip: "Remind the driver the day before.",
        options: ["Welcome drinks", "2 water bottles (500 ml)", "Jagannath photo", "Flower bouquet"],
        i18n: {
          hi: { text: "गाड़ी में वेलकम किट तैयार", tip: "एक दिन पहले ड्राइवर को याद दिलाएँ।", options: ["वेलकम ड्रिंक्स", "2 पानी की बोतलें (500 ml)", "जगन्नाथ जी की फोटो", "फूलों का गुलदस्ता"] },
          hinglish: { text: "Gaadi mein welcome kit ready", tip: "Ek din pehle driver ko yaad dilaiye.", options: ["Welcome drinks", "2 paani ki bottle (500 ml)", "Jagannath ji ki photo", "Phoolon ka bouquet"] },
          or: { text: "ଗାଡ଼ିରେ ୱେଲକମ୍ କିଟ୍ ପ୍ରସ୍ତୁତ", tip: "ଦିନେ ଆଗରୁ ଡ୍ରାଇଭରଙ୍କୁ ମନେ ପକାଇ ଦିଅନ୍ତୁ।", options: ["ୱେଲକମ୍ ଡ୍ରିଙ୍କସ୍", "2ଟି ପାଣି ବୋତଲ (500 ml)", "ଜଗନ୍ନାଥଙ୍କ ଫଟୋ", "ଫୁଲ ତୋଡ଼ା"] },
        },
      },
      {
        key: "ab-follow-ups",
        kind: "task",
        text: "Follow up with the customer 5 times",
        tip: "Tick each one as you go, and log the call on the timeline.",
        options: ["Follow-up 1", "Follow-up 2", "Follow-up 3", "Follow-up 4", "Follow-up 5"],
        i18n: {
          hi: { text: "ग्राहक से 5 बार फॉलो-अप करें", tip: "हर फॉलो-अप पर टिक करें और कॉल टाइमलाइन में लॉग करें।", options: ["फॉलो-अप 1", "फॉलो-अप 2", "फॉलो-अप 3", "फॉलो-अप 4", "फॉलो-अप 5"] },
          hinglish: { text: "Customer se 5 baar follow-up kijiye", tip: "Har follow-up par tick kijiye aur call timeline mein log kijiye.", options: ["Follow-up 1", "Follow-up 2", "Follow-up 3", "Follow-up 4", "Follow-up 5"] },
          or: { text: "ଗ୍ରାହକଙ୍କ ସହ 5 ଥର ଫଲୋ-ଅପ୍ କରନ୍ତୁ", tip: "ପ୍ରତ୍ୟେକ ଫଲୋ-ଅପ୍‌ରେ ଟିକ୍ କରନ୍ତୁ ଓ କଲ୍ ଟାଇମଲାଇନରେ ଲଗ୍ କରନ୍ତୁ।", options: ["ଫଲୋ-ଅପ୍ 1", "ଫଲୋ-ଅପ୍ 2", "ଫଲୋ-ଅପ୍ 3", "ଫଲୋ-ଅପ୍ 4", "ଫଲୋ-ଅପ୍ 5"] },
        },
      },
    ],
  },
  {
    key: "pb-car-rental",
    name: "Car rental",
    conditions: { channels: [], statuses: [], tripTypes: [], services: ["cab"] },
    items: [
      {
        key: "cr-open",
        kind: "section",
        text: "Namaste {name} ji, this is {rep} from Holiday Planner, about your car booking. I'll ask a few quick questions.",
        i18n: {
          hi: { text: "नमस्ते {name} जी, मैं Holiday Planner से {rep} बोल रहा/रही हूँ, आपकी गाड़ी बुकिंग के बारे में। बस कुछ छोटे सवाल पूछूँगा/पूछूँगी।" },
          hinglish: { text: "Namaste {name} ji, main Holiday Planner se {rep} bol raha/rahi hoon, aapki car booking ke baare mein. Bas kuch chhote sawaal poochhunga/poochhungi." },
          or: { text: "ନମସ୍କାର {name} ଜୀ, ମୁଁ Holiday Planner ରୁ {rep} କହୁଛି, ଆପଣଙ୍କ ଗାଡ଼ି ବୁକିଂ ବିଷୟରେ। କିଛି ଛୋଟ ପ୍ରଶ୍ନ ପଚାରିବି।" },
        },
      },
      {
        key: "cr-date",
        kind: "question",
        text: "On which date do you need the car?",
        answerType: "date",
        mapsTo: "preferred_date",
        requiredForStatus: "qualified",
        i18n: {
          hi: { text: "आपको गाड़ी किस तारीख को चाहिए?" },
          hinglish: { text: "Aapko gaadi kis date ko chahiye?" },
          or: { text: "ଆପଣଙ୍କୁ ଗାଡ଼ି କେଉଁ ତାରିଖରେ ଦରକାର?" },
        },
      },
      {
        key: "cr-time",
        kind: "question",
        text: "At what time should the car come?",
        answerType: "time",
        mapsTo: "pickup_time",
        requiredForStatus: "qualified",
        i18n: {
          hi: { text: "गाड़ी कितने बजे आनी चाहिए?" },
          hinglish: { text: "Gaadi kitne baje aani chahiye?" },
          or: { text: "ଗାଡ଼ି କେତେ ବେଳେ ଆସିବା ଦରକାର?" },
        },
      },
      {
        key: "cr-people",
        kind: "question",
        text: "How many people will travel?",
        tip: "This decides the car: up to 4 a small car, 5–7 an SUV, more a Tempo Traveller.",
        answerType: "number",
        mapsTo: "group_size",
        requiredForStatus: "qualified",
        i18n: {
          hi: { text: "कितने लोग सफ़र करेंगे?", tip: "इसी से गाड़ी तय होगी: 4 तक छोटी गाड़ी, 5–7 SUV, उससे ज़्यादा Tempo Traveller।" },
          hinglish: { text: "Kitne log safar karenge?", tip: "Isi se gaadi decide hogi: 4 tak chhoti gaadi, 5–7 SUV, usse zyada Tempo Traveller." },
          or: { text: "କେତେ ଜଣ ଯାତ୍ରା କରିବେ?", tip: "ଏଥିରୁ ଗାଡ଼ି ଠିକ୍ ହେବ: 4 ଜଣ ପର୍ଯ୍ୟନ୍ତ ଛୋଟ ଗାଡ଼ି, 5–7 SUV, ତାଠାରୁ ଅଧିକ Tempo Traveller।" },
        },
      },
      {
        key: "cr-from",
        kind: "question",
        text: "Where should the car pick you up?",
        tip: "Ask for a landmark or hotel name.",
        answerType: "text",
        mapsTo: "pickup_city",
        requiredForStatus: "qualified",
        i18n: {
          hi: { text: "गाड़ी आपको कहाँ से लेगी?", tip: "कोई लैंडमार्क या होटल का नाम पूछें।" },
          hinglish: { text: "Gaadi aapko kahan se pick karegi?", tip: "Koi landmark ya hotel ka naam poochhiye." },
          or: { text: "ଗାଡ଼ି ଆପଣଙ୍କୁ କେଉଁଠୁ ନେବ?", tip: "କୌଣସି ଲ୍ୟାଣ୍ଡମାର୍କ କିମ୍ବା ହୋଟେଲ ନାମ ପଚାରନ୍ତୁ।" },
        },
      },
      {
        key: "cr-to",
        kind: "question",
        text: "Where do you want to go?",
        answerType: "text",
        mapsTo: "drop_city",
        requiredForStatus: "qualified",
        i18n: {
          hi: { text: "आपको कहाँ जाना है?" },
          hinglish: { text: "Aapko kahan jaana hai?" },
          or: { text: "ଆପଣ କେଉଁଠିକୁ ଯିବେ?" },
        },
      },
      {
        key: "cr-days",
        kind: "question",
        text: "For how many days do you need the car?",
        tip: "1 for a one-way drop or a single day.",
        answerType: "number",
        mapsTo: "trip_days",
        requiredForStatus: "qualified",
        i18n: {
          hi: { text: "गाड़ी कितने दिनों के लिए चाहिए?", tip: "सिर्फ़ छोड़ना हो या एक दिन के लिए हो तो 1।" },
          hinglish: { text: "Gaadi kitne din ke liye chahiye?", tip: "Sirf drop karna ho ya ek din ke liye ho toh 1." },
          or: { text: "ଗାଡ଼ି କେତେ ଦିନ ପାଇଁ ଦରକାର?", tip: "କେବଳ ଛାଡ଼ିବା ପାଇଁ କିମ୍ବା ଗୋଟିଏ ଦିନ ପାଇଁ ହେଲେ 1।" },
        },
      },
      {
        key: "cr-close",
        kind: "section",
        text: "Thank you, {name} ji. I'll send you the fare on WhatsApp in a few minutes.",
        i18n: {
          hi: { text: "धन्यवाद {name} जी। मैं कुछ ही मिनट में किराया WhatsApp पर भेज दूँगा/दूँगी।" },
          hinglish: { text: "Thank you {name} ji. Main kuch hi minute mein fare WhatsApp par bhej doonga/doongi." },
          or: { text: "ଧନ୍ୟବାଦ {name} ଜୀ। ମୁଁ କିଛି ମିନିଟରେ ଭଡ଼ା WhatsApp ରେ ପଠାଇଦେବି।" },
        },
      },
      {
        key: "cr-fare",
        kind: "task",
        text: "Send the fare on WhatsApp",
        tip: "Then move the lead to Quotation sent.",
        i18n: {
          hi: { text: "किराया WhatsApp पर भेजें", tip: "फिर लीड को Quotation sent में डालें।" },
          hinglish: { text: "Fare WhatsApp par bhejiye", tip: "Phir lead ko Quotation sent mein move kijiye." },
          or: { text: "ଭଡ଼ା WhatsApp ରେ ପଠାନ୍ତୁ", tip: "ତା'ପରେ ଲିଡ୍‌କୁ Quotation sent କୁ ନିଅନ୍ତୁ।" },
        },
      },
    ],
  },
];
