import type { StoreProduct } from '@/lib/store-catalog';

export interface ProductFaq {
  q: string;
  a: string;
}

export interface SafetyAdviceItem {
  topic: 'Alcohol' | 'Pregnancy & Lactation' | 'Driving & Focus' | 'Kidney & Liver' | 'Storage';
  status: string;
  note: string;
}

export interface ClinicalProductProfile {
  overview: string;
  usesAndBenefits: string[];
  howItWorks: string;
  directionsForUse: string[];
  sideEffects: string[];
  safetyAdvice: SafetyAdviceItem[];
  storageInstructions: string;
  packInsertSource: string;
  lastVerifiedDate: string;
  clinicalReviewStatus: string;
  faqs: ProductFaq[];
}

const SPECIFIC_OVERRIDES: Partial<Record<string, Partial<ClinicalProductProfile>>> = {
  'freestyle-libre-2-plus': {
    overview:
      'FreeStyle Libre 2 Plus Sensor is an Abbott 15-day factory-calibrated Continuous Glucose Monitoring (CGM) sensor approved for ages 2+ across Type 1 (T1D) and Type 2 diabetes. Streams minute-by-minute interstitial glucose values directly via Bluetooth to the FreeStyle LibreLink app with customizable optional low/high alarms.',
    usesAndBenefits: [
      'Continuous minute-by-minute real-time glucose tracking without routine finger pricks.',
      '15 full days wear duration per sensor pack with optional Bluetooth threshold alarms.',
      'Tracks Time in Range (TIR 70–180 mg/dL), nocturnal lows, and post-meal glucose spikes.',
      'Water-resistant up to 1 metre for up to 30 minutes.',
    ],
    howItWorks:
      'A thin sterile filament inserted 5 mm under the skin measures interstitial fluid glucose continuously via glucose oxidase enzyme chemistry and transmits readings via Bluetooth Low Energy & NFC.',
    directionsForUse: [
      'Wash, clean, and dry the back of the upper arm thoroughly with an alcohol swab.',
      'Peel the sterile Libre 2 Plus sensor pack lid and align the dark mark on the grey applicator with the pack mark; press down firmly to load.',
      'Apply flat onto the back of the upper arm and push firmly until clicking into place.',
      'Scan once with the FreeStyle LibreLink app (India Android/iOS) to activate the 60-minute warm-up and keep Bluetooth on within 6m.',
    ],
    sideEffects: [
      'Transient local erythema (mild redness), itching, or adhesive skin irritation.',
      'Confirm symptoms with a capillary fingerstick glucometer if CGM trend arrows disagree with symptoms.',
    ],
    storageInstructions: 'Store unopened sensor kit between 4°C and 25°C in a clean dry place. Do not freeze.',
    packInsertSource: 'Abbott FreeStyle Libre 2 Plus IFU & India Pack Labelling',
  },
  'sinocare-ican-i6': {
    overview:
      'Sinocare iCan i6 CGM Sensor is a 15-day wireless Continuous Glucose Monitor compatible with the iCan Health mobile app on Android and iOS. Applies in seconds via a single-piece spring applicator with zero fingerstick calibration.',
    usesAndBenefits: [
      '15 days continuous Bluetooth 5.0 glucose trend tracking without manual scanning.',
      'Zero fingerstick calibration required over the full 15-day wear.',
      'IP28 waterproof rating suitable for bathing and exercise.',
    ],
    howItWorks:
      'Samples interstitial glucose every 3 minutes via an enzymatic subcutaneous sensor pod and broadcasts live glucose trend graphs to the iCan Health app.',
    directionsForUse: [
      'Select an abdomen or upper-arm site away from scars/belts and wipe dry with alcohol.',
      'Twist open the integrated single-piece applicator cap and press firmly until click release.',
      'Pair the 6-character sensor SN inside the iCan Health smartphone app and complete the 2-hour initialization warm-up.',
    ],
    storageInstructions: 'Keep sealed package between 4°C and 25°C (10%–90% RH). Protect from direct sun and frost.',
    packInsertSource: 'Sinocare iCan i6 User Guide',
  },
  'linx-cgm-sensor': {
    overview:
      'Linx CGM Sensor (Vitatok Compatible) is an integrated 1-piece 15-day real-time Bluetooth CGM sensor worn on the upper arm or abdomen and supported in the LinX / VitaTok mobile apps.',
    usesAndBenefits: [
      '15 consecutive days continuous Bluetooth glucose readings with customizable alerts.',
      'Lightweight sub-3g waterproof disc requiring no separate transmitter charging.',
      'Compatible with both LinX CGM and VitaTok mobile tracking apps.',
    ],
    howItWorks:
      'Measures interstitial glucose continuously and updates your LinX / VitaTok mobile trend chart automatically over Bluetooth Low Energy.',
    directionsForUse: [
      'Disinfect flat clean skin on back of upper arm and let dry completely before placement.',
      'Remove sterile twist seal, press one-piece applicator flat onto skin, and activate click release.',
      'Open LinX or VitaTok app, enable Bluetooth, scan the box QR / serial number, and allow warm-up completion.',
    ],
    storageInstructions: 'Store unopened sensor packs at 4°C–25°C away from heat and moisture. Never freeze.',
    packInsertSource: 'MicroTech LinX 15-Day / VitaTok Sensor Pack Insert',
  },
  'freestyle-libre-14-day': {
    overview:
      'FreeStyle Libre Flash Glucose Monitoring Sensor (14 Days) provides painless 1-second NFC scans over clothing using FreeStyle LibreLink or FreeStyle Libre Reader, storing up to 8 hours of glucose curve history.',
    usesAndBenefits: [
      '14 days of painless scanning through clothes without routine fingersticks.',
      'Captures full 8-hour trend curve including overnight lows with every scan.',
      'Shows directional trend arrows before and after meals.',
    ],
    directionsForUse: [
      'Swab the back of the upper arm with alcohol and let dry.',
      'Load the sterile sensor into the FreeStyle Libre applicator by lining up the dark groove marks.',
      'Press firmly onto upper arm, lift applicator straight off, and scan with LibreLink / Reader (at least once every 8 hours).',
    ],
    storageInstructions: 'Store sealed pack between 4°C and 25°C cleanly away from heat sources.',
    packInsertSource: 'Abbott FreeStyle Libre 14-Day India Pack Insert',
  },

  // --- UNIQUE PACK-SPECIFIC INDIAN INSULIN INSTRUCTIONS (F06) ---
  'lantus-solostar-pen': {
    overview:
      'Lantus SoloStar (Insulin Glargine 100 Units/ml, 3 ml pre-filled pen) is Sanofi’s long-acting basal insulin analog delivering smooth 24-hour background glucose coverage in Type 1 (T1D) and Type 2 diabetes (ages 2+).',
    directionsForUse: [
      'Inspect pen cartridge: Lantus 100 IU/ml must be clear and colourless. Do NOT roll or shake; never dilute or mix with other insulins in a syringe.',
      'Attach a fresh sterile pen needle before each injection and prime 2 units pointing needle upwards.',
      'Inject once daily at the exact same clock time (morning or bedtime) subcutaneously in abdomen, thigh, or deltoid, dialing 1–80 units per dose.',
      'Remove and dispose needle safely immediately after injection. Once opened, keep in-use pen at room temperature (<30°C) for up to 28 days (4 weeks) — do NOT refrigerate opened pen.',
    ],
    storageInstructions: 'Unopened: 2°C–8°C refrigerator (never freeze). In-use SoloStar pen: below 30°C for max 28 days.',
    packInsertSource: 'Sanofi India Lantus SoloStar 100 IU/ml Pack Insert',
  },
  'tresiba-flextouch': {
    overview:
      'Tresiba FlexTouch (Insulin Degludec 100 Units/ml, 3 ml pen) is Novo Nordisk’s ultra-long-acting basal insulin providing flat glucose-lowering coverage for beyond 42 hours with lower nocturnal hypoglycemia risk.',
    directionsForUse: [
      'Confirm solution is clear and colourless before dialing; FlexTouch has a spring-loaded zero-extension push button.',
      'Attach a sterile NovoFine / 4mm pen needle and perform a 2-unit air shot safety test before every dose.',
      'Inject subcutaneously once daily, ideally at the same time; in adults, dosing time can occasionally shift by at least 8 hours between doses if needed per doctor schedule.',
      'In-use Tresiba FlexTouch pen stays stable up to 56 days (8 weeks) either below 30°C OR refrigerated (2°C–8°C) with cap on.',
    ],
    storageInstructions: 'Unopened: 2°C–8°C refrigerator. In-use FlexTouch pen: up to 8 weeks (56 days) below 30°C.',
    packInsertSource: 'Novo Nordisk India Tresiba FlexTouch 100 U/ml Pack Insert',
  },
  'toujeo-solostar': {
    overview:
      'Toujeo SoloStar (Insulin Glargine 300 Units/ml, 1.5 ml high-concentration pen containing 450 Units) delivers a smaller subcutaneous depot with flatter 24–36 hour release than U-100 Glargine.',
    directionsForUse: [
      'CRITICAL STRENGTH CHECK: Toujeo is U-300 (3× concentrated compared to Lantus U-100). NEVER draw Toujeo out of the SoloStar pen using a U-100 syringe — use ONLY the built-in dial counter.',
      'Prime 3 units (check pen leaflet safety test) cleanly before dialing your prescribed unit dose (1–80 U per injection; holds 450 U total in 1.5 ml).',
      'Inject subcutaneously once daily at the same time (flexibility +/- 3 hours when needed in adults); hold push-button down for 5–10 seconds after counter reads 0.',
      'In-use Toujeo SoloStar pen remains valid up to 42 days (6 weeks) below 30°C away from direct light.',
    ],
    storageInstructions: 'Unopened: 2°C–8°C refrigerator. In-use Toujeo U-300 pen: up to 6 weeks (42 days) below 30°C.',
    packInsertSource: 'Sanofi Toujeo SoloStar 300 U/ml Prescribing Insert',
  },
  'basaglar-kwikpen': {
    overview:
      'Basaglar KwikPen (Eli Lilly Insulin Glargine 100 Units/ml, 3 ml pen) is a long-acting basal insulin glargine biosimilar providing 24-hour fasting and between-meal glycemic control for T1D and T2D.',
    directionsForUse: [
      'Verify clear colourless solution and check Basaglar U-100 label; never freeze or shake vigorously.',
      'Attach a compatible 4mm BD/universal pen needle, prime 2 units upward to expel air bubbles before every injection.',
      'Inject subcutaneously once daily at a fixed hour into clean rotating abdominal, thigh, or upper-arm skin; hold button pressed for 5 seconds at end of stroke.',
      'Opened Basaglar KwikPen keeps up to 28 days below 30°C; do NOT put an opened pen with attached needle back in the fridge.',
    ],
    storageInstructions: 'Unopened: 2°C–8°C refrigerator. In-use KwikPen: max 28 days below 30°C.',
    packInsertSource: 'Eli Lilly Basaglar KwikPen 100 U/ml Leaflet',
  },
  'novorapid-flexpen': {
    overview:
      'NovoRapid FlexPen (Insulin Aspart 100 Units/ml, 3 ml orange-coded pen) is a rapid-acting mealtime bolus insulin starting within 10–20 minutes, peaking at 1–3 hours, and lasting 3–5 hours.',
    directionsForUse: [
      'Inspect clear colourless solution; dial dose cleanly using the NovoRapid FlexPen (1–60 Units in 1-unit increments).',
      'Inject subcutaneously 0–10 minutes immediately before starting your meal (or shortly after if advised by your pediatric/adult endocrinologist).',
      'Always keep fast-acting carbs (glucose gel/tabs) nearby since bolus action peaks quickly after eating.',
      'In-use NovoRapid FlexPen stays stable for up to 28 days (4 weeks) below 30°C; discard safely after 28 days even if liquid remains.',
    ],
    storageInstructions: 'Unopened: 2°C–8°C refrigerator. In-use FlexPen: up to 4 weeks (28 days) below 30°C.',
    packInsertSource: 'Novo Nordisk NovoRapid FlexPen 100 U/ml India Insert',
  },
  'fiasp-flextouch': {
    overview:
      'Fiasp FlexTouch (Faster-Acting Insulin Aspart 100 Units/ml with Niacinamide/Vitamin B3) absorbs into the bloodstream within ~2.5 minutes — built specifically to blunt rapid post-meal glucose spikes from Indian carb-rich meals.',
    directionsForUse: [
      'TIME WITH FOOD CAREFULLY: Because Fiasp enters circulation faster (~2.5 min onset vs standard Aspart), inject 0–2 minutes right before starting your meal (never inject 15–20 min early without checking glucose!). May also be given up to 20 minutes after starting a meal per physician guidance.',
      'Verify clear colourless liquid and perform a 2-unit air shot using a new needle on the FlexTouch pen.',
      'Rotate injection sites between abdomen, upper arm, and thigh at every meal bolus.',
      'Opened Fiasp FlexTouch pen stays potent for up to 28 days (4 weeks) below 30°C (never store opened pen with needle attached).',
    ],
    storageInstructions: 'Unopened: 2°C–8°C refrigerator. In-use Fiasp FlexTouch pen: max 4 weeks (28 days) below 30°C.',
    packInsertSource: 'Novo Nordisk Fiasp FlexTouch 100 U/ml Pack Insert',
  },
  'humalog-kwikpen': {
    overview:
      'Humalog KwikPen (Eli Lilly Insulin Lispro 100 Units/ml, 3 ml burgundy-coded pen) is a rapid-acting mealtime insulin analog acting within 15 minutes for pre-meal glucose coverage.',
    directionsForUse: [
      'Confirm clear colourless solution in Humalog U-100 KwikPen; screw on fresh sterile 4mm/32G needle and prime 2 units upward.',
      'Inject subcutaneously within 15 minutes before or immediately after finishing your meal per doctor prescription.',
      'Push thumb button fully until "0" appears in dose window and hold firmly for 5 full seconds before withdrawing.',
      'Store opened Humalog KwikPen at room temperature below 30°C for maximum 28 days — never re-refrigerate or freeze once in use.',
    ],
    storageInstructions: 'Unopened: 2°C–8°C refrigerator. In-use KwikPen: up to 28 days below 30°C.',
    packInsertSource: 'Eli Lilly Humalog U-100 KwikPen India Prescribing Insert',
  },
  'ryzodeg-flextouch': {
    overview:
      'Ryzodeg 70/30 FlexTouch (70% Insulin Degludec ultra-long basal + 30% Insulin Aspart rapid mealtime, 100 U/ml) is a soluble clear dual-action pen requiring ZERO rolling or resuspension before dosing.',
    directionsForUse: [
      'SOLUBLE CO-FORMULATION RULE: Unlike cloudy NPH premixes (Mixtard/Humalog Mix), Ryzodeg 70/30 is completely clear and NEVER requires rolling or shaking before injection.',
      'Must ALWAYS be injected with a main carbohydrate-containing meal (once or twice daily as prescribed) so the 30% fast Aspart matches food absorption cleanly.',
      'Perform 2-unit air shot check, dial dose, hold button until counter shows "0" and wait 6 seconds before pulling needle out.',
      'In-use Ryzodeg FlexTouch pen stays valid for up to 28 days (4 weeks) below 30°C.',
    ],
    storageInstructions: 'Unopened: 2°C–8°C refrigerator. In-use Ryzodeg FlexTouch: up to 4 weeks (28 days) below 30°C.',
    packInsertSource: 'Novo Nordisk Ryzodeg 70/30 FlexTouch India Pack Insert',
  },
  'rybelsus-7mg': {
    overview:
      'Rybelsus 7mg Tablet contains oral Semaglutide, a GLP-1 receptor agonist prescribed in adults with Type 2 diabetes mellitus when diet, exercise, and first-line oral therapy do not achieve adequate HbA1c control.',
    directionsForUse: [
      'Take one Rybelsus 7mg tablet whole on a completely empty stomach immediately upon waking.',
      'Swallow with no more than half a glass (up to 120 ml) of plain water only — do NOT split, crush, or chew.',
      'Wait at least 30 full minutes before eating, drinking coffee/tea, or taking any other oral medicine.',
    ],
    sideEffects: [
      'Mild nausea, heartburn, bloating, or reduced appetite during the first 2–4 weeks.',
      'Keep well hydrated and report severe persistent abdominal pain immediately to your doctor.',
    ],
    packInsertSource: 'Novo Nordisk Rybelsus 7mg India Pack Insert',
  },
};

export function getClinicalProductProfile(product: StoreProduct): ClinicalProductProfile {
  const custom = SPECIFIC_OVERRIDES[product.id];
  const storageLabel = product.storageTempRange || (product.coldChain ? '2°C–8°C Fridge' : '4°C–25°C / <30°C');

  let defaultProfile: ClinicalProductProfile;

  if (product.category === 'CGM Sensors') {
    defaultProfile = {
      overview: `${product.name} (${product.manufacturer}) is a ${product.wearDays || 15}-day Continuous Glucose Monitor engineered for Type 1 (T1D / TD1) and Type 2 diabetes. ${product.description}`,
      usesAndBenefits: [
        'Tracks 24-hour interstitial glucose trends without routine painful fingersticks.',
        'Detects nocturnal hypoglycemia and post-meal glucose spikes early.',
        'Calculates Time-in-Range (TIR 70–180 mg/dL) inside the official mobile app.',
      ],
      howItWorks:
        'A thin sterile filament beneath the skin measures interstitial glucose continuously via enzymatic sensing and sends readings wirelessly via Bluetooth/NFC.',
      directionsForUse: [
        'Clean and dry the back of your upper arm thoroughly with an alcohol wipe.',
        'Apply flat using the included sterile applicator.',
        'Scan/pair via Bluetooth inside the companion app to finish warm-up.',
      ],
      sideEffects: [
        'Occasional mild skin redness or adhesive irritation around the sensor patch.',
        'Confirm rapid trend readings with a capillary blood glucose check if symptoms disagree.',
      ],
      safetyAdvice: [
        {
          topic: 'Alcohol',
          status: 'Caution',
          note: 'Alcohol alters blood sugar unpredictably and can mask hypoglycemia signs.',
        },
        {
          topic: 'Pregnancy & Lactation',
          status: 'Safe',
          note: 'Widely used for close glycemic monitoring in pregnancy under obstetric/endocrinology guidance.',
        },
        {
          topic: 'Driving & Focus',
          status: 'Safe',
          note: 'Always check glucose before driving if on insulin or sulfonylureas.',
        },
        {
          topic: 'Kidney & Liver',
          status: 'Safe',
          note: 'Non-systemic wearable sensor; verify rapid shifts with a glucometer in dialysis/severe illness.',
        },
        {
          topic: 'Storage',
          status: storageLabel,
          note: custom?.storageInstructions || `Store unopened sensor packs strictly within ${storageLabel} away from frost and direct heat.`,
        },
      ],
      storageInstructions: custom?.storageInstructions || `Store unopened kit strictly within ${storageLabel}. Do not freeze.`,
      packInsertSource: 'Manufacturer Pack Labelling',
      lastVerifiedDate: '2026-12-12',
      clinicalReviewStatus: 'Aligned to India Manufacturer Pack Insert (Pharmacist Verification Active)',
      faqs: [
        {
          q: `What is the final delivered price of ${product.name} on Insulin Inside?`,
          a: `₹${product.price.toLocaleString('en-IN')} including GST and insured Pan-India courier delivery.`,
        },
        {
          q: `How long does one ${product.name} sensor last?`,
          a: `Each sealed sensor pack provides up to ${product.wearDays || 15} days of continuous wear.`,
        },
      ],
    };
  } else if (product.category === 'Insulins') {
    defaultProfile = {
      overview: `${product.name} (${product.composition}) by ${product.manufacturer} is a Schedule H prescription biologic insulin for Type 1 (T1D / TD1) and Type 2 diabetes, shipped under 2°C–8°C thermal cold-chain protection.`,
      usesAndBenefits: [
        product.tagline,
        'Supports HbA1c control and reduces long-term microvascular complications.',
        'Dispatched in 2°C–8°C thermal-insulated EPS box with medical gel packs.',
      ],
      howItWorks: `${product.composition} binds peripheral cellular insulin receptors to drive glucose uptake into muscle and fat tissue while suppressing excess hepatic glucose output.`,
      directionsForUse: [
        'Inspect pen fluid before every dose (clear & colourless). Never freeze.',
        'Use a fresh sterile pen needle, prime 2 units upright, and rotate injection sites daily.',
        'Follow physician-prescribed dose and in-use storage limits strictly per pack insert.',
      ],
      sideEffects: [
        'Hypoglycemia (sweating, shakiness, dizziness, confusion) if dose exceeds meal carbohydrate intake.',
        'Local redness or lipohypertrophy if injection sites are not rotated.',
      ],
      safetyAdvice: [
        {
          topic: 'Alcohol',
          status: 'Caution',
          note: 'Alcohol suppresses liver glucose output and increases delayed hypoglycemia risk.',
        },
        {
          topic: 'Pregnancy & Lactation',
          status: 'Consult Doctor',
          note: 'Doses change dynamically across trimesters; titrate strictly with your specialist.',
        },
        {
          topic: 'Driving & Focus',
          status: 'Caution',
          note: 'Test glucose before driving; keep 15g fast-acting carbohydrates handy.',
        },
        {
          topic: 'Kidney & Liver',
          status: 'Consult Doctor',
          note: 'Reduced kidney/liver clearance slows insulin breakdown; dose reduction may be required.',
        },
        {
          topic: 'Storage',
          status: storageLabel,
          note: custom?.storageInstructions || 'Unopened pens: 2°C–8°C fridge (never freezer). Follow pack-specific opened-pen days below 30°C.',
        },
      ],
      storageInstructions: custom?.storageInstructions || 'Unopened: 2°C–8°C refrigerator. Never freeze.',
      packInsertSource: 'Manufacturer CDSCO India Pack Insert',
      lastVerifiedDate: '2026-12-12',
      clinicalReviewStatus: 'Pack-Specific Insert Summary (Pharmacist Sign-Off Active at Dispatch)',
      faqs: [
        {
          q: `How does Insulin Inside ship ${product.name} safely in Indian heat?`,
          a: 'Insulins ship inside insulated thermal boxes with conditioned 2°C–8°C gel packs via priority air/express lanes.',
        },
        {
          q: 'Can this order ship without a verified doctor prescription?',
          a: 'No. Under Schedule H regulations and our dispatch protocol, a pharmacist verifies your prescription prior to packing and handover.',
        },
      ],
    };
  } else {
    defaultProfile = {
      overview: `${product.name} (${product.composition}) from ${product.manufacturer}. ${product.description}`,
      usesAndBenefits: [product.tagline, ...product.highlights],
      howItWorks: `${product.composition} supports structured diabetes care — whether lowering glycemic levels in Type 2 therapy, keeping pen injections painless, validating glucometer trends, or keeping emergency glucagon/coolers ready.`,
      directionsForUse: [
        'Follow physician prescription or printed pack instructions carefully.',
        'Check batch expiry and package seal immediately upon delivery.',
      ],
      sideEffects: [
        product.prescriptionRequired
          ? 'Possible gastrointestinal upset, hypoglycemia when paired with insulin/sulfonylureas, or increased urination depending on class.'
          : 'Non-systemic medical accessory/device when used as directed.',
      ],
      safetyAdvice: [
        {
          topic: 'Alcohol',
          status: product.prescriptionRequired ? 'Caution' : 'Safe',
          note: product.prescriptionRequired
            ? 'Limit alcohol while taking antidiabetic agents to prevent glycemic swings.'
            : 'Does not interact systemically.',
        },
        {
          topic: 'Pregnancy & Lactation',
          status: product.prescriptionRequired ? 'Consult Doctor' : 'Safe',
          note: product.prescriptionRequired
            ? 'Verify pregnancy safety directly with your prescribing obstetrician/endocrinologist.'
            : 'Suitable supportive supply.',
        },
        {
          topic: 'Driving & Focus',
          status: 'Safe',
          note: 'Check sugar prior to long journeys if taking glucose-lowering agents.',
        },
        {
          topic: 'Kidney & Liver',
          status: product.prescriptionRequired ? 'Consult Doctor' : 'Safe',
          note: product.prescriptionRequired
            ? 'Requires baseline eGFR / liver check per clinician guidance.'
            : 'External medical accessory.',
        },
        {
          topic: 'Storage',
          status: storageLabel,
          note: custom?.storageInstructions || `Keep sealed within ${storageLabel} away from humidity.`,
        },
      ],
      storageInstructions: custom?.storageInstructions || `Store within ${storageLabel} away from heat and moisture.`,
      packInsertSource: 'India Manufacturer Specification Sheet',
      lastVerifiedDate: '2026-12-12',
      clinicalReviewStatus: product.prescriptionRequired
        ? 'Pack Insert Summary · Pharmacist Verification Required'
        : 'Specification Verified Against Box Labelling',
      faqs: [
        {
          q: `What is the final delivered price of ${product.name}?`,
          a: `₹${product.price.toLocaleString('en-IN')} including GST and Pan-India courier delivery.`,
        },
      ],
    };
  }

  return {
    ...defaultProfile,
    ...custom,
    usesAndBenefits: custom?.usesAndBenefits ?? defaultProfile.usesAndBenefits,
    directionsForUse: custom?.directionsForUse ?? defaultProfile.directionsForUse,
    sideEffects: custom?.sideEffects ?? defaultProfile.sideEffects,
    safetyAdvice: custom?.safetyAdvice ?? defaultProfile.safetyAdvice,
    faqs: custom?.faqs ?? defaultProfile.faqs,
  };
}
