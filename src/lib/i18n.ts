// Every visible label on the invitation comes from `config.labels`. A language pick
// seeds them from the sets below; hosts can then edit any label in any language.

export type BaseLabels = {
  invited: string; // "You are invited"
  forGuest: string; // "For {name}"
  openHint: string;
  soundHint: string; // "Tap the seal to open."
  musicOn: string;
  musicOff: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  today: string; // "Today is the day."
  scheduleMany: string; // "The days"
  scheduleOne: string; // "The plan"
  timesNote: string; // "All times are {tz}"
  when: string;
  where: string;
  wear: string;
  onwards: string;
  to: string;
  addToCalendar: string;
  venue: string;
  openMaps: string;
  showMap: string;
  gettingThere: string;
  stayingOver: string;
  moments: string;
  rsvp: string;
  rsvpTitle: string;
  rsvpTicketTitle: string;
  rsvpNote: string;
  rsvpTicketNote: string;
  yourName: string;
  willYouJoin: string;
  accept: string;
  decline: string;
  company: string;
  email: string;
  howMany: string;
  whichDays: string;
  anythingElse: string;
  anythingElsePlaceholder: string;
  sendReply: string;
  confirmTicket: string;
  sending: string;
  sendWhatsApp: string;
  orWhatsApp: string;
  orEmail: string;
  replyBy: string; // "Please reply by {date}."
  thanksYes: string;
  thanksNo: string;
  admitOne: string;
  showAtDoor: string;
  checkedIn: string;
  backToInvite: string;
};

export type SectionLabels = {
  stay: string;
  stayHeading: string;
  travel: string;
  travelHeading: string;
  faq: string;
  faqHeading: string;
  party: string;
  partyHeading: string;
  viewHotel: string;
  lostCall: string;
  payUpi: string;
  deleteReply: string;
  replyDeleted: string;
  deleting: string;
  deleteConfirm: string;
  couple: string;
  directions: string;
  blessings: string;
  blessingsNote: string;
  blessingsShort: string;
  wishLabel: string;
  sendWish: string;
  wishThanks: string;
  wishHeading: string;
  dayNoteLabel: string;
  opensOn: string;
  daysToGo: string;
  tapToOpen: string;
  previewOpens: string;
  call: string;
  saveDate: string;
};
export type Labels = BaseLabels & SectionLabels;

export { LANGUAGES, language, fill, type Language } from "./languages";

const en: BaseLabels = {
  invited: "You are invited",
  forGuest: "For {name}",
  openHint: "Tap the seal to open. Sound on.",
  soundHint: "Tap the seal to open.",
  musicOn: "Music on",
  musicOff: "Music off",
  days: "days",
  hours: "hours",
  minutes: "minutes",
  seconds: "seconds",
  today: "Today is the day.",
  scheduleMany: "The days",
  scheduleOne: "The plan",
  timesNote: "All times are {tz}",
  when: "When",
  where: "Where",
  wear: "Wear",
  onwards: "onwards",
  to: "to",
  addToCalendar: "Add to calendar",
  venue: "The venue",
  openMaps: "Open in Maps",
  showMap: "Show map",
  gettingThere: "Getting there",
  stayingOver: "Staying over",
  moments: "Moments",
  rsvp: "RSVP",
  rsvpTitle: "Tell us you’re coming",
  rsvpTicketTitle: "Reserve your seat",
  rsvpNote: "One reply per household is plenty.",
  rsvpTicketNote: "Confirm and your QR ticket appears right here.",
  yourName: "Your name",
  willYouJoin: "Will you join us?",
  accept: "Joyfully accept",
  decline: "Regretfully decline",
  company: "Company",
  email: "Email",
  howMany: "How many of you",
  whichDays: "Which days",
  anythingElse: "Anything we should know",
  anythingElsePlaceholder: "Allergies, access needs, a song request",
  sendReply: "Send reply",
  confirmTicket: "Confirm & get ticket",
  sending: "Sending",
  sendWhatsApp: "Send on WhatsApp",
  orWhatsApp: "or reply on WhatsApp",
  orEmail: "or send by email",
  replyBy: "Please reply by {date}.",
  thanksYes: "Thank you. We’ll see you there.",
  thanksNo: "Thank you for letting us know. We’ll miss you.",
  admitOne: "Admit one",
  showAtDoor: "Show this at the door. A screenshot works.",
  checkedIn: "Checked in",
  backToInvite: "Back to the invitation",
};

const hi: BaseLabels = {
  ...en,
  invited: "आप आमंत्रित हैं",
  forGuest: "{name} के लिए",
  openHint: "खोलने के लिए मुहर छुएँ। आवाज़ चालू रखें।",
  soundHint: "खोलने के लिए मुहर छुएँ।",
  musicOn: "संगीत चालू",
  musicOff: "संगीत बंद",
  days: "दिन",
  hours: "घंटे",
  minutes: "मिनट",
  seconds: "सेकंड",
  today: "आज ही वह दिन है।",
  scheduleMany: "कार्यक्रम",
  scheduleOne: "कार्यक्रम",
  timesNote: "सभी समय {tz} के अनुसार",
  when: "कब",
  where: "कहाँ",
  wear: "पहनावा",
  onwards: "से",
  to: "से",
  addToCalendar: "कैलेंडर में जोड़ें",
  venue: "स्थान",
  openMaps: "मैप में खोलें",
  showMap: "मैप दिखाएँ",
  gettingThere: "पहुँचने का रास्ता",
  stayingOver: "ठहरने की व्यवस्था",
  moments: "यादें",
  rsvp: "उत्तर दें",
  rsvpTitle: "बताइए, आप आ रहे हैं",
  rsvpTicketTitle: "अपनी सीट पक्की करें",
  rsvpNote: "एक परिवार से एक उत्तर काफ़ी है।",
  rsvpTicketNote: "पुष्टि करें, आपका QR टिकट यहीं दिखेगा।",
  yourName: "आपका नाम",
  willYouJoin: "क्या आप आएँगे?",
  accept: "सहर्ष स्वीकार",
  decline: "खेद है, नहीं आ पाएँगे",
  company: "संस्था",
  email: "ईमेल",
  howMany: "कितने लोग",
  whichDays: "किन दिनों",
  anythingElse: "कुछ और जो हमें जानना चाहिए",
  anythingElsePlaceholder: "एलर्जी, विशेष ज़रूरत, कोई गाना",
  sendReply: "उत्तर भेजें",
  confirmTicket: "पुष्टि करें और टिकट पाएँ",
  sending: "भेजा जा रहा है",
  sendWhatsApp: "WhatsApp पर भेजें",
  orWhatsApp: "या WhatsApp पर उत्तर दें",
  orEmail: "या ईमेल करें",
  replyBy: "कृपया {date} तक उत्तर दें।",
  thanksYes: "धन्यवाद। वहाँ मिलते हैं।",
  thanksNo: "बताने के लिए धन्यवाद। आपकी कमी खलेगी।",
  admitOne: "एक व्यक्ति के लिए प्रवेश",
  showAtDoor: "प्रवेश द्वार पर यह दिखाएँ। स्क्रीनशॉट भी चलेगा।",
  checkedIn: "चेक-इन हो गया",
  backToInvite: "निमंत्रण पर वापस जाएँ",
};

const ta: BaseLabels = {
  ...en,
  invited: "உங்களை அழைக்கிறோம்",
  forGuest: "{name} அவர்களுக்கு",
  openHint: "திறக்க முத்திரையைத் தொடவும். ஒலியை இயக்கவும்.",
  soundHint: "திறக்க முத்திரையைத் தொடவும்.",
  musicOn: "இசை இயக்கம்",
  musicOff: "இசை நிறுத்தம்",
  days: "நாட்கள்",
  hours: "மணி",
  minutes: "நிமிடம்",
  seconds: "வினாடி",
  today: "இன்றே அந்த நாள்.",
  scheduleMany: "நிகழ்வுகள்",
  scheduleOne: "நிகழ்வு",
  timesNote: "அனைத்து நேரமும் {tz}",
  when: "எப்போது",
  where: "எங்கே",
  wear: "உடை",
  onwards: "முதல்",
  to: "முதல்",
  addToCalendar: "காலெண்டரில் சேர்க்க",
  venue: "இடம்",
  openMaps: "வரைபடத்தில் காண",
  showMap: "வரைபடத்தைக் காட்டு",
  gettingThere: "வழி",
  stayingOver: "தங்குமிடம்",
  moments: "நினைவுகள்",
  rsvp: "பதில்",
  rsvpTitle: "வருகிறீர்கள் என்று சொல்லுங்கள்",
  rsvpTicketTitle: "இருக்கையை உறுதி செய்யுங்கள்",
  rsvpNote: "ஒரு குடும்பத்திற்கு ஒரு பதில் போதும்.",
  rsvpTicketNote: "உறுதி செய்தால் QR டிக்கெட் இங்கே தோன்றும்.",
  yourName: "உங்கள் பெயர்",
  willYouJoin: "வருவீர்களா?",
  accept: "மகிழ்ச்சியுடன் வருகிறேன்",
  decline: "மன்னிக்கவும், வர இயலாது",
  company: "நிறுவனம்",
  email: "மின்னஞ்சல்",
  howMany: "எத்தனை பேர்",
  whichDays: "எந்த நாட்கள்",
  anythingElse: "நாங்கள் அறிய வேண்டியது",
  anythingElsePlaceholder: "ஒவ்வாமை, சிறப்புத் தேவைகள், ஒரு பாடல்",
  sendReply: "பதில் அனுப்பு",
  confirmTicket: "உறுதி செய்து டிக்கெட் பெறு",
  sending: "அனுப்புகிறது",
  sendWhatsApp: "WhatsApp-இல் அனுப்பு",
  orWhatsApp: "அல்லது WhatsApp-இல் பதிலளிக்க",
  orEmail: "அல்லது மின்னஞ்சல் அனுப்ப",
  replyBy: "{date}-க்குள் பதிலளிக்கவும்.",
  thanksYes: "நன்றி. அங்கே சந்திப்போம்.",
  thanksNo: "தெரிவித்ததற்கு நன்றி. உங்களை மிஸ் செய்வோம்.",
  admitOne: "ஒருவருக்கு அனுமதி",
  showAtDoor: "நுழைவாயிலில் இதைக் காட்டவும். ஸ்கிரீன்ஷாட் போதும்.",
  checkedIn: "செக்-இன் ஆனது",
  backToInvite: "அழைப்பிதழுக்குத் திரும்ப",
};

const ar: BaseLabels = {
  ...en,
  invited: "أنتم مدعوون",
  forGuest: "إلى {name}",
  openHint: "المس الختم للفتح. شغّل الصوت.",
  soundHint: "المس الختم للفتح.",
  musicOn: "الموسيقى تعمل",
  musicOff: "الموسيقى متوقفة",
  days: "أيام",
  hours: "ساعات",
  minutes: "دقائق",
  seconds: "ثوانٍ",
  today: "اليوم هو الموعد.",
  scheduleMany: "البرنامج",
  scheduleOne: "البرنامج",
  timesNote: "جميع الأوقات بتوقيت {tz}",
  when: "متى",
  where: "أين",
  wear: "الزي",
  onwards: "فصاعدًا",
  to: "إلى",
  addToCalendar: "أضف إلى التقويم",
  venue: "المكان",
  openMaps: "افتح في الخرائط",
  showMap: "اعرض الخريطة",
  gettingThere: "كيفية الوصول",
  stayingOver: "الإقامة",
  moments: "لحظات",
  rsvp: "تأكيد الحضور",
  rsvpTitle: "أخبرونا بحضوركم",
  rsvpTicketTitle: "احجز مقعدك",
  rsvpNote: "رد واحد لكل عائلة يكفي.",
  rsvpTicketNote: "أكّد وستظهر تذكرة QR هنا.",
  yourName: "اسمك",
  willYouJoin: "هل ستنضمون إلينا؟",
  accept: "نقبل بسرور",
  decline: "نعتذر عن الحضور",
  company: "الشركة",
  email: "البريد الإلكتروني",
  howMany: "كم عددكم",
  whichDays: "أي الأيام",
  anythingElse: "أي شيء يجب أن نعرفه",
  anythingElsePlaceholder: "حساسية، احتياجات خاصة، أغنية مفضلة",
  sendReply: "أرسل الرد",
  confirmTicket: "أكّد واحصل على التذكرة",
  sending: "جارٍ الإرسال",
  sendWhatsApp: "أرسل عبر واتساب",
  orWhatsApp: "أو الرد عبر واتساب",
  orEmail: "أو عبر البريد الإلكتروني",
  replyBy: "يرجى الرد قبل {date}.",
  thanksYes: "شكرًا لكم. نراكم هناك.",
  thanksNo: "شكرًا لإخبارنا. سنفتقدكم.",
  admitOne: "دخول لشخص واحد",
  showAtDoor: "أظهر هذا عند الباب. لقطة الشاشة تكفي.",
  checkedIn: "تم تسجيل الدخول",
  backToInvite: "العودة إلى الدعوة",
};

const es: BaseLabels = {
  ...en,
  invited: "Estás invitado",
  forGuest: "Para {name}",
  openHint: "Toca el sello para abrir. Activa el sonido.",
  soundHint: "Toca el sello para abrir.",
  musicOn: "Música activada",
  musicOff: "Música apagada",
  days: "días",
  hours: "horas",
  minutes: "minutos",
  seconds: "segundos",
  today: "Hoy es el día.",
  scheduleMany: "Los días",
  scheduleOne: "El plan",
  timesNote: "Todos los horarios en {tz}",
  when: "Cuándo",
  where: "Dónde",
  wear: "Vestimenta",
  onwards: "en adelante",
  to: "a",
  addToCalendar: "Añadir al calendario",
  venue: "El lugar",
  openMaps: "Abrir en Maps",
  showMap: "Ver mapa",
  gettingThere: "Cómo llegar",
  stayingOver: "Alojamiento",
  moments: "Momentos",
  rsvp: "Confirmar",
  rsvpTitle: "Dinos que vienes",
  rsvpTicketTitle: "Reserva tu asiento",
  rsvpNote: "Basta una respuesta por familia.",
  rsvpTicketNote: "Confirma y tu entrada QR aparecerá aquí.",
  yourName: "Tu nombre",
  willYouJoin: "¿Nos acompañas?",
  accept: "Acepto con alegría",
  decline: "Lamento no poder ir",
  company: "Empresa",
  email: "Correo",
  howMany: "Cuántos sois",
  whichDays: "Qué días",
  anythingElse: "Algo que debamos saber",
  anythingElsePlaceholder: "Alergias, accesibilidad, una canción",
  sendReply: "Enviar respuesta",
  confirmTicket: "Confirmar y obtener entrada",
  sending: "Enviando",
  sendWhatsApp: "Enviar por WhatsApp",
  orWhatsApp: "o responder por WhatsApp",
  orEmail: "o enviar por correo",
  replyBy: "Responde antes del {date}.",
  thanksYes: "Gracias. Nos vemos allí.",
  thanksNo: "Gracias por avisar. Te echaremos de menos.",
  admitOne: "Entrada individual",
  showAtDoor: "Muestra esto en la puerta. Vale una captura.",
  checkedIn: "Registrado",
  backToInvite: "Volver a la invitación",
};

const fr: BaseLabels = {
  ...en,
  invited: "Vous êtes invité",
  forGuest: "Pour {name}",
  openHint: "Touchez le sceau pour ouvrir. Activez le son.",
  soundHint: "Touchez le sceau pour ouvrir.",
  musicOn: "Musique activée",
  musicOff: "Musique coupée",
  days: "jours",
  hours: "heures",
  minutes: "minutes",
  seconds: "secondes",
  today: "C’est aujourd’hui.",
  scheduleMany: "Le programme",
  scheduleOne: "Le programme",
  timesNote: "Heures en {tz}",
  when: "Quand",
  where: "Où",
  wear: "Tenue",
  onwards: "et après",
  to: "à",
  addToCalendar: "Ajouter au calendrier",
  venue: "Le lieu",
  openMaps: "Ouvrir dans Maps",
  showMap: "Afficher la carte",
  gettingThere: "S’y rendre",
  stayingOver: "Hébergement",
  moments: "Moments",
  rsvp: "Répondre",
  rsvpTitle: "Dites-nous que vous venez",
  rsvpTicketTitle: "Réservez votre place",
  rsvpNote: "Une réponse par foyer suffit.",
  rsvpTicketNote: "Confirmez et votre billet QR s’affiche ici.",
  yourName: "Votre nom",
  willYouJoin: "Serez-vous des nôtres ?",
  accept: "Avec plaisir",
  decline: "Avec regret, non",
  company: "Société",
  email: "E-mail",
  howMany: "Combien serez-vous",
  whichDays: "Quels jours",
  anythingElse: "À savoir",
  anythingElsePlaceholder: "Allergies, accessibilité, une chanson",
  sendReply: "Envoyer",
  confirmTicket: "Confirmer et obtenir le billet",
  sending: "Envoi",
  sendWhatsApp: "Envoyer sur WhatsApp",
  orWhatsApp: "ou répondre sur WhatsApp",
  orEmail: "ou par e-mail",
  replyBy: "Merci de répondre avant le {date}.",
  thanksYes: "Merci. À très vite.",
  thanksNo: "Merci de nous l’avoir dit. Vous nous manquerez.",
  admitOne: "Une personne",
  showAtDoor: "Présentez ceci à l’entrée. Une capture d’écran suffit.",
  checkedIn: "Enregistré",
  backToInvite: "Retour à l’invitation",
};

const SETS: Record<string, BaseLabels> = { en, hi, ta, ar, es, fr };

// Wording for the newer sections (stay, travel, Q & A, wedding party) and for deleting a reply.
// Written for review by a native speaker before launch: see docs/AUDIT.md.
const SECTION: Record<string, SectionLabels> = {
  en: { stay: "Where to stay", stayHeading: "Rooms near the venue", travel: "Travel", travelHeading: "Getting here", faq: "Q & A", faqHeading: "Good to know", party: "Wedding party", partyHeading: "The people beside us", viewHotel: "View the hotel", lostCall: "Lost on the way? Call us", payUpi: "Pay with UPI", deleteReply: "Delete my reply", replyDeleted: "Your reply has been deleted.", deleting: "Deleting", deleteConfirm: "Delete your reply? The hosts will no longer see it.", couple: "The couple", saveDate: "Save the date", directions: "Directions", call: "Call", blessings: "Send your blessings", blessingsNote: "Leave a blessing or a warm message for the family.", blessingsShort: "Blessings", wishLabel: "Your blessing", sendWish: "Send blessing", wishThanks: "Thank you. Your blessing has reached the family.", wishHeading: "Leave a wish", dayNoteLabel: "A note for the day", opensOn: "Opens on {date}", daysToGo: "{n} days to go", tapToOpen: "Tap to open", previewOpens: "Guests can open this on {date}" },
  hi: { stay: "ठहरने की जगह", stayHeading: "स्थल के पास कमरे", travel: "यात्रा", travelHeading: "यहाँ कैसे पहुँचें", faq: "प्रश्न और उत्तर", faqHeading: "जानने योग्य बातें", party: "विवाह मंडली", partyHeading: "हमारे अपने लोग", viewHotel: "होटल देखें", lostCall: "रास्ता भटक गए? हमें फ़ोन करें", payUpi: "UPI से भेजें", deleteReply: "मेरा उत्तर हटाएँ", replyDeleted: "आपका उत्तर हटा दिया गया है।", deleting: "हटाया जा रहा है", deleteConfirm: "उत्तर हटाएँ? मेज़बान इसे फिर नहीं देख पाएँगे।", couple: "वर और वधू", saveDate: "तारीख़ याद रखें", directions: "रास्ता देखें", call: "कॉल करें", blessings: "अपना आशीर्वाद भेजें", blessingsNote: "परिवार के लिए आशीर्वाद या शुभकामना लिखें।", blessingsShort: "आशीर्वाद", wishLabel: "आपका आशीर्वाद", sendWish: "आशीर्वाद भेजें", wishThanks: "धन्यवाद। आपका आशीर्वाद परिवार तक पहुँच गया है।", wishHeading: "शुभकामना लिखें", dayNoteLabel: "उस दिन के लिए एक संदेश", opensOn: "{date} को खुलेगा", daysToGo: "{n} दिन बाकी", tapToOpen: "खोलने के लिए छुएँ", previewOpens: "मेहमान इसे {date} को खोल सकेंगे" },
  ta: { stay: "தங்குமிடம்", stayHeading: "மண்டபத்திற்கு அருகிலுள்ள அறைகள்", travel: "பயணம்", travelHeading: "இங்கே வருவது எப்படி", faq: "கேள்வி பதில்", faqHeading: "தெரிந்து கொள்ள", party: "திருமணக் குழு", partyHeading: "எங்களுடன் இருப்பவர்கள்", viewHotel: "ஹோட்டலைப் பார்க்க", lostCall: "வழி தெரியவில்லையா? அழையுங்கள்", payUpi: "UPI மூலம் அனுப்ப", deleteReply: "என் பதிலை நீக்கு", replyDeleted: "உங்கள் பதில் நீக்கப்பட்டது.", deleting: "நீக்குகிறது", deleteConfirm: "பதிலை நீக்கவா? விருந்தினர் அழைப்பாளர்கள் இனி இதைப் பார்க்க முடியாது.", couple: "மணமக்கள்", saveDate: "தேதியை நினைவில் கொள்ளுங்கள்", directions: "வழி", call: "அழைக்க", blessings: "உங்கள் ஆசிகளை அனுப்புங்கள்", blessingsNote: "குடும்பத்திற்கு உங்கள் ஆசியையோ வாழ்த்தையோ எழுதுங்கள்.", blessingsShort: "ஆசிகள்", wishLabel: "உங்கள் ஆசி", sendWish: "ஆசியை அனுப்பு", wishThanks: "நன்றி. உங்கள் ஆசி குடும்பத்தைச் சென்றடைந்தது.", wishHeading: "வாழ்த்து எழுதுங்கள்", dayNoteLabel: "அந்த நாளுக்கான ஒரு குறிப்பு", opensOn: "{date} அன்று திறக்கும்", daysToGo: "இன்னும் {n} நாட்கள்", tapToOpen: "திறக்கத் தொடுங்கள்", previewOpens: "விருந்தினர்கள் இதை {date} அன்று திறக்கலாம்" },
  ar: { stay: "الإقامة", stayHeading: "غرف قريبة من القاعة", travel: "السفر", travelHeading: "كيف تصلون إلينا", faq: "أسئلة وأجوبة", faqHeading: "معلومات مفيدة", party: "مرافقو العروسين", partyHeading: "من يقفون بجانبنا", viewHotel: "عرض الفندق", lostCall: "ضللتم الطريق؟ اتصلوا بنا", payUpi: "الدفع عبر UPI", deleteReply: "حذف ردي", replyDeleted: "تم حذف ردك.", deleting: "جارٍ الحذف", deleteConfirm: "هل تريد حذف ردك؟ لن يراه المضيفون بعد الآن.", couple: "العروسان", saveDate: "احفظوا الموعد", directions: "الاتجاهات", call: "اتصال", blessings: "أرسلوا دعواتكم", blessingsNote: "اكتبوا دعاءً أو رسالة طيبة للعائلة.", blessingsShort: "الدعوات", wishLabel: "دعاؤكم", sendWish: "أرسل الدعاء", wishThanks: "شكرًا. وصل دعاؤكم إلى العائلة.", wishHeading: "اكتبوا أمنية", dayNoteLabel: "رسالة لذلك اليوم", opensOn: "تُفتح في {date}", daysToGo: "بقي {n} يومًا", tapToOpen: "انقر للفتح", previewOpens: "يمكن للضيوف فتحها في {date}" },
  es: { stay: "Alojamiento", stayHeading: "Habitaciones cerca del lugar", travel: "Viaje", travelHeading: "Cómo llegar", faq: "Preguntas y respuestas", faqHeading: "Es bueno saber", party: "Cortejo nupcial", partyHeading: "Quienes nos acompañan", viewHotel: "Ver el hotel", lostCall: "¿Perdidos? Llámenos", payUpi: "Pagar con UPI", deleteReply: "Eliminar mi respuesta", replyDeleted: "Tu respuesta ha sido eliminada.", deleting: "Eliminando", deleteConfirm: "¿Eliminar tu respuesta? Los anfitriones ya no la verán.", couple: "Los novios", saveDate: "Reserva la fecha", directions: "Cómo llegar", call: "Llamar", blessings: "Envía tus buenos deseos", blessingsNote: "Deja una bendición o un mensaje cariñoso para la familia.", blessingsShort: "Deseos", wishLabel: "Tu buen deseo", sendWish: "Enviar deseo", wishThanks: "Gracias. Tu deseo ha llegado a la familia.", wishHeading: "Deja un deseo", dayNoteLabel: "Una nota para el día", opensOn: "Se abre el {date}", daysToGo: "Faltan {n} días", tapToOpen: "Toca para abrir", previewOpens: "Los invitados podrán abrirla el {date}" },
  fr: { stay: "Hébergement", stayHeading: "Chambres près du lieu", travel: "Voyage", travelHeading: "Comment venir", faq: "Questions et réponses", faqHeading: "Bon à savoir", party: "Cortège", partyHeading: "Ceux qui nous entourent", viewHotel: "Voir l'hôtel", lostCall: "Perdus ? Appelez-nous", payUpi: "Payer avec UPI", deleteReply: "Supprimer ma réponse", replyDeleted: "Votre réponse a été supprimée.", deleting: "Suppression", deleteConfirm: "Supprimer votre réponse ? Les hôtes ne la verront plus.", couple: "Les mariés", saveDate: "Réservez la date", directions: "Itinéraire", call: "Appeler", blessings: "Envoyez vos vœux", blessingsNote: "Laissez une bénédiction ou un mot chaleureux pour la famille.", blessingsShort: "Vœux", wishLabel: "Votre vœu", sendWish: "Envoyer mon vœu", wishThanks: "Merci. Votre vœu est bien arrivé à la famille.", wishHeading: "Laissez un vœu", dayNoteLabel: "Un mot pour le jour J", opensOn: "S'ouvre le {date}", daysToGo: "Plus que {n} jours", tapToOpen: "Touchez pour ouvrir", previewOpens: "Les invités pourront l'ouvrir le {date}" },
  te: { stay: "బస", stayHeading: "వేదికకు దగ్గరలో గదులు", travel: "ప్రయాణం", travelHeading: "ఇక్కడికి ఎలా రావాలి", faq: "ప్రశ్నలు - సమాధానాలు", faqHeading: "తెలుసుకోవాల్సినవి", party: "పెళ్లి బృందం", partyHeading: "మాతో ఉన్నవారు", viewHotel: "హోటల్ చూడండి", lostCall: "దారి తప్పారా? మాకు కాల్ చేయండి", payUpi: "UPI ద్వారా పంపండి", deleteReply: "నా సమాధానాన్ని తొలగించు", replyDeleted: "మీ సమాధానం తొలగించబడింది.", deleting: "తొలగిస్తోంది", deleteConfirm: "సమాధానాన్ని తొలగించాలా? ఆతిథ్యులకు ఇది ఇక కనిపించదు.", couple: "వధూవరులు", saveDate: "తేదీని గుర్తుంచుకోండి", directions: "దారి", call: "కాల్ చేయండి", blessings: "మీ ఆశీస్సులు పంపండి", blessingsNote: "కుటుంబానికి మీ ఆశీస్సు లేదా శుభాకాంక్షలు రాయండి.", blessingsShort: "ఆశీస్సులు", wishLabel: "మీ ఆశీస్సు", sendWish: "ఆశీస్సు పంపండి", wishThanks: "ధన్యవాదాలు. మీ ఆశీస్సు కుటుంబానికి చేరింది.", wishHeading: "శుభాకాంక్షలు రాయండి", dayNoteLabel: "ఆ రోజు కోసం ఒక మాట", opensOn: "{date} న తెరుచుకుంటుంది", daysToGo: "ఇంకా {n} రోజులు", tapToOpen: "తెరవడానికి తాకండి", previewOpens: "అతిథులు దీన్ని {date} న తెరవగలరు" },
  kn: { stay: "ವಾಸ್ತವ್ಯ", stayHeading: "ಸ್ಥಳದ ಬಳಿ ಕೊಠಡಿಗಳು", travel: "ಪ್ರಯಾಣ", travelHeading: "ಇಲ್ಲಿಗೆ ಹೇಗೆ ಬರುವುದು", faq: "ಪ್ರಶ್ನೆ ಉತ್ತರ", faqHeading: "ತಿಳಿಯಬೇಕಾದದ್ದು", party: "ಮದುವೆ ತಂಡ", partyHeading: "ನಮ್ಮೊಂದಿಗಿರುವವರು", viewHotel: "ಹೋಟೆಲ್ ನೋಡಿ", lostCall: "ದಾರಿ ತಪ್ಪಿದ್ದೀರಾ? ನಮಗೆ ಕರೆ ಮಾಡಿ", payUpi: "UPI ಮೂಲಕ ಕಳುಹಿಸಿ", deleteReply: "ನನ್ನ ಉತ್ತರವನ್ನು ಅಳಿಸಿ", replyDeleted: "ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಅಳಿಸಲಾಗಿದೆ.", deleting: "ಅಳಿಸುತ್ತಿದೆ", deleteConfirm: "ಉತ್ತರವನ್ನು ಅಳಿಸಬೇಕೇ? ಆತಿಥೇಯರಿಗೆ ಇದು ಇನ್ನು ಕಾಣಿಸುವುದಿಲ್ಲ.", couple: "ವಧೂವರರು", saveDate: "ದಿನಾಂಕವನ್ನು ನೆನಪಿಡಿ", directions: "ದಾರಿ", call: "ಕರೆ ಮಾಡಿ", blessings: "ನಿಮ್ಮ ಆಶೀರ್ವಾದ ಕಳುಹಿಸಿ", blessingsNote: "ಕುಟುಂಬಕ್ಕೆ ಆಶೀರ್ವಾದ ಅಥವಾ ಶುಭಾಶಯ ಬರೆಯಿರಿ.", blessingsShort: "ಆಶೀರ್ವಾದ", wishLabel: "ನಿಮ್ಮ ಆಶೀರ್ವಾದ", sendWish: "ಆಶೀರ್ವಾದ ಕಳುಹಿಸಿ", wishThanks: "ಧನ್ಯವಾದ. ನಿಮ್ಮ ಆಶೀರ್ವಾದ ಕುಟುಂಬವನ್ನು ತಲುಪಿದೆ.", wishHeading: "ಶುಭಾಶಯ ಬರೆಯಿರಿ", dayNoteLabel: "ಆ ದಿನಕ್ಕಾಗಿ ಒಂದು ಸಂದೇಶ", opensOn: "{date} ರಂದು ತೆರೆಯುತ್ತದೆ", daysToGo: "ಇನ್ನೂ {n} ದಿನಗಳು", tapToOpen: "ತೆರೆಯಲು ಸ್ಪರ್ಶಿಸಿ", previewOpens: "ಅತಿಥಿಗಳು ಇದನ್ನು {date} ರಂದು ತೆರೆಯಬಹುದು" },
  ur: { stay: "قیام", stayHeading: "مقام کے قریب کمرے", travel: "سفر", travelHeading: "یہاں کیسے پہنچیں", faq: "سوال و جواب", faqHeading: "جاننے کی باتیں", party: "ہمراہی", partyHeading: "ہمارے ساتھ کھڑے لوگ", viewHotel: "ہوٹل دیکھیں", lostCall: "راستہ بھول گئے؟ ہمیں کال کریں", payUpi: "UPI سے بھیجیں", deleteReply: "میرا جواب حذف کریں", replyDeleted: "آپ کا جواب حذف کر دیا گیا ہے۔", deleting: "حذف ہو رہا ہے", deleteConfirm: "جواب حذف کریں؟ میزبان اسے مزید نہیں دیکھ سکیں گے۔", couple: "دولہا دلہن", saveDate: "تاریخ یاد رکھیں", directions: "راستہ", call: "کال کریں", blessings: "اپنی دعائیں بھیجیں", blessingsNote: "خاندان کے لیے دعا یا نیک خواہش لکھیں۔", blessingsShort: "دعائیں", wishLabel: "آپ کی دعا", sendWish: "دعا بھیجیں", wishThanks: "شکریہ۔ آپ کی دعا خاندان تک پہنچ گئی ہے۔", wishHeading: "نیک خواہش لکھیں", dayNoteLabel: "اس دن کے لیے ایک پیغام", opensOn: "{date} کو کھلے گا", daysToGo: "{n} دن باقی", tapToOpen: "کھولنے کے لیے چھوئیں", previewOpens: "مہمان اسے {date} کو کھول سکیں گے" },
  he: { stay: "לינה", stayHeading: "חדרים ליד האולם", travel: "נסיעה", travelHeading: "איך מגיעים", faq: "שאלות ותשובות", faqHeading: "טוב לדעת", party: "המלווים", partyHeading: "מי שלצדנו", viewHotel: "לצפייה במלון", lostCall: "הלכתם לאיבוד? התקשרו אלינו", payUpi: "תשלום ב-UPI", deleteReply: "מחקו את התגובה שלי", replyDeleted: "התגובה שלך נמחקה.", deleting: "מוחק", deleteConfirm: "למחוק את התגובה? המארחים לא יראו אותה יותר.", couple: "בני הזוג", saveDate: "שמרו את התאריך", directions: "הוראות הגעה", call: "התקשרו", blessings: "שלחו את ברכותיכם", blessingsNote: "השאירו ברכה או מילה חמה למשפחה.", blessingsShort: "ברכות", wishLabel: "הברכה שלכם", sendWish: "שליחת ברכה", wishThanks: "תודה. הברכה שלכם הגיעה למשפחה.", wishHeading: "השאירו ברכה", dayNoteLabel: "מכתב ליום עצמו", opensOn: "ייפתח ב-{date}", daysToGo: "עוד {n} ימים", tapToOpen: "הקישו לפתיחה", previewOpens: "האורחים יוכלו לפתוח אותו ב-{date}" },
  pa: { stay: "ਠਹਿਰਨ ਦੀ ਥਾਂ", stayHeading: "ਸਥਾਨ ਦੇ ਨੇੜੇ ਕਮਰੇ", travel: "ਸਫ਼ਰ", travelHeading: "ਇੱਥੇ ਕਿਵੇਂ ਪਹੁੰਚਣਾ ਹੈ", faq: "ਸਵਾਲ ਅਤੇ ਜਵਾਬ", faqHeading: "ਜਾਣਨ ਵਾਲੀਆਂ ਗੱਲਾਂ", party: "ਵਿਆਹ ਦੀ ਟੋਲੀ", partyHeading: "ਸਾਡੇ ਨਾਲ ਖੜ੍ਹੇ ਲੋਕ", viewHotel: "ਹੋਟਲ ਵੇਖੋ", lostCall: "ਰਾਹ ਭੁੱਲ ਗਏ? ਸਾਨੂੰ ਫ਼ੋਨ ਕਰੋ", payUpi: "UPI ਰਾਹੀਂ ਭੇਜੋ", deleteReply: "ਮੇਰਾ ਜਵਾਬ ਮਿਟਾਓ", replyDeleted: "ਤੁਹਾਡਾ ਜਵਾਬ ਮਿਟਾ ਦਿੱਤਾ ਗਿਆ ਹੈ।", deleting: "ਮਿਟਾ ਰਹੇ ਹਾਂ", deleteConfirm: "ਜਵਾਬ ਮਿਟਾਉਣਾ ਹੈ? ਮੇਜ਼ਬਾਨ ਇਸਨੂੰ ਹੁਣ ਨਹੀਂ ਵੇਖ ਸਕਣਗੇ।", couple: "ਲਾੜਾ ਅਤੇ ਲਾੜੀ", saveDate: "ਤਾਰੀਖ਼ ਯਾਦ ਰੱਖੋ", directions: "ਰਾਹ", call: "ਕਾਲ ਕਰੋ", blessings: "ਆਪਣੀਆਂ ਅਸੀਸਾਂ ਭੇਜੋ", blessingsNote: "ਪਰਿਵਾਰ ਲਈ ਅਸੀਸ ਜਾਂ ਸ਼ੁਭਕਾਮਨਾ ਲਿਖੋ।", blessingsShort: "ਅਸੀਸਾਂ", wishLabel: "ਤੁਹਾਡੀ ਅਸੀਸ", sendWish: "ਅਸੀਸ ਭੇਜੋ", wishThanks: "ਧੰਨਵਾਦ। ਤੁਹਾਡੀ ਅਸੀਸ ਪਰਿਵਾਰ ਤੱਕ ਪਹੁੰਚ ਗਈ ਹੈ।", wishHeading: "ਸ਼ੁਭਕਾਮਨਾ ਲਿਖੋ", dayNoteLabel: "ਉਸ ਦਿਨ ਲਈ ਇੱਕ ਸੁਨੇਹਾ", opensOn: "{date} ਨੂੰ ਖੁੱਲ੍ਹੇਗਾ", daysToGo: "{n} ਦਿਨ ਬਾਕੀ", tapToOpen: "ਖੋਲ੍ਹਣ ਲਈ ਛੂਹੋ", previewOpens: "ਮਹਿਮਾਨ ਇਸਨੂੰ {date} ਨੂੰ ਖੋਲ੍ਹ ਸਕਣਗੇ" },
  de: { stay: "Unterkunft", stayHeading: "Zimmer in der Nähe", travel: "Anreise", travelHeading: "So kommen Sie zu uns", faq: "Fragen und Antworten", faqHeading: "Gut zu wissen", party: "Hochzeitsgesellschaft", partyHeading: "Die Menschen an unserer Seite", viewHotel: "Hotel ansehen", lostCall: "Verlaufen? Rufen Sie uns an", payUpi: "Mit UPI bezahlen", deleteReply: "Meine Antwort löschen", replyDeleted: "Ihre Antwort wurde gelöscht.", deleting: "Wird gelöscht", deleteConfirm: "Antwort löschen? Die Gastgeber sehen sie dann nicht mehr.", couple: "Das Brautpaar", saveDate: "Merken Sie sich den Tag", directions: "Route", call: "Anrufen", blessings: "Senden Sie Ihre Glückwünsche", blessingsNote: "Hinterlassen Sie einen Segenswunsch oder ein paar herzliche Worte für die Familie.", blessingsShort: "Glückwünsche", wishLabel: "Ihr Glückwunsch", sendWish: "Glückwunsch senden", wishThanks: "Danke. Ihr Glückwunsch ist bei der Familie angekommen.", wishHeading: "Glückwunsch hinterlassen", dayNoteLabel: "Ein Brief für den großen Tag", opensOn: "Öffnet am {date}", daysToGo: "Noch {n} Tage", tapToOpen: "Zum Öffnen tippen", previewOpens: "Gäste können ihn am {date} öffnen" },
  pt: { stay: "Hospedagem", stayHeading: "Quartos perto do local", travel: "Viagem", travelHeading: "Como chegar", faq: "Perguntas e respostas", faqHeading: "Bom saber", party: "Padrinhos", partyHeading: "Quem está ao nosso lado", viewHotel: "Ver o hotel", lostCall: "Perdido? Ligue para nós", payUpi: "Pagar com UPI", deleteReply: "Excluir minha resposta", replyDeleted: "Sua resposta foi excluída.", deleting: "Excluindo", deleteConfirm: "Excluir sua resposta? Os anfitriões não a verão mais.", couple: "Os noivos", saveDate: "Reserve a data", directions: "Como chegar", call: "Ligar", blessings: "Envie suas bênçãos", blessingsNote: "Deixe uma bênção ou uma mensagem carinhosa para a família.", blessingsShort: "Bênçãos", wishLabel: "Sua bênção", sendWish: "Enviar bênção", wishThanks: "Obrigado. Sua bênção chegou à família.", wishHeading: "Deixe um desejo", dayNoteLabel: "Um bilhete para o dia", opensOn: "Abre em {date}", daysToGo: "Faltam {n} dias", tapToOpen: "Toque para abrir", previewOpens: "Os convidados poderão abrir em {date}" },
};

export function labelsFor(code: string): Labels {
  return { ...(SETS[code] ?? en), ...(SECTION[code] ?? SECTION.en) };
}

