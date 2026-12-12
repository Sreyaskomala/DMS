export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://dms-beryl-iota.vercel.app';

export type StoreCategory =
  | 'CGM Sensors'
  | 'Insulins'
  | 'Oral Diabetes Care'
  | 'Needles & Test Strips'
  | 'Insulin Coolers & Hypo Care';

export type DiabetesTarget = 'Type 1 (T1D / TD1)' | 'Type 2 (T2D)' | 'Both T1D & T2D';

export interface StoreProduct {
  id: string;
  name: string;
  brand: string;
  category: StoreCategory;
  target: DiabetesTarget;
  price: number; // All taxes & Pan-India shipping included
  mrp: number;
  unitLabel: string;
  tagline: string;
  description: string;
  highlights: string[];
  prescriptionRequired: boolean;
  coldChain: boolean;
  badge?: string;
  wearDays?: number;
  image: string;
  seoKeywords: string[];
}

export const CGM_PRODUCTS: StoreProduct[] = [
  {
    id: 'freestyle-libre-2-plus',
    name: 'FreeStyle Libre 2 Plus CGM Sensor',
    brand: 'Abbott',
    category: 'CGM Sensors',
    target: 'Both T1D & T2D',
    price: 4300,
    mrp: 5138,
    unitLabel: '1 Sensor Pack (15 Days)',
    tagline: '15-day continuous glucose monitor with minute-by-minute Bluetooth alarms.',
    description:
      'Genuine Abbott FreeStyle Libre 2 Plus CGM sensor delivering automatic real-time glucose readings every minute directly to your smartphone—no routine fingersticks needed. Ideal for Type 1 (TD1) intensive insulin therapy and Type 2 diabetes tight glycemic control.',
    highlights: [
      '15 Days Continuous Wear',
      'Optional Real-Time High/Low Bluetooth Alarms',
      'Water-Resistant & Factory Calibrated',
      'All Taxes & Pan-India 4–5 Day Delivery Included',
    ],
    prescriptionRequired: false,
    coldChain: false,
    badge: 'Most Advanced 15-Day CGM',
    wearDays: 15,
    image: '/store/cgm-libre2.jpg',
    seoKeywords: [
      'FreeStyle Libre 2 Plus price in India',
      'Abbott Libre 2 Plus CGM sensor India',
      'Libre 2 Plus buy online Hyderabad Vizag',
      'Type 1 diabetes CGM sensor',
    ],
  },
  {
    id: 'sinocare-ican-i6',
    name: 'Sinocare iCan i6 CGM Sensor',
    brand: 'Sinocare',
    category: 'CGM Sensors',
    target: 'Both T1D & T2D',
    price: 3650,
    mrp: 4499,
    unitLabel: '1 Sensor Pack (15 Days)',
    tagline: '15-day real-time wireless CGM with IP28 waterproof rating and app alerts.',
    description:
      'Sinocare iCan i6 Continuous Glucose Monitoring System streams real-time interstitial glucose trends straight to iOS and Android via Bluetooth. Factory-calibrated with zero fingerstick calibration and built-in customizable hypo/hyper alerts.',
    highlights: [
      '15 Days Real-Time Bluetooth Monitoring',
      'Zero Fingerstick Calibration Required',
      'IP28 Waterproof for Shower & Swim',
      'All Taxes & Pan-India 4–5 Day Delivery Included',
    ],
    prescriptionRequired: false,
    coldChain: false,
    badge: '15-Day Real-Time CGM',
    wearDays: 15,
    image: '/store/cgm-ican-i6.jpg',
    seoKeywords: [
      'Sinocare iCan i6 CGM price India',
      'Sinocare CGM sensor online India',
      'Continuous glucose monitor India',
    ],
  },
  {
    id: 'linx-cgm-sensor',
    name: 'Linx CGM Sensor (Vitatok Compatible)',
    brand: 'Linx / Vitatok',
    category: 'CGM Sensors',
    target: 'Both T1D & T2D',
    price: 3200,
    mrp: 3999,
    unitLabel: '1 Sensor Pack (14–15 Days)',
    tagline: 'Slim all-in-one wearable CGM sensor compatible with Linx & Vitatok ecosystems.',
    description:
      'Compact, lightweight real-time CGM sensor used across Linx and Vitatok continuous monitoring apps. Delivers automatic Bluetooth glucose updates with trend arrows to help Type 1 (TD1) and Type 2 diabetes patients adjust meals, exercise, and insulin safely.',
    highlights: [
      'Continuous Bluetooth Trend Tracking',
      'Compact 1-Piece Wearable Sensor',
      'Compatible with Linx & Vitatok Monitoring',
      'All Taxes & Pan-India 4–5 Day Delivery Included',
    ],
    prescriptionRequired: false,
    coldChain: false,
    badge: 'Best Value Real-Time CGM',
    wearDays: 15,
    image: '/store/cgm-linx.jpg',
    seoKeywords: [
      'Linx CGM sensor price India',
      'Vitatok CGM sensor buy online',
      'Affordable CGM sensor India',
    ],
  },
  {
    id: 'freestyle-libre-14-day',
    name: 'FreeStyle Libre CGM Sensor (14 Days)',
    brand: 'Abbott',
    category: 'CGM Sensors',
    target: 'Both T1D & T2D',
    price: 3000,
    mrp: 4881,
    unitLabel: '1 Sensor Pack (14 Days)',
    tagline: 'India’s trusted 14-day painless flash glucose monitoring sensor with 1-second NFC scan.',
    description:
      'Abbott FreeStyle Libre 14-day Flash Glucose Monitoring sensor tracks glucose levels day and night without painful finger pricks. Scan anytime with LibreLink mobile app or FreeStyle Reader for complete 8-hour glucose history and ambulatory glucose profiles.',
    highlights: [
      '14 Days Painless Flash Scanning',
      '1-Second Scan Over Clothing',
      'Tracks Meal Spikes, Nocturnal Lows & TIR',
      'All Taxes & Pan-India 4–5 Day Delivery Included',
    ],
    prescriptionRequired: false,
    coldChain: false,
    badge: 'Best Seller · Save 38%',
    wearDays: 14,
    image: '/store/cgm-libre14.jpg',
    seoKeywords: [
      'FreeStyle Libre price in India',
      'FreeStyle Libre 14 day sensor online',
      'CGM sensor lowest price India',
      'Hyderabad Vizag FreeStyle Libre delivery',
    ],
  },
];

export const INSULIN_AND_MEDICINE_PRODUCTS: StoreProduct[] = [
  // Basal Insulins (Cold-Chain 2-8°C)
  {
    id: 'lantus-solostar-pen',
    name: 'Lantus SoloStar Pen (Insulin Glargine 100 IU/ml)',
    brand: 'Sanofi India',
    category: 'Insulins',
    target: 'Both T1D & T2D',
    price: 795,
    mrp: 985,
    unitLabel: '3 ml Pre-Filled Disposable Pen',
    tagline: '24-hour once-daily background basal insulin for Type 1 (TD1) & Type 2 diabetes.',
    description:
      'Long-acting basal insulin analog (Insulin Glargine rDNA) delivering steady 24-hour glucose control without pronounced peaks. Packed with cold-chain ice-gel insulation for 2°C–8°C safety during transit. Valid prescription required.',
    highlights: [
      'Cold-Chain Packed (2°C–8°C)',
      'Steady 24-Hour Basal Release',
      'Schedule H Rx Verified',
    ],
    prescriptionRequired: true,
    coldChain: true,
    badge: 'Cold-Chain Insured',
    image: '/store/insulin-coldchain.jpg',
    seoKeywords: ['Lantus SoloStar pen price India', 'Insulin Glargine buy online', 'basal insulin TD1'],
  },
  {
    id: 'tresiba-flextouch',
    name: 'Tresiba FlexTouch Pen (Insulin Degludec U-100)',
    brand: 'Novo Nordisk',
    category: 'Insulins',
    target: 'Both T1D & T2D',
    price: 1390,
    mrp: 1650,
    unitLabel: '3 ml FlexTouch Pen',
    tagline: 'Ultra-long-acting basal insulin (42+ hrs) with minimal nocturnal hypoglycemia.',
    description:
      'Insulin Degludec ultra-long-acting basal pen designed for smooth, predictable 24+ hour fasting glucose control in Type 1 and Type 2 diabetes with flexible dosing timing.',
    highlights: [
      '42-Hour Flat Profile',
      'Reduced Nighttime Hypoglycemia Risk',
      '2°C–8°C Cold-Chain Packed',
    ],
    prescriptionRequired: true,
    coldChain: true,
    image: '/store/insulin-coldchain.jpg',
    seoKeywords: ['Tresiba FlexTouch price India', 'Insulin Degludec online', 'long acting insulin T1D'],
  },
  {
    id: 'toujeo-solostar',
    name: 'Toujeo SoloStar Pen (Insulin Glargine U-300)',
    brand: 'Sanofi India',
    category: 'Insulins',
    target: 'Both T1D & T2D',
    price: 1040,
    mrp: 1250,
    unitLabel: '1.5 ml U-300 SoloStar Pen',
    tagline: 'Concentrated U-300 Glargine basal pen for ultra-flat 36-hour glycemic control.',
    description:
      'Concentrated 300 Units/ml Insulin Glargine reducing day-to-day glycemic variability and morning lows. Delivered under strict 2°C–8°C thermal insulation.',
    highlights: ['U-300 High Concentration', 'Up to 36h Coverage', 'Cold-Chain Transit'],
    prescriptionRequired: true,
    coldChain: true,
    image: '/store/insulin-coldchain.jpg',
    seoKeywords: ['Toujeo SoloStar price India', 'Glargine U300 insulin online'],
  },
  {
    id: 'basaglar-kwikpen',
    name: 'Basaglar KwikPen (Insulin Glargine)',
    brand: 'Eli Lilly',
    category: 'Insulins',
    target: 'Both T1D & T2D',
    price: 610,
    mrp: 745,
    unitLabel: '3 ml KwikPen',
    tagline: 'Cost-effective quality basal insulin glargine pen with gentle dose dialing.',
    description:
      'Clinically equivalent biosimilar Insulin Glargine 100 IU/ml pen providing reliable 24-hour basal coverage at lower monthly cost.',
    highlights: ['Lower Cost Basal Option', '1-Unit Dose Precision', 'Cold-Chain Packed'],
    prescriptionRequired: true,
    coldChain: true,
    image: '/store/insulin-coldchain.jpg',
    seoKeywords: ['Basaglar KwikPen price India', 'Glargine biosimilar insulin'],
  },
  // Bolus & Premix Insulins
  {
    id: 'novorapid-flexpen',
    name: 'NovoRapid FlexPen (Insulin Aspart 100 IU/ml)',
    brand: 'Novo Nordisk',
    category: 'Insulins',
    target: 'Both T1D & T2D',
    price: 685,
    mrp: 825,
    unitLabel: '3 ml FlexPen',
    tagline: 'Fast-acting mealtime bolus insulin acting within 10–20 minutes.',
    description:
      'Rapid-acting insulin analog used right before meals to blunt post-prandial glucose spikes in Type 1 (TD1) basal-bolus regimens and Type 2 diabetes.',
    highlights: ['Onset in 10–20 Minutes', 'Flexible Mealtime Dosing', 'Cold-Chain 2°C–8°C'],
    prescriptionRequired: true,
    coldChain: true,
    badge: 'Fast Mealtime Bolus',
    image: '/store/insulin-coldchain.jpg',
    seoKeywords: ['NovoRapid FlexPen price India', 'Insulin Aspart online', 'TD1 bolus insulin'],
  },
  {
    id: 'fiasp-flextouch',
    name: 'Fiasp FlexTouch Pen (Faster-Acting Insulin Aspart)',
    brand: 'Novo Nordisk',
    category: 'Insulins',
    target: 'Type 1 (T1D / TD1)',
    price: 820,
    mrp: 980,
    unitLabel: '3 ml FlexTouch Pen',
    tagline: 'Ultra-rapid mealtime insulin appearing in bloodstream in ~2.5 minutes.',
    description:
      'Next-generation faster-acting insulin aspart formulated with niacinamide for rapid absorption—ideal for high-glycemic Indian meals like rice, idli, and rotis in T1D/T2D.',
    highlights: ['Ultra-Rapid 2.5 min Onset', 'Great for Indian Meals', 'Cold-Chain Verified'],
    prescriptionRequired: true,
    coldChain: true,
    image: '/store/insulin-coldchain.jpg',
    seoKeywords: ['Fiasp FlexTouch price India', 'faster insulin aspart T1D'],
  },
  {
    id: 'humalog-kwikpen',
    name: 'Humalog KwikPen (Insulin Lispro 100 IU/ml)',
    brand: 'Eli Lilly',
    category: 'Insulins',
    target: 'Both T1D & T2D',
    price: 660,
    mrp: 790,
    unitLabel: '3 ml KwikPen',
    tagline: 'Rapid-acting mealtime insulin Lispro pen for post-meal glucose spike control.',
    description:
      'Rapid mealtime analog injected 0–15 minutes before meals. Cold-chain dispatched with temperature protection.',
    highlights: ['Rapid Bolus Action', 'Light-Touch KwikPen', 'Cold-Chain 2°C–8°C'],
    prescriptionRequired: true,
    coldChain: true,
    image: '/store/insulin-coldchain.jpg',
    seoKeywords: ['Humalog KwikPen price India', 'Insulin Lispro online'],
  },
  {
    id: 'ryzodeg-flextouch',
    name: 'Ryzodeg 70/30 FlexTouch Pen (Degludec + Aspart)',
    brand: 'Novo Nordisk',
    category: 'Insulins',
    target: 'Type 2 (T2D)',
    price: 1540,
    mrp: 1850,
    unitLabel: '3 ml FlexTouch Pen',
    tagline: 'Co-formulation combining 70% ultra-long basal & 30% rapid mealtime insulin.',
    description:
      'First soluble dual-action co-formulation (Insulin Degludec + Insulin Aspart) offering both fasting and major-meal coverage in a single injection.',
    highlights: ['No Resuspension Needed', 'Basal + Bolus in One Pen', 'Cold-Chain Transit'],
    prescriptionRequired: true,
    coldChain: true,
    image: '/store/insulin-coldchain.jpg',
    seoKeywords: ['Ryzodeg FlexTouch price India', 'Ryzodeg 70/30 pen online'],
  },
  // Oral Type 2 Diabetes Medicines
  {
    id: 'rybelsus-7mg',
    name: 'Rybelsus 7mg Tablets (Oral Semaglutide GLP-1 RA)',
    brand: 'Novo Nordisk',
    category: 'Oral Diabetes Care',
    target: 'Type 2 (T2D)',
    price: 3350,
    mrp: 3850,
    unitLabel: 'Strip of 10 Tablets',
    tagline: 'Oral GLP-1 receptor agonist for Type 2 diabetes HbA1c & metabolic weight support.',
    description:
      'World’s first oral GLP-1 peptide therapy for adults with Type 2 diabetes, reducing HbA1c and supporting cardio-metabolic health when paired with diet & exercise. Schedule H prescription required.',
    highlights: ['Once-Daily Oral GLP-1', 'No Injections Needed', 'Sealed Original Blister'],
    prescriptionRequired: true,
    coldChain: false,
    badge: 'Oral GLP-1 Therapy',
    image: '/store/oral-diabetes.jpg',
    seoKeywords: ['Rybelsus 7mg price India', 'Oral semaglutide Type 2 diabetes'],
  },
  {
    id: 'jardiance-10mg',
    name: 'Jardiance 10mg Tablets (Empagliflozin)',
    brand: 'Boehringer Ingelheim',
    category: 'Oral Diabetes Care',
    target: 'Type 2 (T2D)',
    price: 510,
    mrp: 620,
    unitLabel: 'Strip of 10 Tablets',
    tagline: 'Proven SGLT2 inhibitor for Type 2 glycemic, renal & heart protection.',
    description:
      'Trusted once-daily SGLT2 inhibitor lowering blood glucose via kidneys with proven cardiovascular and kidney protection for Type 2 diabetes.',
    highlights: ['Cardio-Renal Protection', 'Once-Daily Morning Dose', '100% Genuine Batch'],
    prescriptionRequired: true,
    coldChain: false,
    image: '/store/oral-diabetes.jpg',
    seoKeywords: ['Jardiance 10mg price India', 'Empagliflozin Type 2 diabetes'],
  },
  {
    id: 'forxiga-10mg',
    name: 'Forxiga 10mg Tablets (Dapagliflozin)',
    brand: 'AstraZeneca',
    category: 'Oral Diabetes Care',
    target: 'Type 2 (T2D)',
    price: 780,
    mrp: 980,
    unitLabel: 'Strip of 14 Tablets',
    tagline: 'Original SGLT2 inhibitor for Type 2 diabetes & cardio-renal outcomes.',
    description:
      'AstraZeneca Dapagliflozin 10mg supporting HbA1c lowering alongside kidney and heart failure risk reduction in Type 2 diabetes.',
    highlights: ['Original AstraZeneca Pack', '14-Day Strip', 'Schedule H Verified'],
    prescriptionRequired: true,
    coldChain: false,
    image: '/store/oral-diabetes.jpg',
    seoKeywords: ['Forxiga 10mg price India', 'Dapagliflozin online'],
  },
  {
    id: 'glycomet-gp-2-forte',
    name: 'Glycomet-GP 2 Forte Tablets (Metformin + Glimepiride)',
    brand: 'USV Ltd',
    category: 'Oral Diabetes Care',
    target: 'Type 2 (T2D)',
    price: 220,
    mrp: 285,
    unitLabel: 'Strip of 15 Tablets',
    tagline: 'Daily sustained-release Metformin 1000mg + Glimepiride 2mg dual therapy.',
    description:
      'Widely prescribed Indian combination managing fasting & post-prandial sugar in Type 2 diabetes. Taken with first main meal.',
    highlights: ['Dual Sustained Action', '15-Tablet Strip', 'Schedule G Verified'],
    prescriptionRequired: true,
    coldChain: false,
    image: '/store/oral-diabetes.jpg',
    seoKeywords: ['Glycomet GP 2 Forte price', 'Metformin Glimepiride India'],
  },
  // Needles, Strips, Coolers & Hypo Care
  {
    id: 'bd-ultrafine-needles-100',
    name: 'BD Ultra-Fine PRO Pen Needles (4mm 32G · 100s)',
    brand: 'BD Medical',
    category: 'Needles & Test Strips',
    target: 'Both T1D & T2D',
    price: 1150,
    mrp: 1450,
    unitLabel: 'Box of 100 Sterile Needles',
    tagline: '5-bevel PentaPoint thin-wall 4mm pen needles compatible with all insulin pens.',
    description:
      'Sterile single-use 4mm 32G universal insulin pen needles with flat ergonomic hub engineered to reduce injection discomfort across Lantus, NovoRapid, Fiasp, Tresiba, and Humalog pens.',
    highlights: ['Fits All Standard Insulin Pens', '5-Bevel Comfort Tip', 'Full 100-Needle Box'],
    prescriptionRequired: false,
    coldChain: false,
    image: '/store/needles-strips.jpg',
    seoKeywords: ['BD Ultra Fine 4mm needles price India', 'insulin pen needles 100 box'],
  },
  {
    id: 'accu-chek-active-50-strips',
    name: 'Accu-Chek Active Blood Glucose Test Strips (50s)',
    brand: 'Roche Diabetes Care',
    category: 'Needles & Test Strips',
    target: 'Both T1D & T2D',
    price: 799,
    mrp: 1075,
    unitLabel: 'Vial of 50 Test Strips',
    tagline: 'ISO 15197 accurate glucometer strips for routine testing and CGM verification.',
    description:
      'Authentic Roche Accu-Chek Active 50-strip vial delivering fast, reliable blood glucose readings in seconds—essential alongside any CGM during hypo/hyper verification.',
    highlights: ['Sealed Fresh Expiry Batch', 'ISO 15197 Accuracy', 'Pan-India Shipping'],
    prescriptionRequired: false,
    coldChain: false,
    image: '/store/needles-strips.jpg',
    seoKeywords: ['Accu-Chek Active 50 strips price India', 'glucometer test strips'],
  },
  {
    id: 'godrej-insulicool-plus',
    name: 'Godrej InsuliCool+ Active Insulin Cooler (0.56L)',
    brand: 'Godrej',
    category: 'Insulin Coolers & Hypo Care',
    target: 'Both T1D & T2D',
    price: 5690,
    mrp: 7199,
    unitLabel: 'Active 2°C–8°C Portable Fridge',
    tagline: 'Medical-grade active 2°C–8°C cooling on AC mains & USB-C power bank.',
    description:
      'Precision thermoelectric mini insulin refrigerator holding multiple insulin vials and pens at strict 2°C–8°C even in 43°C Indian summers—with USB power-bank travel backup.',
    highlights: ['True 2°C–8°C Refrigeration', 'USB-C Power Bank Support', '1-Year Godrej Warranty'],
    prescriptionRequired: false,
    coldChain: false,
    badge: 'Summer Safe 43°C',
    image: '/store/cooler-glucagon.jpg',
    seoKeywords: ['Godrej InsuliCool Plus price India', 'portable insulin fridge India'],
  },
  {
    id: 'frio-cooling-wallet',
    name: 'FRIO Evaporative Insulin Cooling Wallet (Large)',
    brand: 'FRIO',
    category: 'Insulin Coolers & Hypo Care',
    target: 'Both T1D & T2D',
    price: 1650,
    mrp: 2100,
    unitLabel: 'Water-Activated Cooling Pouch',
    tagline: 'Ice-free water-activated pouch keeping in-use insulin safe for 45+ hours.',
    description:
      'World-famous reusable evaporative wallet activated using plain water—no freezer or electricity needed while commuting, traveling, or attending school/college with Type 1 diabetes.',
    highlights: ['45+ Hours Evaporative Cooling', 'Fits 4–5 Insulin Pens', 'No Ice or Electricity'],
    prescriptionRequired: false,
    coldChain: false,
    image: '/store/cooler-glucagon.jpg',
    seoKeywords: ['FRIO insulin cooling wallet India', 'insulin travel pouch no ice'],
  },
  {
    id: 'glucagon-emergency-kit',
    name: 'Glucagon Emergency Hypo Rescue Kit (1 mg)',
    brand: 'Novo Nordisk',
    category: 'Insulin Coolers & Hypo Care',
    target: 'Type 1 (T1D / TD1)',
    price: 1520,
    mrp: 1850,
    unitLabel: 'Emergency Injection Kit',
    tagline: 'Life-saving emergency rescue injection for severe hypoglycemia in Type 1 (TD1) diabetes.',
    description:
      'Critical emergency hypoglycemic rescue kit for patients with Type 1 diabetes experiencing severe low blood sugar where oral sugar cannot be swallowed safely.',
    highlights: ['Essential for T1D Households & Schools', 'Cold-Chain Insured', 'Schedule H Rx Required'],
    prescriptionRequired: true,
    coldChain: true,
    image: '/store/cooler-glucagon.jpg',
    seoKeywords: ['Glucagon emergency kit India', 'severe hypoglycemia T1D rescue'],
  },
];

export const ALL_STORE_PRODUCTS: StoreProduct[] = [
  ...CGM_PRODUCTS,
  ...INSULIN_AND_MEDICINE_PRODUCTS,
];

export const DIABETES_STORE_FAQS = [
  {
    q: 'What is the price of FreeStyle Libre 2 Plus, FreeStyle Libre, Sinocare iCan i6, and Linx CGM in India?',
    a: 'All prices on Insulin Inside include taxes and Pan-India delivery with zero hidden fees: FreeStyle Libre 2 Plus (15 Days) is ₹4,300, Sinocare iCan i6 (15 Days) is ₹3,650, Linx CGM (Vitatok compatible) is ₹3,200, and FreeStyle Libre (14 Days) is ₹3,000 per sensor.',
  },
  {
    q: 'How fast do you deliver CGMs and insulin to Hyderabad, Telangana, Andhra Pradesh & all of India?',
    a: 'Orders placed before dispatch cutoff ship the same working day (Monday to Saturday) and arrive within 4 to 5 working days anywhere in India, with priority express dispatch corridors across Hyderabad, Secunderabad, Telangana, Visakhapatnam (Vizag), Vijayawada, and Andhra Pradesh.',
  },
  {
    q: 'Do you support Type 1 Diabetes (T1D / TD1) and Type 2 Diabetes medicines together?',
    a: 'Yes. Insulin Inside is India’s dedicated diabetes store covering Type 1 (TD1) essentials — real-time CGMs, basal & rapid-acting insulins (Lantus, Tresiba, NovoRapid, Fiasp, Humalog), pen needles, FRIO/Godrej coolers, and Glucagon rescue kits — plus Type 2 treatments including Rybelsus, Jardiance, Forxiga, and Metformin.',
  },
  {
    q: 'Are shipping charges or GST extra at checkout?',
    a: 'No. All CGM sensor prices shown on our store include GST and Pan-India courier delivery. For Schedule H/H1 insulins and prescription diabetes medicines, cold-chain thermal packaging (2°C–8°C) and pharmacist verification are included.',
  },
];
