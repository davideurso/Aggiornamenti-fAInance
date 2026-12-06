import { incomeReceiptExportName } from "./finance/incomeReceipt";
// ═══════════════════════════════════════════════════════════════════════════════
// CORE.TSX — Costanti, utilità, hook, contesto Firebase
// Base di tutti gli altri moduli.
// ═══════════════════════════════════════════════════════════════════════════════

import { useState, useEffect, useRef, useCallback, useMemo, createContext, useContext } from "react";
import { itemAmountForMonth } from './financeCalculations';
export { useState, useEffect, useRef, useCallback, useMemo, createContext, useContext };
import appLogo from "../assets/logo.png";
import appBanner from "../assets/splash.png";
import aiGrilloMascot from "../assets/ai_grillo_mascot_transparent.png";
export { appLogo, appBanner, aiGrilloMascot };
import { initializeAuth, getAuth, browserLocalPersistence, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, GoogleAuthProvider, OAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signInWithCredential, deleteUser } from "firebase/auth";
export { initializeAuth, getAuth, browserLocalPersistence, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, GoogleAuthProvider, OAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signInWithCredential, deleteUser };
import { getFirestore, doc, setDoc, getDoc, onSnapshot, deleteDoc, deleteField, collection, query, where, limit, getDocs, addDoc } from "firebase/firestore";
export { getFirestore, doc, setDoc, getDoc, onSnapshot, deleteDoc, deleteField, collection, query, where, limit, getDocs, addDoc };
import { firebaseApp, fbAuth, fbDb, googleProvider } from "./firebase/client";
import { firebaseConfig, cloudFunctionUrl } from "./config/env";
export { firebaseApp, fbAuth, fbDb, googleProvider, firebaseConfig };

// ── FIREBASE / CLOUD ENDPOINTS ────────────────────────────────────────────────
// L'Agente AI usa esattamente il backend operativo della 1.4.11.
// Il datastore dell'app resta quello dell'ambiente corrente (Test/Production);
// viene condiviso solo il servizio AI, che riceve esclusivamente il contesto
// esplicitamente costruito dal client secondo il livello di analisi scelto.
export const AI_AGENT_ENDPOINT = cloudFunctionUrl("askFinanceAI");
export const RECEIPT_OCR_ENDPOINT = cloudFunctionUrl("scanReceiptOCR");
export const AI_OUT_OF_SCOPE_MESSAGE = "Posso aiutarti con finanza personale, budget, spese, entrate, risparmio, prestiti, mutui, debiti, patrimonio e funzioni dell’app fAInance.";
export const AI_AGENT_SCOPE_INSTRUCTION = "Sei l’Agente AI integrato nell’app fAInance. Il tuo compito è aiutare l’utente su temi collegati alla finanza personale e alle funzionalità dell’app fAInance. Puoi rispondere a domande relative a: analisi di entrate, uscite, saldo e patrimonio; budget, categorie di spesa, pagamenti e ricorrenze; obiettivi di risparmio; alert, notifiche e promemoria finanziari; importazione, esportazione, backup e qualità dei dati; statistiche mostrate nell’app; consigli pratici per ottimizzare spese, risparmio, abbonamenti, bollette, ricorrenze e gestione finanziaria personale; prestiti, mutui, debiti, rate, sostenibilità di una rata, scenari di indebitamento, anticipo, durata, interessi e capacità di rimborso; spiegazioni su come usare le funzionalità dell’app fAInance. Puoi anche rispondere a brevi frasi interlocutorie come ciao, come stai, mi puoi aiutare, cosa puoi fare, purché riporti gentilmente l’utente verso la gestione finanziaria o l’uso dell’app. Non devi rispondere a domande chiaramente non collegate alla finanza personale o all’app, come argomenti medici, politici, sportivi, di viaggio, intrattenimento o lavoro tecnico non pertinente. Se la domanda è fuori perimetro, rispondi solo con: “"+AI_OUT_OF_SCOPE_MESSAGE+"”. Mantieni le risposte brevi, pratiche e orientate all’azione. Non usare Markdown: niente asterischi, grassetti, titoli Markdown, elenchi complessi o formattazioni speciali. Scrivi in testo semplice, adatto a essere mostrato direttamente dentro l’app. Rispondi sempre nella lingua dell’ultimo messaggio dell’utente. Usa i dati disponibili solo se pertinenti. Se i dati non sono sufficienti, dichiaralo chiaramente e indica quale informazione manca nell’app.";

export const AppCtx=createContext({});
export function useApp(){return useContext(AppCtx);}
export const MONTHS_FULL=["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"];
export const MONTHS_SHORT=["Gen","Feb","Mar","Apr","Mag","Giu","Lug","Ago","Set","Ott","Nov","Dic"];
export const CURRENCIES=[
  {code:"EUR",symbol:"€",name:"Euro"},{code:"USD",symbol:"$",name:"US Dollar"},{code:"GBP",symbol:"£",name:"British Pound"},{code:"CHF",symbol:"CHF",name:"Swiss Franc"},{code:"JPY",symbol:"¥",name:"Japanese Yen"},
  {code:"AED",symbol:"د.إ",name:"UAE Dirham"},{code:"AFN",symbol:"؋",name:"Afghan Afghani"},{code:"ALL",symbol:"L",name:"Albanian Lek"},{code:"AMD",symbol:"֏",name:"Armenian Dram"},{code:"ANG",symbol:"ƒ",name:"Netherlands Antillean Guilder"},{code:"AOA",symbol:"Kz",name:"Angolan Kwanza"},{code:"ARS",symbol:"$",name:"Argentine Peso"},{code:"AUD",symbol:"A$",name:"Australian Dollar"},{code:"AWG",symbol:"ƒ",name:"Aruban Florin"},{code:"AZN",symbol:"₼",name:"Azerbaijani Manat"},
  {code:"BAM",symbol:"KM",name:"Bosnia-Herzegovina Convertible Mark"},{code:"BBD",symbol:"$",name:"Barbadian Dollar"},{code:"BDT",symbol:"৳",name:"Bangladeshi Taka"},{code:"BGN",symbol:"лв",name:"Bulgarian Lev"},{code:"BHD",symbol:"BD",name:"Bahraini Dinar"},{code:"BIF",symbol:"FBu",name:"Burundian Franc"},{code:"BMD",symbol:"$",name:"Bermudian Dollar"},{code:"BND",symbol:"$",name:"Brunei Dollar"},{code:"BOB",symbol:"Bs",name:"Bolivian Boliviano"},{code:"BRL",symbol:"R$",name:"Brazilian Real"},{code:"BSD",symbol:"$",name:"Bahamian Dollar"},{code:"BTN",symbol:"Nu.",name:"Bhutanese Ngultrum"},{code:"BWP",symbol:"P",name:"Botswana Pula"},{code:"BYN",symbol:"Br",name:"Belarusian Ruble"},{code:"BZD",symbol:"$",name:"Belize Dollar"},
  {code:"CAD",symbol:"C$",name:"Canadian Dollar"},{code:"CDF",symbol:"FC",name:"Congolese Franc"},{code:"CLP",symbol:"$",name:"Chilean Peso"},{code:"CNY",symbol:"¥",name:"Chinese Yuan"},{code:"COP",symbol:"$",name:"Colombian Peso"},{code:"CRC",symbol:"₡",name:"Costa Rican Colón"},{code:"CUP",symbol:"$",name:"Cuban Peso"},{code:"CVE",symbol:"$",name:"Cape Verdean Escudo"},{code:"CZK",symbol:"Kč",name:"Czech Koruna"},
  {code:"DJF",symbol:"Fdj",name:"Djiboutian Franc"},{code:"DKK",symbol:"kr",name:"Danish Krone"},{code:"DOP",symbol:"RD$",name:"Dominican Peso"},{code:"DZD",symbol:"دج",name:"Algerian Dinar"},{code:"EGP",symbol:"£",name:"Egyptian Pound"},{code:"ERN",symbol:"Nfk",name:"Eritrean Nakfa"},{code:"ETB",symbol:"Br",name:"Ethiopian Birr"},
  {code:"FJD",symbol:"$",name:"Fijian Dollar"},{code:"FKP",symbol:"£",name:"Falkland Islands Pound"},{code:"GEL",symbol:"₾",name:"Georgian Lari"},{code:"GHS",symbol:"₵",name:"Ghanaian Cedi"},{code:"GIP",symbol:"£",name:"Gibraltar Pound"},{code:"GMD",symbol:"D",name:"Gambian Dalasi"},{code:"GNF",symbol:"FG",name:"Guinean Franc"},{code:"GTQ",symbol:"Q",name:"Guatemalan Quetzal"},{code:"GYD",symbol:"$",name:"Guyanese Dollar"},
  {code:"HKD",symbol:"HK$",name:"Hong Kong Dollar"},{code:"HNL",symbol:"L",name:"Honduran Lempira"},{code:"HRK",symbol:"kn",name:"Croatian Kuna"},{code:"HTG",symbol:"G",name:"Haitian Gourde"},{code:"HUF",symbol:"Ft",name:"Hungarian Forint"},{code:"IDR",symbol:"Rp",name:"Indonesian Rupiah"},{code:"ILS",symbol:"₪",name:"Israeli New Shekel"},{code:"INR",symbol:"₹",name:"Indian Rupee"},{code:"IQD",symbol:"ع.د",name:"Iraqi Dinar"},{code:"IRR",symbol:"﷼",name:"Iranian Rial"},{code:"ISK",symbol:"kr",name:"Icelandic Króna"},
  {code:"JMD",symbol:"J$",name:"Jamaican Dollar"},{code:"JOD",symbol:"JD",name:"Jordanian Dinar"},{code:"KES",symbol:"KSh",name:"Kenyan Shilling"},{code:"KGS",symbol:"с",name:"Kyrgyzstani Som"},{code:"KHR",symbol:"៛",name:"Cambodian Riel"},{code:"KMF",symbol:"CF",name:"Comorian Franc"},{code:"KRW",symbol:"₩",name:"South Korean Won"},{code:"KWD",symbol:"KD",name:"Kuwaiti Dinar"},{code:"KYD",symbol:"$",name:"Cayman Islands Dollar"},{code:"KZT",symbol:"₸",name:"Kazakhstani Tenge"},
  {code:"LAK",symbol:"₭",name:"Lao Kip"},{code:"LBP",symbol:"ل.ل",name:"Lebanese Pound"},{code:"LKR",symbol:"Rs",name:"Sri Lankan Rupee"},{code:"LRD",symbol:"$",name:"Liberian Dollar"},{code:"LSL",symbol:"L",name:"Lesotho Loti"},{code:"LYD",symbol:"LD",name:"Libyan Dinar"},{code:"MAD",symbol:"DH",name:"Moroccan Dirham"},{code:"MDL",symbol:"L",name:"Moldovan Leu"},{code:"MGA",symbol:"Ar",name:"Malagasy Ariary"},{code:"MKD",symbol:"ден",name:"Macedonian Denar"},{code:"MMK",symbol:"K",name:"Myanmar Kyat"},{code:"MNT",symbol:"₮",name:"Mongolian Tögrög"},{code:"MOP",symbol:"MOP$",name:"Macanese Pataca"},{code:"MRU",symbol:"UM",name:"Mauritanian Ouguiya"},{code:"MUR",symbol:"₨",name:"Mauritian Rupee"},{code:"MVR",symbol:"Rf",name:"Maldivian Rufiyaa"},{code:"MWK",symbol:"MK",name:"Malawian Kwacha"},{code:"MXN",symbol:"$",name:"Mexican Peso"},{code:"MYR",symbol:"RM",name:"Malaysian Ringgit"},{code:"MZN",symbol:"MT",name:"Mozambican Metical"},
  {code:"NAD",symbol:"$",name:"Namibian Dollar"},{code:"NGN",symbol:"₦",name:"Nigerian Naira"},{code:"NIO",symbol:"C$",name:"Nicaraguan Córdoba"},{code:"NOK",symbol:"kr",name:"Norwegian Krone"},{code:"NPR",symbol:"₨",name:"Nepalese Rupee"},{code:"NZD",symbol:"NZ$",name:"New Zealand Dollar"},{code:"OMR",symbol:"OMR",name:"Omani Rial"},{code:"PAB",symbol:"B/.",name:"Panamanian Balboa"},{code:"PEN",symbol:"S/",name:"Peruvian Sol"},{code:"PGK",symbol:"K",name:"Papua New Guinean Kina"},{code:"PHP",symbol:"₱",name:"Philippine Peso"},{code:"PKR",symbol:"₨",name:"Pakistani Rupee"},{code:"PLN",symbol:"zł",name:"Polish Złoty"},{code:"PYG",symbol:"₲",name:"Paraguayan Guaraní"},
  {code:"QAR",symbol:"QR",name:"Qatari Riyal"},{code:"RON",symbol:"lei",name:"Romanian Leu"},{code:"RSD",symbol:"дин",name:"Serbian Dinar"},{code:"RUB",symbol:"₽",name:"Russian Ruble"},{code:"RWF",symbol:"FRw",name:"Rwandan Franc"},{code:"SAR",symbol:"﷼",name:"Saudi Riyal"},{code:"SBD",symbol:"$",name:"Solomon Islands Dollar"},{code:"SCR",symbol:"₨",name:"Seychellois Rupee"},{code:"SDG",symbol:"ج.س.",name:"Sudanese Pound"},{code:"SEK",symbol:"kr",name:"Swedish Krona"},{code:"SGD",symbol:"S$",name:"Singapore Dollar"},{code:"SHP",symbol:"£",name:"Saint Helena Pound"},{code:"SLE",symbol:"Le",name:"Sierra Leonean Leone"},{code:"SOS",symbol:"Sh",name:"Somali Shilling"},{code:"SRD",symbol:"$",name:"Surinamese Dollar"},{code:"SSP",symbol:"£",name:"South Sudanese Pound"},{code:"STN",symbol:"Db",name:"São Tomé and Príncipe Dobra"},{code:"SYP",symbol:"£",name:"Syrian Pound"},{code:"SZL",symbol:"L",name:"Eswatini Lilangeni"},
  {code:"THB",symbol:"฿",name:"Thai Baht"},{code:"TJS",symbol:"ЅМ",name:"Tajikistani Somoni"},{code:"TMT",symbol:"m",name:"Turkmenistan Manat"},{code:"TND",symbol:"DT",name:"Tunisian Dinar"},{code:"TOP",symbol:"T$",name:"Tongan Paʻanga"},{code:"TRY",symbol:"₺",name:"Turkish Lira"},{code:"TTD",symbol:"TT$",name:"Trinidad and Tobago Dollar"},{code:"TWD",symbol:"NT$",name:"New Taiwan Dollar"},{code:"TZS",symbol:"TSh",name:"Tanzanian Shilling"},{code:"UAH",symbol:"₴",name:"Ukrainian Hryvnia"},{code:"UGX",symbol:"USh",name:"Ugandan Shilling"},{code:"UYU",symbol:"$",name:"Uruguayan Peso"},{code:"UZS",symbol:"so'm",name:"Uzbekistani Som"},
  {code:"VES",symbol:"Bs",name:"Venezuelan Bolívar"},{code:"VND",symbol:"₫",name:"Vietnamese Đồng"},{code:"VUV",symbol:"VT",name:"Vanuatu Vatu"},{code:"WST",symbol:"T",name:"Samoan Tālā"},{code:"XAF",symbol:"FCFA",name:"Central African CFA Franc"},{code:"XCD",symbol:"$",name:"East Caribbean Dollar"},{code:"XOF",symbol:"CFA",name:"West African CFA Franc"},{code:"XPF",symbol:"₣",name:"CFP Franc"},{code:"YER",symbol:"﷼",name:"Yemeni Rial"},{code:"ZAR",symbol:"R",name:"South African Rand"},{code:"ZMW",symbol:"ZK",name:"Zambian Kwacha"},{code:"ZWL",symbol:"Z$",name:"Zimbabwean Dollar"}
];
export const DATE_FORMATS=[{id:"dmy",label:"GG/MM/AAAA",example:"31/12/2025"},{id:"mdy",label:"MM/GG/AAAA",example:"12/31/2025"},{id:"ymd",label:"AAAA-MM-GG",example:"2025-12-31"}];
export const IMPORT_DATE_FORMATS=[{id:"dmy",label:"GG/MM/AAAA (es. 31/12/2025)"},{id:"mdy",label:"MM/GG/AAAA (es. 12/31/2025)"},{id:"ymd",label:"AAAA-MM-GG (es. 2025-12-31)"},{id:"dmyShort",label:"GG/MM/AA (es. 31/12/25)"},{id:"auto",label:"Automatico"}];
export const LANGUAGES=[
  {code:"it",icon:"🇮🇹",label:"Italiano"},
  {code:"en",icon:"🇬🇧",label:"English"},
  {code:"es",icon:"🇪🇸",label:"Español"},
  {code:"fr",icon:"🇫🇷",label:"Français"},
  {code:"de",icon:"🇩🇪",label:"Deutsch"},
  {code:"pt",icon:"🇵🇹",label:"Português"},
  {code:"pl",icon:"🇵🇱",label:"Polski"},
  {code:"nl",icon:"🇳🇱",label:"Nederlands"},
  {code:"ro",icon:"🇷🇴",label:"Română"},
  {code:"el",icon:"🇬🇷",label:"Ελληνικά"}
];

export const PLAN_IDS=["free","base","premium"];
export const PLAN_LABELS={
  it:{free:"Gratis",base:"Base",premium:"Completo"},
  en:{free:"Gratis",base:"Plus",premium:"Premium"},
  es:{free:"Gratis",base:"Base",premium:"Completo"},
  fr:{free:"Gratuit",base:"Plus",premium:"Premium"},
  de:{free:"Kostenlos",base:"Plus",premium:"Premium"},
  pt:{free:"Grátis",base:"Plus",premium:"Premium"},
  pl:{free:"Darmowy",base:"Plus",premium:"Premium"},
  nl:{free:"Gratis",base:"Plus",premium:"Premium"},
  ro:{free:"Gratuit",base:"Bază",premium:"Complet"},
  el:{free:"Δωρεάν",base:"Βασικό",premium:"Πλήρες"}
};
export const PLAN_PRICES={free:{monthly:0,yearly:0},base:{monthly:2.5,yearly:20},premium:{monthly:3.5,yearly:35}};
export const PLAN_LIMITS={
  free:{ads:true,dailySingleMovements:2,rewardedExtraMovements:2,dailyMultipleMovements:1,dailyReceiptScans:1,rewardedExtraReceiptScans:1,dailyVoiceEntries:1,rewardedExtraVoiceEntries:1,aiDailyReplies:4,rewardedExtraAiReplies:2,aiMonthlyReplies:4,aiMonthlyTips:2,recurringMovements:1,instalmentEnabled:true,dailyInstalments:2,rewardedExtraInstalments:0,instalmentOptions:[6,12],instalmentMonthsMin:6,instalmentMonthsMax:12,baseCategoriesOnly:true,categoryEdits:2,canEditAreas:false,canReorderCategories:false,basePaymentMethodsOnly:true,canCustomizePaymentMethods:false,historyLevel:"full",statsLevel:"base",budgetLevel:"full",widgets:3,goals:1,notes:1,bankNotes:1,documents:0,patrimonioLevel:"complete",patrimonioCopyMonthly:2,rewardedExtraPatrimonioCopy:2,alerts:1,shareProjects:1,shareDailyExpenses:2,rewardedExtraShareDailyExpenses:2,settingsLevel:"base",debtCredits:0,shoppingLists:1,shoppingCards:2,shoppingListItems:25,shareReceiptScans:0,shareReceiptRetentionMonths:0},
  base:{ads:false,dailySingleMovements:4,rewardedExtraMovements:2,dailyMultipleMovements:2,dailyReceiptScans:3,rewardedExtraReceiptScans:1,dailyVoiceEntries:3,rewardedExtraVoiceEntries:1,aiDailyReplies:10,rewardedExtraAiReplies:3,aiMonthlyReplies:10,aiMonthlyTips:4,recurringMovements:3,instalmentEnabled:true,dailyInstalments:4,rewardedExtraInstalments:0,instalmentOptions:[3,6,12,24],instalmentMonthsMin:3,instalmentMonthsMax:24,baseCategoriesOnly:false,categoryEdits:Infinity,canEditAreas:true,canReorderCategories:true,basePaymentMethodsOnly:false,canCustomizePaymentMethods:true,historyLevel:"full",statsLevel:"advanced",budgetLevel:"full",widgets:7,goals:2,notes:3,bankNotes:3,documents:1,patrimonioLevel:"complete",patrimonioCopyMonthly:5,rewardedExtraPatrimonioCopy:2,alerts:3,shareProjects:2,shareDailyExpenses:4,rewardedExtraShareDailyExpenses:2,settingsLevel:"advanced",debtCredits:0,shoppingLists:2,shoppingCards:10,shoppingListItems:100,shareReceiptScans:2,shareReceiptRetentionMonths:6},
  premium:{ads:false,dailySingleMovements:Infinity,rewardedExtraMovements:0,dailyMultipleMovements:Infinity,dailyReceiptScans:Infinity,rewardedExtraReceiptScans:0,dailyVoiceEntries:Infinity,rewardedExtraVoiceEntries:0,aiDailyReplies:Infinity,rewardedExtraAiReplies:0,aiMonthlyReplies:300,aiCommercialLabel:"unlimited",aiMonthlyTips:Infinity,recurringMovements:Infinity,instalmentEnabled:true,dailyInstalments:Infinity,rewardedExtraInstalments:0,instalmentOptions:null,instalmentMonthsMin:1,instalmentMonthsMax:Infinity,baseCategoriesOnly:false,categoryEdits:Infinity,canEditAreas:true,canReorderCategories:true,basePaymentMethodsOnly:false,canCustomizePaymentMethods:true,historyLevel:"full",statsLevel:"complete",budgetLevel:"full",widgets:8,goals:Infinity,notes:Infinity,bankNotes:Infinity,documents:Infinity,patrimonioLevel:"complete",patrimonioCopyMonthly:Infinity,rewardedExtraPatrimonioCopy:0,alerts:Infinity,shareProjects:Infinity,shareDailyExpenses:Infinity,rewardedExtraShareDailyExpenses:0,settingsLevel:"full",debtCredits:Infinity,shoppingLists:Infinity,shoppingCards:Infinity,shoppingListItems:Infinity,shareReceiptScans:Infinity,shareReceiptRetentionMonths:6}
};
export function planLabel(plan,lang){var dict=PLAN_LABELS[lang]||PLAN_LABELS.en;return dict[plan]||dict.free;}
export function planLimitLabel(v){return v===Infinity?"∞":String(v);}
export function todayUsageKey(){return new Date().toISOString().slice(0,10);}
export function monthUsageKey(){return new Date().toISOString().slice(0,7);}

export const DEFAULT_EXPENSE_GROUPS=[{id:"casa",name:"Casa",color:"#B5D4F4"},{id:"vita",name:"Vita quotidiana",color:"#9FE1CB"},{id:"trasporti",name:"Trasporti",color:"#F5C4B3"},{id:"tempo",name:"Tempo libero",color:"#D4A8F0"},{id:"altro",name:"Altro",color:"#D3D1C7"}];
export const DEFAULT_INCOME_GROUPS=[{id:"lavoro",name:"Lavoro",color:"#5DCAA5"},{id:"investimenti",name:"Investimenti",color:"#378ADD"},{id:"extra_inc",name:"Extra",color:"#D4A8F0"}];
export const DEFAULT_METHOD_GROUPS=[{id:"conti_carte",name:"Conti e carte",color:"#378ADD"},{id:"altri",name:"Altri metodi",color:"#EF9F27"}];
export const DEFAULT_CATS=[{id:1,name:"Mutuo / Affitto",icon:"🏠",color:"#B5D4F4",group:"casa"},{id:2,name:"Utenze",icon:"💡",color:"#FAC775",group:"casa"},{id:3,name:"Manutenzione",icon:"🔧",color:"#D3D1C7",group:"casa"},{id:4,name:"Spesa",icon:"🛒",color:"#9FE1CB",group:"vita"},{id:5,name:"Salute",icon:"💊",color:"#B5D4F4",group:"vita"},{id:6,name:"Moda",icon:"👗",color:"#D4A8F0",group:"vita"},{id:7,name:"Carburante",icon:"⛽",color:"#F5C4B3",group:"trasporti"},{id:8,name:"Trasporti",icon:"🚌",color:"#F5C4B3",group:"trasporti"},{id:9,name:"Meccanico",icon:"🔧",color:"#D85A30",group:"trasporti"},{id:10,name:"Ristoranti",icon:"🍽",color:"#9FE1CB",group:"tempo"},{id:11,name:"Bar",icon:"☕",color:"#FAC775",group:"tempo"},{id:12,name:"Hobby",icon:"🎱",color:"#9F77DD",group:"tempo"},{id:13,name:"Esperienze",icon:"🎟",color:"#D4A8F0",group:"tempo"},{id:14,name:"Viaggi",icon:"✈",color:"#378ADD",group:"tempo"},{id:15,name:"Regali",icon:"🎁",color:"#EF9F27",group:"tempo"},{id:16,name:"Imprevisti",icon:"⚠️",color:"#E24B4A",group:"altro"},{id:17,name:"Altro",icon:"📦",color:"#D3D1C7",group:"altro"}];
export const DEFAULT_EXPENSE_CATEGORY_NAMES={
  1:{it:"Mutuo / Affitto",en:"Mortgage / Rent",es:"Hipoteca / Alquiler",fr:"Crédit / Loyer",de:"Hypothek / Miete",pt:"Hipoteca / Aluguel",pl:"Kredyt / Czynsz",nl:"Hypotheek / Huur",ro:"Credit / Chirie",el:"Στεγαστικό / Ενοίκιο"},
  2:{it:"Utenze",en:"Utilities",es:"Servicios",fr:"Charges",de:"Nebenkosten",pt:"Serviços",pl:"Media",nl:"Nutsvoorzieningen",ro:"Utilități",el:"Λογαριασμοί"},
  3:{it:"Manutenzione",en:"Maintenance",es:"Mantenimiento",fr:"Entretien",de:"Wartung",pt:"Manutenção",pl:"Konserwacja",nl:"Onderhoud",ro:"Întreținere",el:"Συντήρηση"},
  4:{it:"Spesa",en:"Groceries",es:"Compra",fr:"Courses",de:"Lebensmittel",pt:"Compras",pl:"Zakupy spożywcze",nl:"Boodschappen",ro:"Cumpărături",el:"Ψώνια"},
  5:{it:"Salute",en:"Health",es:"Salud",fr:"Santé",de:"Gesundheit",pt:"Saúde",pl:"Zdrowie",nl:"Gezondheid",ro:"Sănătate",el:"Υγεία"},
  6:{it:"Moda",en:"Fashion",es:"Moda",fr:"Mode",de:"Mode",pt:"Moda",pl:"Moda",nl:"Mode",ro:"Modă",el:"Μόδα"},
  7:{it:"Carburante",en:"Fuel",es:"Combustible",fr:"Carburant",de:"Kraftstoff",pt:"Combustível",pl:"Paliwo",nl:"Brandstof",ro:"Combustibil",el:"Καύσιμα"},
  8:{it:"Trasporti",en:"Transport",es:"Transporte",fr:"Transport",de:"Transport",pt:"Transportes",pl:"Transport",nl:"Vervoer",ro:"Transport",el:"Μεταφορές"},
  9:{it:"Meccanico",en:"Mechanic",es:"Mecánico",fr:"Mécanicien",de:"Werkstatt",pt:"Mecânico",pl:"Mechanik",nl:"Monteur",ro:"Mecanic",el:"Συνεργείο"},
  10:{it:"Ristoranti",en:"Restaurants",es:"Restaurantes",fr:"Restaurants",de:"Restaurants",pt:"Restaurantes",pl:"Restauracje",nl:"Restaurants",ro:"Restaurante",el:"Εστιατόρια"},
  11:{it:"Bar",en:"Café / Bar",es:"Bar",fr:"Bar",de:"Café / Bar",pt:"Bar",pl:"Bar",nl:"Bar",ro:"Bar",el:"Μπαρ"},
  12:{it:"Hobby",en:"Hobbies",es:"Aficiones",fr:"Loisirs",de:"Hobbys",pt:"Hobbies",pl:"Hobby",nl:"Hobby's",ro:"Hobby-uri",el:"Χόμπι"},
  13:{it:"Esperienze",en:"Experiences",es:"Experiencias",fr:"Expériences",de:"Erlebnisse",pt:"Experiências",pl:"Doświadczenia",nl:"Ervaringen",ro:"Experiențe",el:"Εμπειρίες"},
  14:{it:"Viaggi",en:"Travel",es:"Viajes",fr:"Voyages",de:"Reisen",pt:"Viagens",pl:"Podróże",nl:"Reizen",ro:"Călătorii",el:"Ταξίδια"},
  15:{it:"Regali",en:"Gifts",es:"Regalos",fr:"Cadeaux",de:"Geschenke",pt:"Presentes",pl:"Prezenty",nl:"Cadeaus",ro:"Cadouri",el:"Δώρα"},
  16:{it:"Imprevisti",en:"Unexpected",es:"Imprevistos",fr:"Imprévus",de:"Unerwartetes",pt:"Imprevistos",pl:"Nieprzewidziane",nl:"Onverwacht",ro:"Neprevăzute",el:"Απρόβλεπτα"},
  17:{it:"Altro",en:"Other",es:"Otro",fr:"Autre",de:"Sonstiges",pt:"Outro",pl:"Inne",nl:"Overig",ro:"Altele",el:"Άλλο"}
};
export const DEFAULT_EXPENSE_GROUP_NAMES={
  casa:{it:"Casa",en:"Home",es:"Casa",fr:"Maison",de:"Zuhause",pt:"Casa",pl:"Dom",nl:"Huis",ro:"Casă",el:"Σπίτι"},
  vita:{it:"Vita quotidiana",en:"Daily life",es:"Vida diaria",fr:"Vie quotidienne",de:"Alltag",pt:"Vida diária",pl:"Codzienne życie",nl:"Dagelijks leven",ro:"Viață zilnică",el:"Καθημερινότητα"},
  trasporti:{it:"Trasporti",en:"Transport",es:"Transporte",fr:"Transport",de:"Transport",pt:"Transportes",pl:"Transport",nl:"Vervoer",ro:"Transport",el:"Μεταφορές"},
  tempo:{it:"Tempo libero",en:"Free time",es:"Tiempo libre",fr:"Temps libre",de:"Freizeit",pt:"Tempo livre",pl:"Czas wolny",nl:"Vrije tijd",ro:"Timp liber",el:"Ελεύθερος χρόνος"},
  altro:{it:"Altro",en:"Other",es:"Otro",fr:"Autre",de:"Sonstiges",pt:"Outro",pl:"Inne",nl:"Overig",ro:"Altele",el:"Άλλο"}
};
export const DEFAULT_METHOD_NAMES={
  1:{it:"Conto corrente",en:"Current account",es:"Cuenta corriente",fr:"Compte courant",de:"Girokonto",pt:"Conta corrente",pl:"Rachunek biezacy",nl:"Betaalrekening",ro:"Cont curent",el:"Τρεχουμενος λογαριασμος"},
  2:{it:"Carta di debito",en:"Debit card",es:"Tarjeta de debito",fr:"Carte de debit",de:"Debitkarte",pt:"Cartao de debito",pl:"Karta debetowa",nl:"Betaalpas",ro:"Card de debit",el:"Χρεωστικη καρτα"},
  3:{it:"Prepagata",en:"Prepaid card",es:"Tarjeta prepago",fr:"Carte prepayee",de:"Prepaid-Karte",pt:"Cartao pre-pago",pl:"Karta przedplacona",nl:"Prepaidkaart",ro:"Card preplatit",el:"Προπληρωμενη καρτα"},
  4:{it:"Contanti",en:"Cash",es:"Efectivo",fr:"Especes",de:"Bargeld",pt:"Dinheiro",pl:"Gotowka",nl:"Contant",ro:"Numerar",el:"Μετρητα"},
  5:{it:"PayPal",en:"PayPal",es:"PayPal",fr:"PayPal",de:"PayPal",pt:"PayPal",pl:"PayPal",nl:"PayPal",ro:"PayPal",el:"PayPal"},
  6:{it:"Buoni pasto",en:"Meal vouchers",es:"Vales de comida",fr:"Tickets restaurant",de:"Essensgutscheine",pt:"Vales refeicao",pl:"Bony obiadowe",nl:"Maaltijdbonnen",ro:"Tichete de masa",el:"Κουπονια γευματος"},
  7:{it:"Altro",en:"Other",es:"Otro",fr:"Autre",de:"Sonstiges",pt:"Outro",pl:"Inne",nl:"Overig",ro:"Altele",el:"Άλλο"},
  8:{it:"Carta di credito",en:"Credit card",es:"Tarjeta de crédito",fr:"Carte de crédit",de:"Kreditkarte",pt:"Cartão de crédito",pl:"Karta kredytowa",nl:"Creditcard",ro:"Card de credit",el:"Πιστωτική κάρτα"}
};
export const DEFAULT_METHOD_GROUP_NAMES={
  conti_carte:{it:"Conti e carte",en:"Accounts and cards",es:"Cuentas y tarjetas",fr:"Comptes et cartes",de:"Konten und Karten",pt:"Contas e cartoes",pl:"Konta i karty",nl:"Rekeningen en kaarten",ro:"Conturi si carduri",el:"Λογαριασμοι και καρτες"},
  altri:{it:"Altri metodi",en:"Other methods",es:"Otros metodos",fr:"Autres moyens",de:"Andere Methoden",pt:"Outros metodos",pl:"Inne metody",nl:"Andere methoden",ro:"Alte metode",el:"Αλλες μεθοδοι"}
};
export function translateDefaultCollection(items,defaults,dict,lang){
  return (items||[]).map(function(item){
    var d=(defaults||[]).find(function(x){return String(x.id)===String(item.id);});
    var names=dict&&dict[item.id];
    if(!d||!names)return item;
    var known=Object.keys(names).map(function(k){return names[k];});
    if(known.indexOf(d.name)===-1)known.push(d.name);
    if(known.indexOf(item.name)===-1)return item;
    var translated=names[lang]||names.en||names.it||item.name;
    return item.name===translated?item:{...item,name:translated};
  });
}
export function sameNamedItems(a,b){return JSON.stringify((a||[]).map(function(x){return{x:x.id,n:x.name};}))===JSON.stringify((b||[]).map(function(x){return{x:x.id,n:x.name};}));}

export const DEFAULT_METHODS=[{id:1,name:"Conto corrente",icon:"🏦",color:"#378ADD",group:"conti_carte"},{id:2,name:"Carta di debito",icon:"💳",color:"#5DCAA5",group:"conti_carte"},{id:3,name:"Prepagata",icon:"💳",color:"#9F77DD",group:"conti_carte"},{id:8,name:"Carta di credito",icon:"💳",color:"#F2C94C",group:"conti_carte"},{id:4,name:"Contanti",icon:"💵",color:"#F0997B",group:"altri"},{id:5,name:"PayPal",icon:"💠",color:"#185FA5",group:"altri"},{id:6,name:"Buoni pasto",icon:"🍱",color:"#D3D1C7",group:"altri"},{id:7,name:"Altro",icon:"📦",color:"#B4B2A9",group:"altri"}];
export const INCOME_TYPES=[{id:"salario",icon:"💼",color:"#5DCAA5",name:"Stipendio",group:"lavoro"},{id:"bonus",icon:"🎯",color:"#EF9F27",name:"Bonus",group:"lavoro"},{id:"dividendi",icon:"📈",color:"#378ADD",name:"Dividendi",group:"investimenti"},{id:"interessi",icon:"💰",color:"#FAC775",name:"Interessi",group:"investimenti"},{id:"regali",icon:"🎁",color:"#D4A8F0",name:"Regali",group:"extra_inc"},{id:"rimborsi",icon:"↩️",color:"#9FE1CB",name:"Rimborsi",group:"extra_inc"},{id:"extra",icon:"⭐",color:"#D4A8F0",name:"Entrate extra",group:"extra_inc"},{id:"altro_inc",icon:"📦",color:"#D3D1C7",name:"Altro",group:"extra_inc"}];
export function getAllIncomeTypes(extra?: any,overrides?: any){
  var custom=Array.isArray(extra)?extra:null;
  if(!custom){
    try{
      if(typeof localStorage!=="undefined"){
        custom=JSON.parse(localStorage.getItem("custom_income_types_v1")||"[]");
      }
    }catch(e){custom=[];}
  }
  if(!overrides){
    try{
      if(typeof localStorage!=="undefined"){
        overrides=JSON.parse(localStorage.getItem("income_type_overrides_v1")||"{}");
      }
    }catch(e){overrides={};}
  }
  custom=Array.isArray(custom)?custom:[];
  overrides=overrides&&typeof overrides==="object"?overrides:{};
  var seen={};
  var base=INCOME_TYPES.map(function(x){
    seen[x.id]=true;
    return overrides[x.id]?{...x,...overrides[x.id],id:x.id,custom:false,base:true}:x;
  });
  return base.concat(custom.filter(function(x){
    if(!x||!x.id||seen[x.id])return false;
    seen[x.id]=true;
    return true;
  }));
}

const BASE_EMOJI_LIST=["🏠","💡","🛋","🔧","🛒","💆","💊","🎱","🍽","☕","👗","🎟","🏋","🎁","❤","✈","🅿","🚖","⛽","📦","💳","💵","🏦","💰","🍱","📈","💼","🎯","⭐","💠","🏛","🎮","🎵","📚","🏖","🚗","🚌","🛵","🎬","🍕","🍷","💻","📱","🎓","👶","🐶","🌱","🔑","🏥","⚽","🎾","🌍","🎄","🧾","🧮","📑","📌","📍","🧷","🗃️","🗄️","🧺","🛍️","🥩","🐟","🥬","🍎","🥕","🧀","🥛","🥚","🍞","🥐","🍝","🍚","🥫","🧃","🧴","🧼","🪥","🧻","🧽","🧹","🪣","🧊","🔥","❄️","☂️","👓","🧢","👟","💍","⌚","📷","🎧","🖨️","🖥️","🖱️","⌨️","🔌","🔋","🧯","🛠️","🪛","🔩","⚙️","🧰","🏗️","🏡","🏢","🏬","🏪","🏫","🏟️","🛏️","🚿","🛁","🚽","🪑","🚪","🪟","🪴","🌵","🌿","🌸","🍀","🐱","🐭","🐠","🦜","🐢","🚲","🛴","🚆","🚇","🚁","🛫","🛳️","🏕️","🧭","🗺️","🏔️","🏝️","🎭","🎨","🎤","🎹","🥁","🎲","♟️","🧩","🏆","🥇","🧘","🏊","🚴","🥾","🩺","🩹","🦷","👨‍⚕️","⚖️","📜","💹","📉","📊","🪙","💶","💷","💴","💲","🔐","🔔","🚨","✅","❌","➕","➖","🔄","📅","⏳","🅽","🅷","🤖","🧠","🅿️","▶️","🏰","🎞️","🟢","🟣","☁️","🅰️","📺","🛰️","📶","📞","🌐","📡","☎️","","🔎"];
const EXTRA_EMOJI_LIST=["🏘️","🏚️","🧱","🪵","🪜","🪚","🔨","🧲","🪠","🏭","🍔","🍟","🌭","🥪","🌮","🌯","🥗","🍲","🍜","🍣","🚕","🚙","🚐","🚚","🚛","🏎️","🚓","🚑","🚒","🚜","🤑","👛","👝","👜","💸","💎","🏧","💱","🗂️","📁","📝","✏️","🖊️","🖋️","📎","✂️","📐","📏","🧪","🔬","🏀","🏈","⚾","🏐","🏉","🥎","🏓","🏸","🥊","🥋","🍃","🌳","🌲","🌴","🌾","🌻","🌹","🌺","🌼","🪻","💬","🗨️","🗯️","📨","📩","📤","📥","✉️","📧","📮","🎉","🎊","🎈","🎂","🕯️","💐","🤝","👏","🙌","🥳","🔒","🔓","🛡️","🗝️","🆘","🚫","⛔","🛑","⏰","⏱️"];

export const ICON_THEMES=[{"id":"all","label":"Tutte"},{"id":"casa","label":"Casa"},{"id":"cibo","label":"Cibo"},{"id":"trasporti","label":"Trasporti e viaggi"},{"id":"finanza","label":"Finanza"},{"id":"lavoro","label":"Lavoro e studio"},{"id":"tecnologia","label":"Tecnologia"},{"id":"salute","label":"Salute e benessere"},{"id":"sport","label":"Sport e tempo libero"},{"id":"shopping","label":"Shopping e moda"},{"id":"natura","label":"Natura e animali"},{"id":"comunicazione","label":"Comunicazione"},{"id":"eventi","label":"Eventi e altro"}];
const ICON_THEME_GROUPS={"casa":["🏠","💡","🛋","🔧","🧺","🧴","🧼","🧻","🧽","🧹","🪣","🧯","🛠️","🪛","🔩","⚙️","🧰","🏗️","🏡","🏢","🏬","🏪","🏫","🛏️","🚿","🛁","🚽","🪑","🚪","🪟","🪴","🏘️","🏚️","🧱","🪵","🪜","🪚","🔨","🧲","🪠","🏭"],"cibo":["🛒","🍽","☕","🍱","🍕","🍷","🥩","🐟","🥬","🍎","🥕","🧀","🥛","🥚","🍞","🥐","🍝","🍚","🥫","🧃","🧊","🔥","🍔","🍟","🌭","🥪","🌮","🌯","🥗","🍲","🍜","🍣"],"trasporti":["✈","🅿","🚖","⛽","🚗","🚌","🛵","🚲","🛴","🚆","🚇","🚁","🛫","🛳️","🏕️","🧭","🗺️","🏔️","🏝️","🏖","🌍","🚕","🚙","🚐","🚚","🚛","🏎️","🚓","🚑","🚒","🚜"],"finanza":["💳","💵","🏦","💰","📈","💠","🏛","🧾","🧮","📑","💹","📉","📊","🪙","💶","💷","💴","💲","🔐","🤑","👛","👝","👜","💸","💎","🏧","💱","🗂️","📁"],"lavoro":["💼","📚","🎓","📌","📍","🧷","🗃️","🗄️","📅","⏳","📝","✏️","🖊️","🖋️","📎","✂️","📐","📏","🧪","🔬"],"tecnologia":["💻","📱","⌚","📷","🎧","🖨️","🖥️","🖱️","⌨️","🔌","🔋","🤖","🧠","▶️","🎞️","☁️","📺","🛰️","📶","🌐","📡","🔎"],"salute":["💆","💊","🏥","🧘","🏊","🩺","🩹","🦷","👨‍⚕️","⚖️"],"sport":["🎱","🏋","⚽","🎾","🎮","🎲","♟️","🧩","🏆","🥇","🚴","🥾","🏀","🏈","⚾","🏐","🏉","🥎","🏓","🏸","🥊","🥋"],"shopping":["👗","🎁","🛍️","👓","🧢","👟","💍","🎟"],"natura":["❤","🌱","🎄","🌵","🌿","🌸","🍀","🐶","🐱","🐭","🐠","🦜","🐢","🍃","🌳","🌲","🌴","🌾","🌻","🌹","🌺","🌼","🪻"],"comunicazione":["🎵","🎬","🎭","🎨","🎤","🎹","🥁","📞","☎️","🟢","🟣","💬","🗨️","🗯️","📨","📩","📤","📥","✉️","📧","📮"],"eventi":["🎯","⭐","🔑","✅","❌","➕","➖","🔄","🔔","🚨","🎉","🎊","🎈","🎂","🕯️","💐","🤝","👏","🙌","🥳","🔒","🔓","🛡️","🗝️","🆘","🚫","⛔","🛑","⏰","⏱️"]};
const ICON_LABELS={"🏠":"casa abitazione mutuo affitto","💡":"utenze luce energia","🛋":"arredamento divano","🔧":"manutenzione riparazione meccanico","🛒":"spesa supermercato acquisti","💆":"benessere massaggio","💊":"medicina farmaci salute","🎱":"biliardo hobby","🍽":"ristorante cibo cena pranzo","☕":"bar caffè","👗":"moda vestiti abbigliamento","🎟":"biglietti esperienze eventi","🏋":"palestra fitness","🎁":"regalo","❤":"cuore amore","✈":"viaggio aereo volo","🅿":"parcheggio","🚖":"taxi","⛽":"carburante benzina","📦":"altro pacco","💳":"carta pagamento","💵":"contanti denaro","🏦":"banca conto corrente","💰":"risparmio denaro","🍱":"buoni pasto cibo","📈":"investimenti crescita","💼":"lavoro stipendio","🎯":"obiettivo target","⭐":"preferito extra","🏛":"istituzione banca","🎮":"videogiochi gaming","🎵":"musica","📚":"libri studio","🏖":"vacanza mare","🚗":"auto macchina","🚌":"autobus trasporto","🛵":"scooter moto","🎬":"cinema film","🍕":"pizza","🍷":"vino bevande","💻":"computer laptop","📱":"telefono smartphone","🎓":"università diploma studio","👶":"bambino famiglia","🐶":"cane animale","🌱":"pianta crescita","🔑":"chiave casa","🏥":"ospedale salute","⚽":"calcio sport","🎾":"tennis sport","🌍":"mondo viaggio","🎄":"natale festa","🧾":"ricevuta scontrino","🧮":"calcolatrice contabilità","📑":"documenti","📌":"puntina nota","📍":"posizione luogo","🗃️":"archivio","🗄️":"schedario","🧺":"bucato cesta","🛍️":"shopping acquisti","🥩":"carne","🐟":"pesce","🥬":"verdura","🍎":"frutta mela","🥕":"verdura carota","🧀":"formaggio","🥛":"latte","🥚":"uova","🍞":"pane","🥐":"colazione cornetto","🍝":"pasta","🍚":"riso","🥫":"conserve","🧃":"bevande succo","🧴":"igiene detergente","🧼":"sapone","🪥":"dentifricio spazzolino","🧻":"carta igienica","🧽":"pulizia","🧹":"pulizie scopa","🪣":"pulizie secchio","🧊":"ghiaccio","🔥":"fuoco gas riscaldamento","❄️":"freddo neve","☂️":"pioggia ombrello","👓":"occhiali","🧢":"cappello","👟":"scarpe","💍":"gioielli anello","⌚":"orologio smartwatch","📷":"fotografia camera","🎧":"cuffie audio","🖨️":"stampante","🖥️":"desktop monitor","🖱️":"mouse","⌨️":"tastiera","🔌":"elettricità presa","🔋":"batteria","🧯":"sicurezza estintore","🛠️":"attrezzi manutenzione","🪛":"cacciavite","🔩":"bullone ferramenta","⚙️":"impostazioni ingranaggio","🧰":"cassetta attrezzi","🏗️":"cantiere costruzione","🏡":"casa giardino","🏢":"ufficio palazzo","🏬":"negozio centro commerciale","🏪":"negozio","🏫":"scuola","🏟️":"stadio sport","🛏️":"camera letto","🚿":"doccia","🛁":"bagno vasca","🚽":"bagno toilette","🪑":"sedia mobili","🚪":"porta","🪟":"finestra","🪴":"pianta casa","🌵":"cactus","🌿":"erbe natura","🌸":"fiore","🍀":"fortuna","🐱":"gatto animale","🐭":"topo animale","🐠":"pesce animale","🦜":"uccello pappagallo","🐢":"tartaruga animale","🚲":"bicicletta","🛴":"monopattino","🚆":"treno","🚇":"metro","🚁":"elicottero","🛫":"partenza volo","🛳️":"nave crociera","🏕️":"campeggio","🧭":"bussola viaggio","🗺️":"mappa viaggio","🏔️":"montagna","🏝️":"isola","🎭":"teatro","🎨":"arte pittura","🎤":"microfono canto","🎹":"pianoforte","🥁":"batteria musica","🎲":"giochi","♟️":"scacchi","🧩":"puzzle","🏆":"trofeo premio","🥇":"medaglia","🧘":"yoga meditazione","🏊":"nuoto piscina","🚴":"ciclismo","🥾":"escursione trekking","🩺":"medico salute","🩹":"cerotto salute","🦷":"dentista dente","👨‍⚕️":"medico","⚖️":"legale giustizia","📜":"documento contratto","💹":"mercati finanza","📉":"perdita investimenti","📊":"grafico statistiche","🪙":"moneta","💶":"euro","💷":"sterlina","💴":"yen","💲":"dollaro","🔐":"sicurezza privacy","🔔":"alert notifica","🚨":"emergenza allarme","✅":"confermato completato","❌":"errore annulla","➕":"aggiungi","➖":"sottrai","🔄":"sincronizza aggiorna","📅":"calendario data","⏳":"tempo scadenza","🤖":"intelligenza artificiale assistente","🧠":"mente intelligenza","▶️":"video play","🏰":"castello","🎞️":"film video","☁️":"cloud","📺":"televisione","🛰️":"satellite","📶":"rete segnale","📞":"telefono chiamata","🌐":"internet web","📡":"antenna rete","☎️":"telefono fisso","🔎":"cerca ricerca","🏘️":"quartiere case","🏚️":"casa abbandonata","🧱":"mattoni","🪵":"legno","🪜":"scala","🪚":"sega","🔨":"martello","🧲":"magnete","🪠":"sturalavandini","🏭":"fabbrica","🍔":"hamburger","🍟":"patatine","🌭":"hot dog","🥪":"panino","🌮":"taco","🌯":"burrito","🥗":"insalata","🍲":"zuppa","🍜":"noodle","🍣":"sushi","🚕":"taxi","🚙":"auto suv","🚐":"furgone","🚚":"camion consegne","🚛":"camion","🏎️":"auto da corsa","🚓":"polizia","🚑":"ambulanza","🚒":"pompieri","🚜":"trattore","🤑":"denaro ricchezza","👛":"portamonete","👝":"borsellino","👜":"borsa","💸":"spesa denaro","💎":"diamante valore","🏧":"bancomat","💱":"cambio valuta","🗂️":"archivio documenti","📁":"cartella","📝":"nota scrittura","✏️":"matita","🖊️":"penna","🖋️":"stilografica","📎":"graffetta","✂️":"forbici","📐":"squadra","📏":"righello","🧪":"laboratorio","🔬":"microscopio","🏀":"basket","🏈":"football americano","⚾":"baseball","🏐":"pallavolo","🏉":"rugby","🥎":"softball","🏓":"ping pong","🏸":"badminton","🥊":"boxe","🥋":"arti marziali","🍃":"foglia","🌳":"albero","🌲":"abete","🌴":"palma","🌾":"grano","🌻":"girasole","🌹":"rosa","🌺":"ibisco","🌼":"fiore","🪻":"giacinto","💬":"messaggio chat","🗨️":"conversazione","🗯️":"fumetto","📨":"posta in arrivo","📩":"email ricevuta","📤":"posta in uscita","📥":"download ricevuto","✉️":"lettera","📧":"email","📮":"cassetta postale","🎉":"festa","🎊":"celebrazione","🎈":"palloncino","🎂":"compleanno torta","🕯️":"candela","💐":"fiori regalo","🤝":"accordo stretta di mano","👏":"applausi","🙌":"successo","🥳":"festa compleanno","🔒":"lucchetto chiuso","🔓":"lucchetto aperto","🛡️":"protezione scudo","🗝️":"chiave antica","🆘":"emergenza","🚫":"vietato","⛔":"divieto accesso","🛑":"stop","⏰":"sveglia","⏱️":"cronometro"};
const ICON_THEME_KEYWORDS={"casa":"casa home house hogar maison haus dom huis casă σπίτι","cibo":"cibo food comida nourriture essen comida jedzenie eten mâncare φαγητό ristorante bar supermercato","trasporti":"trasporti viaggi transport travel transporte voyage reise podróż vervoer călătorie ταξίδι auto volo","finanza":"finanza denaro banca finance money dinero banque geld dinheiro pieniądze financiën bani χρήματα budget","lavoro":"lavoro studio work study trabajo étude arbeit trabalho praca werk muncă εργασία scuola documenti","tecnologia":"tecnologia technology tecnología technologie tecnologia technologia technologie tehnologie τεχνολογία computer telefono","salute":"salute benessere health wellness salud santé gesundheit saúde zdrowie gezondheid sănătate υγεία medico","sport":"sport tempo libero hobby loisirs freizeit lazer rozrywka vrije tijd timp liber ελεύθερος χρόνος","shopping":"shopping moda acquisti fashion compras mode einkaufen compras zakupy winkelen cumpărături αγορές","natura":"natura animali nature animals naturaleza animaux natur tiere natureza zwierzęta natuur dieren natură animale φύση ζώα","comunicazione":"comunicazione media communication comunicación communication kommunikation comunicação komunikacja communicatie comunicare επικοινωνία","eventi":"eventi altro events other eventos autres ereignisse outros wydarzenia evenementen evenimente εκδηλώσεις sicurezza tempo"};

export const ICON_DATABASE=(function(){
  var themeByIcon:any={};
  Object.keys(ICON_THEME_GROUPS).forEach(function(theme){
    (ICON_THEME_GROUPS[theme]||[]).forEach(function(icon){if(!themeByIcon[icon])themeByIcon[icon]=theme;});
  });
  var seen:any={};
  return BASE_EMOJI_LIST.concat(EXTRA_EMOJI_LIST).filter(function(icon){if(!icon||seen[icon])return false;seen[icon]=true;return true;}).map(function(icon,index){
    var theme=themeByIcon[icon]||"eventi";
    var label=ICON_LABELS[icon]||"";
    var keywords=[icon,label,theme,ICON_THEME_KEYWORDS[theme]||""].join(" ").toLowerCase();
    return {id:"fainance_icon_"+index,icon:icon,theme:theme,label:label,keywords:keywords};
  });
})();
export const EMOJI_LIST=ICON_DATABASE.map(function(item){return item.icon;});
export const COLORS=["#9FE1CB","#5DCAA5","#B5D4F4","#378ADD","#F5C4B3","#D85A30","#FAC775","#EF9F27","#D4A8F0","#9F77DD","#F4C0D1","#D4537E","#C0DD97","#639922","#D3D1C7","#888780","#E24B4A","#1D9E75"];
export const GOAL_ICONS=EMOJI_LIST;
export const BG_THEMES=[{id:"default",label:"Default",bg:"#f7f7f7",dark:false},{id:"slate",label:"Slate",bg:"#e8ecf0",dark:false},{id:"warm",label:"Warm",bg:"#f5f0ea",dark:false},{id:"ocean",label:"Ocean",bg:"#e6f0f5",dark:false},{id:"forest",label:"Forest",bg:"#e8f2ec",dark:false},{id:"viola",label:"Viola",bg:"#f0ecf8",dark:false},{id:"dark",label:"Dark",bg:"#1a1a2e",dark:true},{id:"darkslate",label:"Dark Slate",bg:"#16213e",dark:true}];
export const BUTTON_STYLES=[{id:"rounded",label:"Arrotondati",r:20},{id:"soft",label:"Morbidi",r:10},{id:"square",label:"Squadrati",r:6},{id:"sharp",label:"Taglienti",r:2}];
export const BALANCE_COLOR="#378ADD";

export const DEFAULT_PATRIMONIO_AREAS=[
  {id:"conti",name:"Conti e liquidità",icon:"🏦",color:"#378ADD"},
  {id:"investimenti",name:"Investimenti",icon:"📈",color:"#9F77DD"},
  {id:"immobili",name:"Immobili",icon:"🏠",color:"#B5D4F4"},
  {id:"altro",name:"Altro",icon:"📋",color:"#D3D1C7"},
];
export const DEFAULT_PATRIMONIO_ENTRIES=[
  {id:"cc",name:"Conto corrente",icon:"🏦",areaId:"conti"},
  {id:"cd",name:"Conto deposito",icon:"💰",areaId:"conti"},
  {id:"cash",name:"Contanti",icon:"💵",areaId:"conti"},
  {id:"azioni",name:"Azioni / ETF",icon:"📈",areaId:"investimenti"},
  {id:"fondi",name:"Fondi",icon:"📊",areaId:"investimenti"},
  {id:"crypto",name:"Crypto",icon:"₿",areaId:"investimenti"},
  {id:"casa",name:"Casa",icon:"🏠",areaId:"immobili"},
  {id:"altri_immobili",name:"Altri immobili",icon:"🏢",areaId:"immobili"},
  {id:"crediti",name:"Crediti",icon:"📋",areaId:"altro"},
  {id:"altro",name:"Altro",icon:"📦",areaId:"altro"},
];
export const DEFAULT_PATRIMONIO_AREA_NAMES={
  conti:{it:"Conti e liquidità",en:"Accounts and cash",es:"Cuentas y liquidez",fr:"Comptes et liquidites",de:"Konten und Liquiditat",pt:"Contas e liquidez",pl:"Konta i plynnosc",nl:"Rekeningen en liquiditeit",ro:"Conturi si lichiditati",el:"Λογαριασμοι και ρευστοτητα"},
  investimenti:{it:"Investimenti",en:"Investments",es:"Inversiones",fr:"Investissements",de:"Investitionen",pt:"Investimentos",pl:"Inwestycje",nl:"Beleggingen",ro:"Investitii",el:"Επενδυσεις"},
  immobili:{it:"Immobili",en:"Real estate",es:"Inmuebles",fr:"Immobilier",de:"Immobilien",pt:"Imoveis",pl:"Nieruchomosci",nl:"Vastgoed",ro:"Imobiliare",el:"Ακινητα"},
  altro:{it:"Altro",en:"Other",es:"Otro",fr:"Autre",de:"Sonstiges",pt:"Outro",pl:"Inne",nl:"Overig",ro:"Altele",el:"Άλλο"}
};
export const DEFAULT_PATRIMONIO_ENTRY_NAMES={
  cc:{it:"Conto corrente",en:"Current account",es:"Cuenta corriente",fr:"Compte courant",de:"Girokonto",pt:"Conta corrente",pl:"Rachunek biezacy",nl:"Betaalrekening",ro:"Cont curent",el:"Τρεχουμενος λογαριασμος"},
  cd:{it:"Conto deposito",en:"Savings account",es:"Cuenta de ahorro",fr:"Compte epargne",de:"Sparkonto",pt:"Conta poupanca",pl:"Konto oszczednosciowe",nl:"Spaarrekening",ro:"Cont de economii",el:"Λογαριασμος ταμιευτηριου"},
  cash:{it:"Contanti",en:"Cash",es:"Efectivo",fr:"Especes",de:"Bargeld",pt:"Dinheiro",pl:"Gotowka",nl:"Contant",ro:"Numerar",el:"Μετρητα"},
  azioni:{it:"Azioni / ETF",en:"Stocks / ETFs",es:"Acciones / ETF",fr:"Actions / ETF",de:"Aktien / ETFs",pt:"Acoes / ETFs",pl:"Akcje / ETF",nl:"Aandelen / ETF's",ro:"Actiuni / ETF-uri",el:"Μετοχες / ETF"},
  fondi:{it:"Fondi",en:"Funds",es:"Fondos",fr:"Fonds",de:"Fonds",pt:"Fundos",pl:"Fundusze",nl:"Fondsen",ro:"Fonduri",el:"Αμοιβαια κεφαλαια"},
  crypto:{it:"Crypto",en:"Crypto",es:"Cripto",fr:"Crypto",de:"Krypto",pt:"Cripto",pl:"Krypto",nl:"Crypto",ro:"Crypto",el:"Κρυπτο"},
  casa:{it:"Casa",en:"Home",es:"Casa",fr:"Maison",de:"Haus",pt:"Casa",pl:"Dom",nl:"Woning",ro:"Casa",el:"Σπιτι"},
  altri_immobili:{it:"Altri immobili",en:"Other real estate",es:"Otros inmuebles",fr:"Autres biens immobiliers",de:"Weitere Immobilien",pt:"Outros imoveis",pl:"Inne nieruchomosci",nl:"Ander vastgoed",ro:"Alte imobile",el:"Αλλα ακινητα"},
  crediti:{it:"Crediti",en:"Receivables",es:"Creditos",fr:"Creances",de:"Forderungen",pt:"Creditos",pl:"Naleznosci",nl:"Vorderingen",ro:"Creante",el:"Απαιτησεις"},
  altro:{it:"Altro",en:"Other",es:"Otro",fr:"Autre",de:"Sonstiges",pt:"Outro",pl:"Inne",nl:"Overig",ro:"Altele",el:"Άλλο"}
};
export const DEFAULT_GOALS=[
  {id:"fondo_emergenza",name:"Fondo emergenza",target:2000,saved:0,deadline:"",icon:"💰",color:"#1D9E75",period:"annual"},
];
export const DEFAULT_BUDGET_PLAN={income:0,manualIncome:0,items:[
  {catId:1,amount:0,pct:28},{catId:2,amount:0,pct:6},{catId:3,amount:0,pct:2},
  {catId:4,amount:0,pct:15},{catId:5,amount:0,pct:4},{catId:6,amount:0,pct:4},
  {catId:7,amount:0,pct:5},{catId:8,amount:0,pct:4},{catId:9,amount:0,pct:3},
  {catId:10,amount:0,pct:5},{catId:11,amount:0,pct:2},{catId:12,amount:0,pct:3},{catId:13,amount:0,pct:3},{catId:14,amount:0,pct:5},{catId:15,amount:0,pct:2},
  {catId:16,amount:0,pct:3},{catId:17,amount:0,pct:1}
]};
export function getDeviceLocale(){try{return (navigator.languages&&navigator.languages[0])||navigator.language||"it-IT";}catch(e){return "it-IT";}}
export function getDefaultLang(){var l=getDeviceLocale().toLowerCase();var code=l.split("-")[0];return LANGUAGES.some(function(x){return x.code===code;})?code:"it";}
export function getDefaultCurrency(){var loc=getDeviceLocale().toUpperCase();var country=(loc.split("-")[1]||"");var map={US:"USD",GB:"GBP",CH:"CHF",JP:"JPY",IT:"EUR",FR:"EUR",DE:"EUR",ES:"EUR",PT:"EUR",NL:"EUR",BE:"EUR",AT:"EUR",IE:"EUR",FI:"EUR",GR:"EUR",SI:"EUR",SK:"EUR",EE:"EUR",LV:"EUR",LT:"EUR",LU:"EUR",MT:"EUR",CY:"EUR"};return map[country]||"EUR";}
export function getDefaultDateFormat(){var loc=getDeviceLocale().toUpperCase();var country=(loc.split("-")[1]||"");if(country==="US")return "mdy";if(country==="JP"||country==="CN"||country==="KR")return "ymd";return "dmy";}


function readFainanceStorageValue(key,dv){
  try{
    var s=localStorage.getItem(key);
    return s?JSON.parse(s):dv;
  }catch(e){return dv;}
}
export function useStorage(key,dv){
  var [v,setV]=useState(function(){return readFainanceStorageValue(key,dv);});
  var current=useRef({key:key,value:v});
  if(current.current.key!==key)current.current={key:key,value:readFainanceStorageValue(key,dv)};
  useEffect(function(){
    setV(current.current.value);
  },[key]);
  // Le preferenze ripristinate dal cloud devono aggiornare anche gli hook gia'
  // montati. Scrivere soltanto localStorage non basta: senza questo evento un
  // reinstall/login manterrebbe in memoria i default fino al riavvio successivo.
  useEffect(function(){
    function onRestore(ev){
      try{
        var restoredKey=String((ev&&ev.detail&&ev.detail.key)||"");
        if(restoredKey!==String(key))return;
        var next=readFainanceStorageValue(key,dv);
        current.current={key:key,value:next};
        setV(next);
      }catch(e){}
    }
    try{if(typeof window!=="undefined")window.addEventListener("fainance-storage-restore",onRestore);}catch(e){}
    return function(){try{if(typeof window!=="undefined")window.removeEventListener("fainance-storage-restore",onRestore);}catch(e){}};
  },[key]);
  var save=useCallback(function(val){
      // Persist at the call site: React can defer or replay state updaters.
      // A deferred cloud write must never become a new local edit or overwrite
      // an insertion made after the cloud callback completed.
      if(current.current.key!==key)return;
      var prev=current.current.value;
      var next=typeof val==="function"?val(prev):val;
      if(Object.is(prev,next))return;
      try{
        if(JSON.stringify(prev)===JSON.stringify(next))return;
      }catch(e){}
      try{localStorage.setItem(key,JSON.stringify(next));}catch(e){}
      current.current.value=next;
      setV(next);
      // L'evento parte solo quando il valore è davvero cambiato e dopo che la
      // copia locale è stata aggiornata. La sincronizzazione può quindi leggere
      // immediatamente il dato nuovo senza scambiare un no-op per una modifica.
      try{
        if(typeof window!=="undefined"&&window.dispatchEvent){
          var ev;
          try{ev=new CustomEvent("fainance-storage-write",{detail:{key:key}});}catch(_e){ev=new Event("fainance-storage-write");(ev as any).detail={key:key};}
          window.dispatchEvent(ev);
        }
      }catch(e){}
  },[key]);
  return [v,save];
}
export function clearFainanceLocalAccountData(uid){
  var keys=["ai_chat_v1","ai_data_access_v1","ai_dismissed_v1","ai_floating_enabled_v1","ai_floating_pos_v1","ai_tab_v1","alerts_v1","account_deleted_records_v1","appunti_documents_v1","appunti_notes_v1","bank_coords_v1","credit_cards_v1","budget_plan_v1","finance_evolution_v1","cat_order_v1","cat_sort_mode","cats_v10","custom_income_types_v1","custom_notifs_v1","default_expense_area_v1","default_expense_cat_v1","default_expense_method_v1","default_income_area_v1","default_income_type_v1","default_method_area_v1","debt_credits_v1","debt_credits_show_patrimonio_v1","debt_credits_show_expenses_v1","exp_v10","expense_cats_settings_view_v1","expense_groups_v1","expense_methods_settings_view_v1","goals_v1","history_future_mode_v1","history_sort_date_v1","history_sort_direction_v1","history_sort_secondary_v1","history_sort_secondary_direction_v1","inc_v10","income_cats_settings_view_v1","income_groups_v1","income_type_order_v1","income_type_overrides_v1","initial_setup_status_v1","legal_acceptance_date_v1","meta_events_consent_v1","meta_complete_registration_logged_v1","meth_v10","method_groups_v1","method_order_v1","method_sort_mode","notif_prefs_v1","onboarding_guide_seen_v1","patrimonio_areas_v1","patrimonio_entries_v1","patrimonio_history_v1","patrimonio_mode_v1","patrimonio_notes_v1","patrimonio_settings_area_view","patrimonio_settings_entry_view","patrimonio_values_v1","plan_usage_v1","pref_bg","pref_balance_period_mode_v1","pref_financial_month_start_day_v1","pref_biometric_lock_enabled_v1","pref_biometric_lock_timeout_v1","pref_btn_style","pref_confirm_color","pref_cur","pref_datefmt","pref_exp_color","pref_first_day_week","pref_home_balance","pref_inc_color","pref_local_lock_method_v1","pref_mobile_all_nav_order_v1","pref_mobile_menu_order_v1","pref_mobile_nav_icon_count_v1","pref_mobile_nav_order_v1","pref_sec_budget","pref_sec_cur","pref_sec_history","pref_sec_patrimonio","pref_sec_stats","pref_secondary_button_color_v1","pref_show_app_summary_header_v1","pref_summary_decimals_v1","pref_statsview","privacy_accepted_v1","rec_v10","share_projects_v1","share_category_mappings_v1","share_default_category_v1","share_receipt_uploads_v1","share_show_history_v1","shopping_active_list_id_v2","shopping_area_icons_v1","shopping_areas_v1","shopping_bought_color_v1","shopping_cards_v1","shopping_default_area_v1","shopping_deleted_records_v2","shopping_items_v1","shopping_lists_v2","shopping_product_sort_v1","shown_alert_ids_v2","stats_mode_v1","stats_month_v1","stats_range_from_v1","stats_range_to_v1","stats_year_v1","terms_accepted_v1","widget2_accent_color_v1","widget2_auto_update_v1","widget2_bank_id_v1","widget2_bg_alpha_v1","widget2_body_color_v1","widget2_enabled_v1","widget2_max_chars_v1","widget2_note_id_v1","widget2_text_size_v1","widget2_title_color_v1","widget2_type_v1","widget3_accent_color_v1","widget3_auto_update_v1","widget3_bg_alpha_v1","widget3_enabled_v1","widget3_goal_id_v1","widget3_percent_color_v1","widget3_show_amounts_v1","widget3_show_percent_v1","widget3_text_color_v1","widget_bg_alpha_v1","widget_bg_color_v1","widget_button_style_v1","widget_voice_enabled_v1","widget_expense_color_v1","widget_expense_label_v1","widget_income_color_v1","widget_income_label_v1","widget_show_header_v1","widget_subtitle_v1","widget_title_v1"];
  try{
    var prefix=uid?"user_"+String(uid)+"_":"";
    if(prefix){
      keys.forEach(function(k){localStorage.removeItem(prefix+k);localStorage.removeItem(prefix+k+"_updated_at");});
      Object.keys(localStorage).forEach(function(k){if(k.indexOf(prefix)===0||k.indexOf("gsp_view_"+String(uid)+"_")===0)localStorage.removeItem(k);});
    }else{
      // Compatibilità con installazioni precedenti: rimuove soltanto le vecchie
      // chiavi non associate a un account, senza toccare i dati degli altri utenti.
      keys.forEach(function(k){localStorage.removeItem(k);localStorage.removeItem(k+"_updated_at");});
      Object.keys(localStorage).forEach(function(k){if(k.indexOf("gsp_view_")===0&&k.indexOf("user_")!==0)localStorage.removeItem(k);});
    }
  }catch(e){}
}
export function localDateKey(d){var value=d instanceof Date?d:new Date(d||Date.now());var y=value.getFullYear();var m=String(value.getMonth()+1).padStart(2,"0");var day=String(value.getDate()).padStart(2,"0");return y+"-"+m+"-"+day;}
export function dateOffset(n){var d=new Date();d.setDate(d.getDate()-Number(n||0));return localDateKey(d);}
export function todayStr(){return localDateKey(new Date());}
export function fmtDate(iso,fmt){if(!iso)return "";var p=iso.split("-");if(fmt==="mdy")return p[1]+"/"+p[2]+"/"+p[0];if(fmt==="ymd")return iso;return p[2]+"/"+p[1]+"/"+p[0];}
export function parseMoney(value){
  if(typeof value==="number")return isFinite(value)?value:0;
  var raw=String(value==null?"":value).trim();
  if(!raw)return 0;
  raw=raw.replace(/[^\d,.\-]/g,"");
  var lastComma=raw.lastIndexOf(",");
  var lastDot=raw.lastIndexOf(".");
  if(lastComma>=0&&lastDot>=0){
    raw=lastComma>lastDot?raw.replace(/\./g,"").replace(",","."):raw.replace(/,/g,"");
  }else if(lastComma>=0){
    raw=raw.replace(",",".");
  }
  var n=parseFloat(raw);
  return isNaN(n)?0:n;
}
export function numberLocale(lang){
  var code=String(lang||"").trim().toLowerCase();
  if(!code){
    try{code=String(localStorage.getItem("pref_lang_v2")||"").trim().toLowerCase();}catch(e){}
  }
  var map={it:"it-IT",en:"en-US",es:"es-ES",fr:"fr-FR",de:"de-DE",pt:"pt-PT",pl:"pl-PL",nl:"nl-NL",ro:"ro-RO",el:"el-GR"};
  var base=code.split(/[-_]/)[0];
  return map[base]||code||"it-IT";
}
export function formatNumber(value,lang,options){
  var n=Number(value);
  if(!isFinite(n))n=0;
  var opts=Object.assign({useGrouping:true},options||{});
  try{return new Intl.NumberFormat(numberLocale(lang),opts).format(n);}catch(e){
    var max=typeof opts.maximumFractionDigits==="number"?opts.maximumFractionDigits:2;
    var min=typeof opts.minimumFractionDigits==="number"?opts.minimumFractionDigits:0;
    var fixed=n.toFixed(Math.max(min,max));
    var parts=fixed.split(".");
    parts[0]=parts[0].replace(/\B(?=(\d{3})+(?!\d))/g,".");
    if(max===0)return parts[0];
    return parts[0]+","+(parts[1]||"").slice(0,max);
  }
}
export function fmtAmt(n,sym,lang?: any){return String(sym||"")+"\u00A0"+formatNumber(n,lang,{minimumFractionDigits:2,maximumFractionDigits:2});}
export function smallDecimalNode(value,lang,scale="0.70em") {
  if (value == null || typeof value === "boolean") return value as any;
  if (typeof value !== "string" && typeof value !== "number") return value as any;
  var raw=String(value);
  var decimal=",";
  try{
    var decimalPart=new Intl.NumberFormat(numberLocale(lang)).formatToParts(1.1).find(function(part){return part.type==="decimal";});
    if(decimalPart&&decimalPart.value)decimal=decimalPart.value;
  }catch(e){}
  var escaped=decimal.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  var splitRe=new RegExp("("+escaped+"\\d+)","g");
  var exactRe=new RegExp("^"+escaped+"\\d+$");
  var parts=raw.split(splitRe);
  if(parts.length===1)return raw;
  return <>{parts.map(function(part,index){
    return exactRe.test(part)
      ? <span key={index} className="fainance-small-decimals" style={{fontSize:scale,fontWeight:"inherit",verticalAlign:"baseline"}}>{part}</span>
      : part;
  })}</>;
}
export function rateMonth(item,mk){
  return itemAmountForMonth(item,mk);
}

// ── BALANCE PERIOD HELPERS ──────────────────────────────────────────────────
// A financial month is labelled by the calendar month in which it ends.
// Example, start day 27: “2026-09” means 2026-08-27 → 2026-09-26.
function balancePeriodLocalDate(iso){
  var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso||""));
  if(!m)return null;
  var d=new Date(Number(m[1]),Number(m[2])-1,Number(m[3]),12,0,0,0);
  return isNaN(d.getTime())?null:d;
}
function balancePeriodStartAt(year,monthIndex,requestedDay){
  var day=Math.max(1,Math.min(31,Number(requestedDay)||1));
  var last=new Date(year,monthIndex+1,0,12,0,0,0).getDate();
  return new Date(year,monthIndex,Math.min(day,last),12,0,0,0);
}
function balancePeriodIso(d){
  return String(d.getFullYear())+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
export function balancePeriodRangeForDate(referenceDate,mode,startDay){
  var ref=referenceDate instanceof Date?new Date(referenceDate):balancePeriodLocalDate(referenceDate);
  if(!ref||isNaN(ref.getTime()))ref=new Date();
  ref.setHours(12,0,0,0);
  var financial=String(mode||"calendar")==="financial";
  if(!financial){
    var cs=new Date(ref.getFullYear(),ref.getMonth(),1,12,0,0,0);
    var ce=new Date(ref.getFullYear(),ref.getMonth()+1,0,12,0,0,0);
    return {start:cs,end:ce,key:String(ce.getFullYear())+"-"+String(ce.getMonth()+1).padStart(2,"0"),startIso:balancePeriodIso(cs),endIso:balancePeriodIso(ce)};
  }
  var day=Math.max(1,Math.min(31,Number(startDay)||27));
  var currentStart=balancePeriodStartAt(ref.getFullYear(),ref.getMonth(),day);
  var start,nextStart;
  if(ref>=currentStart){
    start=currentStart;
    nextStart=balancePeriodStartAt(ref.getFullYear(),ref.getMonth()+1,day);
  }else{
    start=balancePeriodStartAt(ref.getFullYear(),ref.getMonth()-1,day);
    nextStart=currentStart;
  }
  var end=new Date(nextStart);
  end.setDate(end.getDate()-1);
  var key=String(end.getFullYear())+"-"+String(end.getMonth()+1).padStart(2,"0");
  return {start:start,end:end,key:key,startIso:balancePeriodIso(start),endIso:balancePeriodIso(end)};
}
export function balancePeriodRangeForKey(monthKey,mode,startDay){
  var p=String(monthKey||"").split("-");
  var year=parseInt(p[0],10),month=parseInt(p[1],10);
  if(!year||month<1||month>12)return balancePeriodRangeForDate(new Date(),mode,startDay);
  if(String(mode||"calendar")!=="financial"){
    var cs=new Date(year,month-1,1,12,0,0,0);
    var ce=new Date(year,month,0,12,0,0,0);
    return {start:cs,end:ce,key:String(monthKey),startIso:balancePeriodIso(cs),endIso:balancePeriodIso(ce)};
  }
  var day=Math.max(1,Math.min(31,Number(startDay)||27));
  var start,nextStart;
  if(day===1){
    start=balancePeriodStartAt(year,month-1,day);
    nextStart=balancePeriodStartAt(year,month,day);
  }else{
    start=balancePeriodStartAt(year,month-2,day);
    nextStart=balancePeriodStartAt(year,month-1,day);
  }
  var end=new Date(nextStart);
  end.setDate(end.getDate()-1);
  return {start:start,end:end,key:String(monthKey),startIso:balancePeriodIso(start),endIso:balancePeriodIso(end)};
}
export function amountForBalancePeriodMonth(item,monthKey,viewMode,periodMode,startDay){
  if(!item||!monthKey)return 0;
  var range=balancePeriodRangeForKey(monthKey,periodMode,startDay);
  var itemDate=balancePeriodLocalDate(item.date);
  var amount=Number(item.amount||0);
  function inside(d){return !!d&&d>=range.start&&d<=range.end;}
  if(String(viewMode||"rateizzato")==="reale"||!item.rateizzato)return inside(itemDate)?amount:0;
  var rateCount=Math.max(0,Math.floor(Number(item.rate)||0));
  if(!rateCount||!itemDate)return 0;
  var scale=10**(Number.isInteger(item.minorUnitDigits)&&item.minorUnitDigits>=0&&item.minorUnitDigits<=4?item.minorUnitDigits:2);
  var cents=Math.round(amount*scale);
  var base=Math.floor(cents/rateCount);
  var total=0;
  for(var i=0;i<rateCount;i++){
    var shift=item.rateDirection==="backward"?-i:i;
    var targetMonth=new Date(itemDate.getFullYear(),itemDate.getMonth()+shift,1,12,0,0,0);
    var last=new Date(targetMonth.getFullYear(),targetMonth.getMonth()+1,0,12,0,0,0).getDate();
    var installmentDate=new Date(targetMonth.getFullYear(),targetMonth.getMonth(),Math.min(itemDate.getDate(),last),12,0,0,0);
    if(!inside(installmentDate))continue;
    var share=i===rateCount-1?cents-base*(rateCount-1):base;
    total+=share/scale;
  }
  return total;
}

// ── DATE HELPERS (from working version) ──────────────────────────────────────
export const MONTH_NAMES_TO_NUM = {};
[["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"],
 ["january","february","march","april","may","june","july","august","september","october","november","december"],
 ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],
 ["janvier","fevrier","mars","avril","mai","juin","juillet","aout","septembre","octobre","novembre","decembre"]
].forEach(function(arr){arr.forEach(function(n,i){MONTH_NAMES_TO_NUM[n.toLowerCase()]=i+1;});});
["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"].forEach(function(m,i){MONTH_NAMES_TO_NUM[m]=i+1;});
["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"].forEach(function(m,i){MONTH_NAMES_TO_NUM[m]=i+1;});

export function excelSerialToISO(serial) {
  var d = new Date(Date.UTC(1899,11,30) + Math.round(serial)*86400000);
  return d.toISOString().split("T")[0];
}

// Exact replica of parseCellDate from working version
export function parseDateWithFormat(raw, fmt) {
  if (raw===null||raw===undefined||raw==="") return "";
  if (raw instanceof Date && !isNaN(raw.getTime())) return raw.toISOString().split("T")[0];
  if (typeof raw==="number" && isFinite(raw)) {
    if (raw>1&&raw<100000) return excelSerialToISO(raw);
  }
  var s = String(raw).trim();
  if (!s) return "";
  // Excel serial numbers can arrive as strings after a spreadsheet import.
  if (/^\d+(?:\.\d+)?$/.test(s)) {
    var serial = Number(s);
    if (isFinite(serial) && serial>1 && serial<100000) return excelSerialToISO(serial);
  }
  // ISO yyyy-mm-dd
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0,10);
  // "12 gennaio 2026" or "12 Jan 2026"
  var tm = s.match(/^(\d{1,2})[\s\-\/]+([A-Za-zàèéìòùáéíóú]{3,})[\s\-\/,]+(\d{2,4})$/);
  if (tm) {
    var mNum = MONTH_NAMES_TO_NUM[tm[2].toLowerCase()];
    if (mNum) {
      var y = tm[3].length===2 ? "20"+tm[3] : tm[3];
      return y+"-"+String(mNum).padStart(2,"0")+"-"+tm[1].padStart(2,"0");
    }
  }
  var sep = s.includes("/") ? "/" : s.includes(".") ? "." : s.includes("-") ? "-" : null;
  if (sep) {
    var ps = s.split(sep);
    if (ps.length===3) {
      var a=ps[0].trim(),b=ps[1].trim(),c=ps[2].trim();
      // yyyy-mm-dd already caught above, but handle yyyy/mm/dd
      if (a.length===4) return a+"-"+b.padStart(2,"0")+"-"+c.padStart(2,"0");
      var yr = c.length===2 ? "20"+c : c;
      if (fmt==="mdy") return yr+"-"+a.padStart(2,"0")+"-"+b.padStart(2,"0");
      // dmy (default) and auto
      return yr+"-"+b.padStart(2,"0")+"-"+a.padStart(2,"0");
    }
  }
  return "";
}

// ── ANDROID-SAFE DOWNLOAD ────────────────────────────────────────────────────
export function androidDownload(filename,blob,onDone){
  var cap=window.Capacitor;
  if(cap&&cap.Plugins&&cap.Plugins.Filesystem&&cap.Plugins.Share){
    var reader=new FileReader();
    reader.onloadend=function(){
      var b64=reader.result.split(",")[1];
      cap.Plugins.Filesystem.writeFile({path:filename,data:b64,directory:"CACHE",recursive:true})
        .then(function(res){
          return cap.Plugins.Share.share({title:filename,url:res.uri,dialogTitle:"Salva o condividi "+filename});
        })
        .then(function(){if(onDone)onDone();})
        .catch(function(e){console.error(e);if(onDone)onDone();});
    };
    reader.readAsDataURL(blob);
  } else {
    // Fallback web
    var url=URL.createObjectURL(blob);
    var a=document.createElement("a");
    a.href=url;a.download=filename;
    a.style.display="none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(url);if(onDone)onDone();},1000);
  }
}

export function exportToCSV(expenses,incomes,cats,methods,dateFmt,cb,filename){var rows=[["Tipo","Data","Importo","Categoria","Metodo","Descrizione","Rateizzato","Rate"]];for(var i=0;i<expenses.length;i++){var e=expenses[i];var c=cats.find(function(x){return x.id===e.catId;})||{name:""};var m=methods.find(function(x){return x.id===e.methodId;})||{name:""};rows.push(["Uscita",fmtDate(e.date,dateFmt),e.amount,c.name,m.name,e.desc||"",e.rateizzato?"SI":"NO",e.rateizzato?e.rate:""]);}for(var j=0;j<incomes.length;j++){var inc=incomes[j];var it=getAllIncomeTypes().find(function(x){return x.id===inc.type;})||{name:inc.type||""};rows.push(["Entrata",fmtDate(inc.date,dateFmt),inc.amount,it.name,incomeReceiptExportName(inc,methods),inc.desc||"",inc.rateizzato?"SI":"NO",inc.rateizzato?inc.rate:""]);}var csv=rows.map(function(r){return r.map(function(c){return '"'+String(c==null?"":c).replace(/"/g,'""')+'"';}).join(",");}).join("\n");androidDownload(filename||"fainance.csv",new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8;"}),cb);}
export function exportToXLSX(expenses,incomes,cats,methods,dateFmt,cb,filename){
  function xmlText(value){
    var s=String(value==null?"":value);
    s=s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
    return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
  }
  function colName(index){
    var name="";
    var n=index+1;
    while(n>0){
      var r=(n-1)%26;
      name=String.fromCharCode(65+r)+name;
      n=Math.floor((n-1)/26);
    }
    return name;
  }
  function mkSheet(rows){
    var x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>';
    for(var ri=0;ri<rows.length;ri++){
      x+='<row r="'+(ri+1)+'">';
      for(var ci=0;ci<rows[ri].length;ci++){
        var cell=rows[ri][ci];
        var addr=colName(ci)+(ri+1);
        if(typeof cell==="number"&&isFinite(cell)){
          x+='<c r="'+addr+'" t="n"><v>'+String(cell).replace(",",".")+'</v></c>';
        }else{
          x+='<c r="'+addr+'" t="inlineStr"><is><t>'+xmlText(cell)+'</t></is></c>';
        }
      }
      x+='</row>';
    }
    return x+'</sheetData></worksheet>';
  }
  var eRows=[["Data","Importo","Categoria","Metodo","Descrizione","Rateizzato","Rate"]];
  for(var ei=0;ei<(expenses||[]).length;ei++){
    var e=expenses[ei];
    var ec=(cats||[]).find(function(x){return x.id===e.catId;})||{name:""};
    var em=(methods||[]).find(function(x){return x.id===e.methodId;})||{name:""};
    eRows.push([fmtDate(e.date,dateFmt),Number(e.amount)||0,ec.name,em.name,e.desc||"",e.rateizzato?"SI":"NO",e.rateizzato?e.rate:""]);
  }
  var iRows=[["Data","Importo","Tipo","Ricezione","Descrizione","Rateizzato","Rate"]];
  for(var ii=0;ii<(incomes||[]).length;ii++){
    var inc2=incomes[ii];
    var iit=getAllIncomeTypes().find(function(x){return x.id===inc2.type;})||{name:inc2.type||""};
    iRows.push([fmtDate(inc2.date,dateFmt),Number(inc2.amount)||0,iit.name,incomeReceiptExportName(inc2,methods),inc2.desc||"",inc2.rateizzato?"SI":"NO",inc2.rateizzato?inc2.rate:""]);
  }
  var fname=String(filename||"fainance.xlsx").toLowerCase();
  var hasExpenses=(expenses||[]).length>0;
  var hasIncomes=(incomes||[]).length>0;
  var onlyExpenses=fname.indexOf("uscite")>=0||fname.indexOf("expenses")>=0;
  var onlyIncomes=fname.indexOf("entrate")>=0||fname.indexOf("income")>=0||fname.indexOf("incomes")>=0;
  var sheets=[];
  if(onlyExpenses){sheets.push({name:"Uscite",rows:eRows});}
  else if(onlyIncomes){sheets.push({name:"Entrate",rows:iRows});}
  else{
    if(hasExpenses)sheets.push({name:"Uscite",rows:eRows});
    if(hasIncomes)sheets.push({name:"Entrate",rows:iRows});
    if(!sheets.length)sheets.push({name:"Dati",rows:[["Nessun dato"]]});
  }
  function safeSheetName(name){return String(name||"Dati").replace(/[\\/\?\*\[\]:]/g," ").slice(0,31)||"Dati";}
  var sheetTags=[];
  var relTags=[];
  var overrideTags=['<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'];
  var entries=[];
  for(var si=0;si<sheets.length;si++){
    var sid=si+1;
    var rId="rId"+sid;
    sheetTags.push('<sheet name="'+xmlText(safeSheetName(sheets[si].name))+'" sheetId="'+sid+'" r:id="'+rId+'"/>');
    relTags.push('<Relationship Id="'+rId+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+sid+'.xml"/>');
    overrideTags.push('<Override PartName="/xl/worksheets/sheet'+sid+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>');
    entries.push({name:"xl/worksheets/sheet"+sid+".xml",data:mkSheet(sheets[si].rows)});
  }
  var wbXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+sheetTags.join("")+'</sheets></workbook>';
  var relsXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+relTags.join("")+'</Relationships>';
  var ctXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+overrideTags.join("")+'</Types>';
  var rootRels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  var enc=new TextEncoder();
  function strBytes(s){return enc.encode(String(s));}
  function u16(n){return[n&0xFF,(n>>8)&0xFF];}
  function u32(n){return[n&0xFF,(n>>8)&0xFF,(n>>16)&0xFF,(n>>24)&0xFF];}
  function calcCrc(data){
    var tbl=[];
    for(var n=0;n<256;n++){var cv=n;for(var k=0;k<8;k++)cv=cv&1?(0xEDB88320^(cv>>>1)):cv>>>1;tbl[n]=cv;}
    var r=0xFFFFFFFF;
    for(var i=0;i<data.length;i++)r=tbl[(r^data[i])&0xFF]^(r>>>8);
    return(r^0xFFFFFFFF)>>>0;
  }
  function mkEntry(name,dataStr){
    var nb=strBytes(name);
    var db=strBytes(dataStr);
    var cr=calcCrc(db);
    var utf8Flag=0x0800;
    var lh=[0x50,0x4B,0x03,0x04,20,0].concat(u16(utf8Flag),u16(0),u16(0),u16(0));
    lh=lh.concat(u32(cr),u32(db.length),u32(db.length),u16(nb.length),u16(0));
    return{lh:lh,nb:nb,db:db,cr:cr,off:0};
  }
  var allEntries=[mkEntry("[Content_Types].xml",ctXml),mkEntry("_rels/.rels",rootRels),mkEntry("xl/workbook.xml",wbXml),mkEntry("xl/_rels/workbook.xml.rels",relsXml)].concat(entries.map(function(e){return mkEntry(e.name,e.data);}));
  var zip=[];
  var off=0;
  for(var j=0;j<allEntries.length;j++){
    allEntries[j].off=off;
    var rec=allEntries[j].lh.concat(Array.from(allEntries[j].nb),Array.from(allEntries[j].db));
    zip=zip.concat(rec);
    off+=rec.length;
  }
  var cdStart=off;
  var cd=[];
  var utf8Flag=0x0800;
  for(var j2=0;j2<allEntries.length;j2++){
    var en=allEntries[j2];
    var cde=[0x50,0x4B,0x01,0x02,20,0,20,0].concat(u16(utf8Flag),u16(0),u16(0),u16(0));
    cde=cde.concat(u32(en.cr),u32(en.db.length),u32(en.db.length),u16(en.nb.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(en.off));
    cde=cde.concat(Array.from(en.nb));
    cd=cd.concat(cde);
  }
  zip=zip.concat(cd);
  var eocd=[0x50,0x4B,0x05,0x06,0,0,0,0].concat(u16(allEntries.length),u16(allEntries.length),u32(cd.length),u32(cdStart),u16(0));
  zip=zip.concat(eocd);
  var ua=new Uint8Array(zip);
  androidDownload(filename||"fainance.xlsx",new Blob([ua],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),cb);
}
export function parseCSVText(text){var lines=text.split(/\r?\n/).filter(function(l){return l.trim();});if(lines.length<2)return null;return lines.map(function(line){var cols=[],cur="",inQ=false;for(var i=0;i<line.length;i++){var ch=line[i];if(ch==='"'){if(inQ&&line[i+1]==='"'){cur+='"';i++;}else inQ=!inQ;}else if((ch===','||ch===';')&&!inQ){cols.push(cur.trim());cur="";}else cur+=ch;}cols.push(cur.trim());return cols;});}
function sortBySavedIds(items,order){var list=Array.isArray(items)?items.slice():[];var ids=(Array.isArray(order)?order:[]).map(function(id){return String(id);}).filter(Boolean);if(!ids.length)return list;var pos={};ids.forEach(function(id,i){if(pos[id]===undefined)pos[id]=i;});return list.map(function(item,index){var key=String(item&&item.id);return{item:item,index:index,rank:pos[key]===undefined?Number.MAX_SAFE_INTEGER:pos[key]};}).sort(function(a,b){if(a.rank!==b.rank)return a.rank-b.rank;return a.index-b.index;}).map(function(x){return x.item;});}
export function sortedCats(cats,catOrder,catSortMode,expGrps){var list=Array.isArray(cats)?cats:[];var savedOrder=Array.isArray(catOrder)?catOrder:[];if(savedOrder.length)return sortBySavedIds(list,savedOrder);var grps=expGrps||DEFAULT_EXPENSE_GROUPS;return list.slice().sort(function(a,b){var gi=grps.findIndex(function(g){return String(g.id)===String(a.group);});var gj=grps.findIndex(function(g){return String(g.id)===String(b.group);});if(gi<0)gi=grps.length;if(gj<0)gj=grps.length;return gi-gj;});}
export function sortedMethods(methods,methodOrder,methodSortMode){var active=(Array.isArray(methods)?methods:[]).filter(function(m){return !m.archived&&!m.deleted;});var savedOrder=Array.isArray(methodOrder)?methodOrder:[];if(savedOrder.length)return sortBySavedIds(active,savedOrder);if(methodSortMode==="group"){return active.slice().sort(function(a,b){var gl=["conti","carte","altri"];var ga=gl.indexOf(a.group||"altri"),gb=gl.indexOf(b.group||"altri");if(ga<0)ga=gl.length;if(gb<0)gb=gl.length;return ga-gb;});}return active;}

// ── CHARTS ───────────────────────────────────────────────────────────────────
