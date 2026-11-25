import type { QuizQuestion } from "./quiz";

type T = { en: string; hi: string };

export type LearningStep = {
  step: number;
  title: T;
  summary: T;
  video: { youtubeId: string; title: T };
  sections: { heading: T; points: T[] }[];
  checklist: T[];
  quiz: QuizQuestion[];
};

export const LEARNING_STEPS: LearningStep[] = [
  {
    step: 1,
    title: { en: "Register", hi: "पंजीकरण करें" },
    summary: {
      en: "Give your business a legal identity. Udyam and GST registration unlock loans, government schemes and online marketplaces.",
      hi: "अपने व्यवसाय को कानूनी पहचान दें। उद्यम और GST पंजीकरण से ऋण, सरकारी योजनाएँ और ऑनलाइन बाज़ार खुलते हैं।",
    },
    video: {
      youtubeId: "Su1o_oVTor8",
      title: { en: "Udyam Registration — full process explained", hi: "उद्यम पंजीकरण — पूरी प्रक्रिया समझें" },
    },
    sections: [
      {
        heading: { en: "Udyam Registration (MSME)", hi: "उद्यम पंजीकरण (MSME)" },
        points: [
          { en: "Free, online and paperless at udyamregistration.gov.in.", hi: "udyamregistration.gov.in पर मुफ़्त, ऑनलाइन और बिना काग़ज़ के।" },
          { en: "Needs only your Aadhaar and PAN; you get an Udyam certificate instantly.", hi: "केवल आधार और PAN चाहिए; उद्यम प्रमाणपत्र तुरंत मिलता है।" },
          { en: "Helps with collateral-free loans, subsidies and priority lending.", hi: "बिना गारंटी ऋण, सब्सिडी और प्राथमिकता ऋण में मदद करता है।" },
        ],
      },
      {
        heading: { en: "GST Registration", hi: "GST पंजीकरण" },
        points: [
          { en: "Required when yearly turnover crosses ₹40 lakh for goods (₹20 lakh for services).", hi: "वार्षिक कारोबार माल के लिए ₹40 लाख (सेवाओं के लिए ₹20 लाख) से अधिक होने पर ज़रूरी।" },
          { en: "Most online marketplaces ask for a GSTIN before you can sell (some allow small sellers without it).", hi: "अधिकांश ऑनलाइन बाज़ार बेचने से पहले GSTIN माँगते हैं (कुछ छोटे विक्रेताओं को छूट देते हैं)।" },
          { en: "Apply free at gst.gov.in with PAN, Aadhaar, address proof and bank details.", hi: "PAN, आधार, पते का प्रमाण और बैंक विवरण के साथ gst.gov.in पर मुफ़्त आवेदन करें।" },
        ],
      },
    ],
    checklist: [
      { en: "Keep Aadhaar and PAN ready", hi: "आधार और PAN तैयार रखें" },
      { en: "Complete Udyam registration", hi: "उद्यम पंजीकरण पूरा करें" },
      { en: "Check if GST registration is needed", hi: "जाँचें कि GST पंजीकरण ज़रूरी है या नहीं" },
      { en: "Open a current bank account for the business", hi: "व्यवसाय के लिए चालू बैंक खाता खोलें" },
    ],
    quiz: [
      {
        q: { en: "Which documents are enough for Udyam registration?", hi: "उद्यम पंजीकरण के लिए कौन-से दस्तावेज़ पर्याप्त हैं?" },
        options: [
          { en: "Aadhaar and PAN", hi: "आधार और PAN" },
          { en: "Passport only", hi: "केवल पासपोर्ट" },
          { en: "Electricity bill only", hi: "केवल बिजली बिल" },
        ],
        answer: 0,
      },
      {
        q: { en: "How much does Udyam registration cost?", hi: "उद्यम पंजीकरण की फ़ीस कितनी है?" },
        options: [
          { en: "₹5,000", hi: "₹5,000" },
          { en: "It is free", hi: "यह मुफ़्त है" },
          { en: "₹500 per year", hi: "₹500 प्रति वर्ष" },
        ],
        answer: 1,
      },
      {
        q: { en: "Where do you apply for GST registration?", hi: "GST पंजीकरण के लिए कहाँ आवेदन करते हैं?" },
        options: [
          { en: "gst.gov.in", hi: "gst.gov.in" },
          { en: "At any bank branch", hi: "किसी भी बैंक शाखा में" },
          { en: "On social media", hi: "सोशल मीडिया पर" },
        ],
        answer: 0,
      },
    ],
  },
  {
    step: 2,
    title: { en: "Digitise", hi: "डिजिटल बनें" },
    summary: {
      en: "Turn your shop shelf into a digital catalogue — clear photos, honest prices and good descriptions sell products online.",
      hi: "अपनी दुकान को डिजिटल कैटलॉग में बदलें — साफ़ फ़ोटो, सही दाम और अच्छा विवरण ऑनलाइन बिक्री बढ़ाते हैं।",
    },
    video: {
      youtubeId: "ZFqvFP4GsvI",
      title: { en: "Product photography with your smartphone", hi: "स्मार्टफ़ोन से उत्पाद फ़ोटोग्राफ़ी" },
    },
    sections: [
      {
        heading: { en: "Product photography", hi: "उत्पाद फ़ोटोग्राफ़ी" },
        points: [
          { en: "Use daylight near a window and a plain white or light background.", hi: "खिड़की के पास दिन की रोशनी और सादी सफ़ेद पृष्ठभूमि का उपयोग करें।" },
          { en: "Take 3–5 photos: front, back, close-up of details and the product in use.", hi: "3–5 फ़ोटो लें: आगे, पीछे, बारीकी और उपयोग में उत्पाद।" },
          { en: "Keep the phone steady and the product centred; avoid filters.", hi: "फ़ोन स्थिर रखें, उत्पाद बीच में रखें; फ़िल्टर से बचें।" },
        ],
      },
      {
        heading: { en: "Pricing & digital catalogue", hi: "मूल्य निर्धारण और डिजिटल कैटलॉग" },
        points: [
          { en: "Price = cost + packing + delivery + platform fee + your profit.", hi: "मूल्य = लागत + पैकिंग + डिलीवरी + प्लेटफ़ॉर्म शुल्क + आपका मुनाफ़ा।" },
          { en: "Write name, size/weight, material and use in every listing.", hi: "हर लिस्टिंग में नाम, आकार/वज़न, सामग्री और उपयोग लिखें।" },
          { en: "Use WhatsApp Business catalogue or this portal to share your products.", hi: "उत्पाद साझा करने के लिए WhatsApp Business कैटलॉग या यह पोर्टल उपयोग करें।" },
        ],
      },
    ],
    checklist: [
      { en: "Photograph your top 10 products", hi: "अपने 10 मुख्य उत्पादों की फ़ोटो लें" },
      { en: "Calculate the selling price for each", hi: "हर उत्पाद का बिक्री मूल्य तय करें" },
      { en: "Write a short description for each product", hi: "हर उत्पाद का छोटा विवरण लिखें" },
      { en: "Create your digital catalogue", hi: "अपना डिजिटल कैटलॉग बनाएँ" },
    ],
    quiz: [
      {
        q: { en: "What is the best light for product photos?", hi: "उत्पाद फ़ोटो के लिए सबसे अच्छी रोशनी कौन-सी है?" },
        options: [
          { en: "Natural daylight", hi: "प्राकृतिक दिन की रोशनी" },
          { en: "Coloured disco lights", hi: "रंगीन डिस्को लाइट" },
          { en: "Complete darkness with flash", hi: "पूरा अँधेरा और फ़्लैश" },
        ],
        answer: 0,
      },
      {
        q: { en: "Which cost should be included in the online price?", hi: "ऑनलाइन मूल्य में कौन-सी लागत जोड़नी चाहिए?" },
        options: [
          { en: "Only the purchase cost", hi: "केवल ख़रीद लागत" },
          { en: "Packing, delivery and platform fee too", hi: "पैकिंग, डिलीवरी और प्लेटफ़ॉर्म शुल्क भी" },
          { en: "No cost, keep it random", hi: "कोई लागत नहीं, कुछ भी रखें" },
        ],
        answer: 1,
      },
      {
        q: { en: "How many photos per product are recommended?", hi: "हर उत्पाद की कितनी फ़ोटो सुझाई जाती हैं?" },
        options: [
          { en: "Exactly one", hi: "सिर्फ़ एक" },
          { en: "3 to 5 from different angles", hi: "अलग-अलग कोणों से 3 से 5" },
          { en: "None", hi: "एक भी नहीं" },
        ],
        answer: 1,
      },
    ],
  },
  {
    step: 3,
    title: { en: "Choose Platform", hi: "प्लेटफ़ॉर्म चुनें" },
    summary: {
      en: "Pick where to sell. Big marketplaces bring reach, ONDC brings open access, and your own website builds your brand.",
      hi: "तय करें कहाँ बेचना है। बड़े बाज़ार पहुँच देते हैं, ONDC खुली पहुँच देता है, और अपनी वेबसाइट ब्रांड बनाती है।",
    },
    video: {
      youtubeId: "iayCHfpYh-s",
      title: { en: "7 Steps to Start Ecommerce Business (Amazon, Flipkart, Meesho & Website)", hi: "ई-कॉमर्स बिज़नेस शुरू करने के 7 चरण (Amazon, Flipkart, Meesho और वेबसाइट)" },
    },
    sections: [
      {
        heading: { en: "Marketplaces", hi: "मार्केटप्लेस" },
        points: [
          { en: "Amazon & Flipkart: huge customer base; commission and shipping fees apply.", hi: "Amazon और Flipkart: बहुत बड़ा ग्राहक वर्ग; कमीशन और शिपिंग शुल्क लगता है।" },
          { en: "Meesho: popular for low-cost fashion and home items with low seller fees.", hi: "Meesho: कम कीमत वाले फ़ैशन और घरेलू सामान के लिए लोकप्रिय, कम शुल्क।" },
        ],
      },
      {
        heading: { en: "ONDC & your own website", hi: "ONDC और अपनी वेबसाइट" },
        points: [
          { en: "ONDC (Open Network for Digital Commerce) is a government-backed network — list once, appear on many buyer apps.", hi: "ONDC सरकार समर्थित नेटवर्क है — एक बार लिस्ट करें, कई ख़रीदार ऐप्स पर दिखें।" },
          { en: "Your own website or a local portal like this one keeps customers and data with you.", hi: "अपनी वेबसाइट या इस जैसा स्थानीय पोर्टल ग्राहक और डेटा आपके पास रखता है।" },
          { en: "Start with one platform, learn, then expand.", hi: "एक प्लेटफ़ॉर्म से शुरू करें, सीखें, फिर विस्तार करें।" },
        ],
      },
    ],
    checklist: [
      { en: "Compare fees of 2–3 platforms", hi: "2–3 प्लेटफ़ॉर्म के शुल्क की तुलना करें" },
      { en: "Choose your first platform", hi: "अपना पहला प्लेटफ़ॉर्म चुनें" },
      { en: "Create a seller account", hi: "विक्रेता खाता बनाएँ" },
      { en: "List your first 5 products", hi: "अपने पहले 5 उत्पाद लिस्ट करें" },
    ],
    quiz: [
      {
        q: { en: "What does ONDC stand for?", hi: "ONDC का पूरा नाम क्या है?" },
        options: [
          { en: "Online National Delivery Company", hi: "ऑनलाइन नेशनल डिलीवरी कंपनी" },
          { en: "Open Network for Digital Commerce", hi: "ओपन नेटवर्क फ़ॉर डिजिटल कॉमर्स" },
          { en: "Order Now Deliver Cheap", hi: "ऑर्डर नाउ डिलीवर चीप" },
        ],
        answer: 1,
      },
      {
        q: { en: "What is a key advantage of your own website?", hi: "अपनी वेबसाइट का मुख्य लाभ क्या है?" },
        options: [
          { en: "You keep customer relationships and brand", hi: "ग्राहक संबंध और ब्रांड आपके पास रहता है" },
          { en: "It needs no products", hi: "इसमें उत्पादों की ज़रूरत नहीं" },
          { en: "Customers find it automatically without promotion", hi: "बिना प्रचार के ग्राहक अपने आप आ जाते हैं" },
        ],
        answer: 0,
      },
      {
        q: { en: "What is a smart way to start selling online?", hi: "ऑनलाइन बिक्री शुरू करने का समझदारी भरा तरीका क्या है?" },
        options: [
          { en: "Join every platform on day one", hi: "पहले दिन हर प्लेटफ़ॉर्म से जुड़ें" },
          { en: "Start with one platform, then expand", hi: "एक प्लेटफ़ॉर्म से शुरू करें, फिर बढ़ें" },
          { en: "Wait for customers to call", hi: "ग्राहकों के फ़ोन का इंतज़ार करें" },
        ],
        answer: 1,
      },
    ],
  },
  {
    step: 4,
    title: { en: "Take Payments", hi: "भुगतान लें" },
    summary: {
      en: "Accept money instantly and safely with UPI QR codes and simple online payment options.",
      hi: "UPI QR कोड और आसान ऑनलाइन भुगतान से पैसे तुरंत और सुरक्षित रूप से लें।",
    },
    video: {
      youtubeId: "p-7onthNIjk",
      title: { en: "UPI payments for small businesses", hi: "छोटे व्यवसायों के लिए UPI भुगतान" },
    },
    sections: [
      {
        heading: { en: "UPI QR codes", hi: "UPI QR कोड" },
        points: [
          { en: "Get a free merchant QR from your bank, PhonePe, Google Pay or Paytm for Business.", hi: "अपने बैंक, PhonePe, Google Pay या Paytm for Business से मुफ़्त मर्चेंट QR लें।" },
          { en: "Display the QR at your counter and share it on WhatsApp for remote orders.", hi: "QR काउंटर पर लगाएँ और दूर के ऑर्डर के लिए WhatsApp पर भेजें।" },
          { en: "Use a sound box or SMS alerts to confirm every payment.", hi: "हर भुगतान की पुष्टि के लिए साउंड बॉक्स या SMS अलर्ट का उपयोग करें।" },
        ],
      },
      {
        heading: { en: "Online payment basics & safety", hi: "ऑनलाइन भुगतान की बुनियादी बातें और सुरक्षा" },
        points: [
          { en: "Payment gateways (Razorpay, PayU, Cashfree) let websites accept cards, UPI and net banking.", hi: "पेमेंट गेटवे (Razorpay, PayU, Cashfree) से वेबसाइट पर कार्ड, UPI और नेट बैंकिंग स्वीकार होते हैं।" },
          { en: "Never share your UPI PIN or OTP — you never need a PIN to receive money.", hi: "UPI PIN या OTP कभी साझा न करें — पैसे लेने के लिए PIN की ज़रूरत नहीं होती।" },
          { en: "Check the bank statement, not screenshots, before dispatching orders.", hi: "ऑर्डर भेजने से पहले स्क्रीनशॉट नहीं, बैंक स्टेटमेंट जाँचें।" },
        ],
      },
    ],
    checklist: [
      { en: "Get a merchant UPI QR code", hi: "मर्चेंट UPI QR कोड लें" },
      { en: "Display the QR at the counter", hi: "QR काउंटर पर लगाएँ" },
      { en: "Turn on payment alerts", hi: "भुगतान अलर्ट चालू करें" },
      { en: "Learn about one payment gateway", hi: "किसी एक पेमेंट गेटवे के बारे में जानें" },
    ],
    quiz: [
      {
        q: { en: "Do you need to enter your UPI PIN to receive money?", hi: "क्या पैसे लेने के लिए UPI PIN डालना पड़ता है?" },
        options: [
          { en: "Yes, always", hi: "हाँ, हमेशा" },
          { en: "No, never", hi: "नहीं, कभी नहीं" },
          { en: "Only on Sundays", hi: "केवल रविवार को" },
        ],
        answer: 1,
      },
      {
        q: { en: "How should you confirm a payment?", hi: "भुगतान की पुष्टि कैसे करनी चाहिए?" },
        options: [
          { en: "Trust the customer's screenshot", hi: "ग्राहक के स्क्रीनशॉट पर भरोसा करें" },
          { en: "Check the bank alert or statement", hi: "बैंक अलर्ट या स्टेटमेंट जाँचें" },
          { en: "No need to confirm", hi: "पुष्टि की ज़रूरत नहीं" },
        ],
        answer: 1,
      },
      {
        q: { en: "Which of these is a payment gateway?", hi: "इनमें से कौन पेमेंट गेटवे है?" },
        options: [
          { en: "Razorpay", hi: "Razorpay" },
          { en: "Instagram", hi: "Instagram" },
          { en: "Google Maps", hi: "Google Maps" },
        ],
        answer: 0,
      },
    ],
  },
  {
    step: 5,
    title: { en: "Promote and Track", hi: "प्रचार करें और ट्रैक करें" },
    summary: {
      en: "Bring customers with social media and offers, then use sales analytics to learn what works.",
      hi: "सोशल मीडिया और ऑफ़र से ग्राहक लाएँ, फिर बिक्री विश्लेषण से सीखें कि क्या काम करता है।",
    },
    video: {
      youtubeId: "yx6adWJJ1OQ",
      title: { en: "Digital marketing basics for local shops", hi: "स्थानीय दुकानों के लिए डिजिटल मार्केटिंग की बुनियादी बातें" },
    },
    sections: [
      {
        heading: { en: "Social media & special offers", hi: "सोशल मीडिया और विशेष ऑफ़र" },
        points: [
          { en: "Post product photos and short videos on WhatsApp Status, Instagram and Facebook 3–4 times a week.", hi: "हफ़्ते में 3–4 बार WhatsApp स्टेटस, Instagram और Facebook पर फ़ोटो और छोटे वीडियो डालें।" },
          { en: "Create a free Google Business Profile so nearby customers find you on Maps.", hi: "मुफ़्त Google Business Profile बनाएँ ताकि पास के ग्राहक आपको Maps पर खोज सकें।" },
          { en: "Run festival offers (Diwali, Ugadi, Ramzan) and combo deals to attract new buyers.", hi: "त्योहार ऑफ़र (दिवाली, उगादि, रमज़ान) और कॉम्बो डील से नए ग्राहक आकर्षित करें।" },
        ],
      },
      {
        heading: { en: "Sales analytics", hi: "बिक्री विश्लेषण" },
        points: [
          { en: "Track revenue, orders and product views every week.", hi: "हर हफ़्ते राजस्व, ऑर्डर और उत्पाद व्यू ट्रैक करें।" },
          { en: "Stock more of best-sellers and improve photos of products with many views but few sales.", hi: "सबसे ज़्यादा बिकने वाले उत्पाद अधिक रखें, और ज़्यादा व्यू पर कम बिक्री वाले उत्पादों की फ़ोटो सुधारें।" },
          { en: "Use the Analytics dashboard in this portal to see trends.", hi: "रुझान देखने के लिए इस पोर्टल का Analytics डैशबोर्ड उपयोग करें।" },
        ],
      },
    ],
    checklist: [
      { en: "Create a Google Business Profile", hi: "Google Business Profile बनाएँ" },
      { en: "Plan a weekly social media post schedule", hi: "साप्ताहिक सोशल मीडिया पोस्ट योजना बनाएँ" },
      { en: "Plan one special offer this month", hi: "इस महीने एक विशेष ऑफ़र की योजना बनाएँ" },
      { en: "Review your sales analytics weekly", hi: "हर हफ़्ते अपना बिक्री विश्लेषण देखें" },
    ],
    quiz: [
      {
        q: { en: "What helps nearby customers find your shop on Google Maps?", hi: "Google Maps पर आपकी दुकान खोजने में पास के ग्राहकों की मदद क्या करता है?" },
        options: [
          { en: "Google Business Profile", hi: "Google Business Profile" },
          { en: "A printed visiting card", hi: "छपा हुआ विज़िटिंग कार्ड" },
          { en: "Nothing can help", hi: "कुछ भी मदद नहीं कर सकता" },
        ],
        answer: 0,
      },
      {
        q: { en: "A product has many views but few sales. What should you try?", hi: "किसी उत्पाद के व्यू ज़्यादा पर बिक्री कम है। क्या करें?" },
        options: [
          { en: "Delete the shop", hi: "दुकान बंद कर दें" },
          { en: "Improve photos, description or price", hi: "फ़ोटो, विवरण या मूल्य सुधारें" },
          { en: "Double the price", hi: "कीमत दोगुनी करें" },
        ],
        answer: 1,
      },
      {
        q: { en: "How often should you review sales analytics?", hi: "बिक्री विश्लेषण कितनी बार देखना चाहिए?" },
        options: [
          { en: "Once every few years", hi: "कुछ सालों में एक बार" },
          { en: "Regularly, e.g. weekly", hi: "नियमित रूप से, जैसे हर हफ़्ते" },
          { en: "Never", hi: "कभी नहीं" },
        ],
        answer: 1,
      },
    ],
  },
];
