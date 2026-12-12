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
  faqs: ProductFaq[];
}

const SPECIFIC_OVERRIDES: Partial<Record<string, Partial<ClinicalProductProfile>>> = {
  'freestyle-libre-2-plus': {
    overview:
      'FreeStyle Libre 2 Plus Sensor is an Abbott 15-day factory-calibrated Continuous Glucose Monitoring (CGM) system approved for Type 1 (TD1) and Type 2 diabetes (ages 2+). It streams minute-by-minute interstitial glucose values directly via Bluetooth to your smartphone with customizable urgent low, high, and signal-loss alarms.',
    usesAndBenefits: [
      'Continuous real-time glucose tracking every 60 seconds without painful finger pricks.',
      'Full 15-day wear per sensor pack with optional live high and low glucose Bluetooth alerts.',
      'Tracks Time in Range (TIR 70–180 mg/dL), nocturnal hypoglycemia patterns, and post-meal glucose spikes.',
      'Water-resistant up to 1 metre for up to 30 minutes during showers, exercise, and daily swimming.',
    ],
    howItWorks:
      'A flexible micro-filament placed just 5 mm beneath the skin measures glucose levels in interstitial fluid continuously via glucose oxidase enzyme chemistry and transmits minute-by-minute readings wirelessly via Bluetooth Low Energy (BLE) and NFC.',
    directionsForUse: [
      'Clean the back of your upper arm with an alcohol swab and let the skin dry completely.',
      'Align the sterile FreeStyle Libre 2 Plus applicator over the prepared site and press down firmly until it clicks.',
      'Scan the sensor once using the FreeStyle LibreLink app (iOS/Android) to activate a 60-minute warm-up.',
      'Carry your smartphone within 6 metres (20 feet) to receive automatic minute-by-minute readings and alerts.',
    ],
    sideEffects: [
      'Mild transient redness, itching, or adhesive skin irritation around the sensor patch site.',
      'Slight momentary pinch upon filament application that resolves within seconds.',
    ],
  },
  'sinocare-ican-i6': {
    overview:
      'Sinocare iCan i6 CGM Sensor is a 15-day wireless Continuous Glucose Monitor designed for effortless daily diabetes tracking across Type 1 (T1D / TD1) and Type 2 diabetes. Its slim one-piece applicator applies cleanly in seconds with zero fingerstick calibration required.',
    usesAndBenefits: [
      '15 consecutive days of automatic Bluetooth interstitial glucose monitoring.',
      'Zero calibration fingersticks required throughout the full 15-day sensor life.',
      'IP28 waterproof build engineered for bathing, workouts, and Indian summer humidity.',
      'Real-time trend arrows help prevent sudden daytime and overnight hypoglycemia.',
    ],
    howItWorks:
      'The wearable micro-sensor samples interstitial glucose every 3 minutes and syncs real-time trend curves, TIR analytics, and custom threshold alerts to the iCan Health mobile app over Bluetooth 5.0.',
    directionsForUse: [
      'Select a flat area on the back of your upper arm or abdomen and wipe clean with an alcohol pad.',
      'Twist open the safety cap of the single-piece Sinocare iCan i6 applicator and press firmly against clean skin.',
      'Pair the sensor ID inside the iCan Health mobile app to begin the 2-hour initialization warm-up.',
    ],
  },
  'linx-cgm-sensor': {
    overview:
      'Linx CGM Sensor (Vitatok Compatible) is an ultra-thin, single-piece 15-day Continuous Glucose Monitor engineered for comfortable 24-hour wear. Designed for both Type 1 (TD1) insulin users and Type 2 patients tracking food & lifestyle spikes.',
    usesAndBenefits: [
      'Slim, low-profile wearable sensor disc weighing under 3 grams for discreet daily wear.',
      'Automatic real-time Bluetooth glucose readings without manual NFC scanning.',
      'Compatible with Linx and Vitatok mobile monitoring apps on Android and iOS.',
      'Cost-effective all-inclusive ₹3,200 sensor pricing for uninterrupted monthly CGM coverage.',
    ],
    directionsForUse: [
      'Wash hands, clean upper arm skin with alcohol wipe, and allow complete drying before application.',
      'Remove sterile seal on the integrated applicator, position flat on skin, and press trigger cleanly.',
      'Open the Linx / Vitatok mobile app, enable Bluetooth, and pair the sensor serial to start tracking.',
    ],
  },
  'freestyle-libre-14-day': {
    overview:
      'FreeStyle Libre 14-Day Sensor is Abbott’s widely trusted Flash Glucose Monitoring system for Type 1 (TD1), Type 2, and gestational diabetes across India. A quick 1-second scan over clothing reveals current glucose, 8-hour trend history, and directional arrow.',
    usesAndBenefits: [
      'Eliminates routine lancet finger pricking with painless 1-second NFC scanning through clothing.',
      'Stores up to 8 hours of continuous glucose history inside the waterproof sensor memory.',
      'Helps identify hidden post-meal hyperglycemia and Dawn Phenomenon morning highs.',
    ],
    directionsForUse: [
      'Clean the back of your upper arm with alcohol and peel the sterile sensor pack lid.',
      'Line up the dark mark on the grey applicator with the sensor pack, press firmly, then lift straight up.',
      'Press the loaded applicator firmly onto your upper arm and wait 60 minutes after first smartphone scan.',
    ],
  },
  'rybelsus-7mg': {
    overview:
      'Rybelsus 7mg Tablet contains oral Semaglutide, a GLP-1 receptor agonist prescribed in adults with Type 2 diabetes mellitus when diet, exercise, and first-line oral therapy do not achieve adequate HbA1c control.',
    usesAndBenefits: [
      'Improves fasting and post-meal blood glucose in Type 2 diabetes without daily injections.',
      'Stimulates glucose-dependent insulin secretion while reducing inappropriate glucagon release.',
      'Supports clinically meaningful metabolic and weight management alongside lifestyle therapy.',
    ],
    howItWorks:
      'Semaglutide mimics endogenous human GLP-1 hormone, binding to pancreatic beta-cell GLP-1 receptors to enhance insulin release only when blood sugar rises, slowing gastric emptying and promoting satiety.',
    directionsForUse: [
      'Take one Rybelsus 7mg tablet whole on a completely empty stomach immediately upon waking.',
      'Swallow with no more than half a glass (up to 120 ml) of plain water only — do not split, crush, or chew.',
      'Wait at least 30 full minutes before eating, drinking coffee/tea, or taking any other oral medicine.',
    ],
    sideEffects: [
      'Mild nausea, heartburn, bloating, or reduced appetite during the initial 2–4 weeks of therapy.',
      'Occasional abdominal discomfort or constipation; stay hydrated and eat smaller balanced meals.',
    ],
  },
  'godrej-insulicool-plus': {
    overview:
      'Godrej InsuliCool+ Active Insulin Cooler (0.56L) is a medical-grade thermoelectric refrigerator engineered to keep insulin vials, pens, and biologic cartridges at strict 2°C–8°C even during 43°C Indian summers, train travel, and power cuts.',
    usesAndBenefits: [
      'Maintains active 2°C–8°C refrigeration without messy melting ice packs.',
      'Dual power flexibility: runs on 230V AC wall socket at home and USB-C power bank during travel.',
      'Fits multiple insulin pens, cartridges, or emergency Glucagon kits securely inside the insulated chamber.',
    ],
    directionsForUse: [
      'Place sealed unopened insulin pens or vials cleanly inside the sanitized cooling chamber.',
      'Connect the supplied AC adapter at home or a 10,000+ mAh USB-C Power Bank during road/rail transit.',
      'Allow 15–20 minutes pre-cooling before loading temperature-sensitive biologics.',
    ],
  },
};

export function getClinicalProductProfile(product: StoreProduct): ClinicalProductProfile {
  const custom = SPECIFIC_OVERRIDES[product.id];

  let defaultProfile: ClinicalProductProfile;

  if (product.category === 'CGM Sensors') {
    defaultProfile = {
      overview: `${product.name} (${product.manufacturer}) is a ${product.wearDays || 14}-day Continuous Glucose Monitor engineered for people living with Type 1 (TD1) and Type 2 diabetes in India. ${product.description}`,
      usesAndBenefits: [
        'Tracks 24-hour interstitial glucose trends without routine painful fingersticks.',
        'Detects hidden nocturnal hypoglycemia and post-meal glucose excursions early.',
        'Calculates Time-in-Range (TIR) and estimated HbA1c insights inside your smartphone app.',
        'Water-resistant sensor adhesive supports showers, commuting, and exercise.',
      ],
      howItWorks:
        'Uses a hair-thin sterile electrochemical filament under the skin to measure interstitial glucose continuously every few minutes and beam actionable trend data via Bluetooth/NFC to your phone.',
      directionsForUse: [
        'Wash and disinfect the back of the upper arm with an alcohol wipe and wait until completely dry.',
        'Apply using the included one-click sterile applicator cleanly at a 90-degree angle.',
        'Pair with the official companion smartphone app to finish the warm-up period and start monitoring.',
      ],
      sideEffects: [
        'Occasional mild skin redness or adhesive itching around the sensor site.',
        'Always verify rapid glucose trend symptoms with a fingerstick glucometer if readings disagree with how you feel.',
      ],
      safetyAdvice: [
        {
          topic: 'Alcohol',
          status: 'Caution',
          note: 'Alcohol lowers blood sugar unpredictably and can mask hypoglycemia signs even when using a CGM.',
        },
        {
          topic: 'Pregnancy & Lactation',
          status: 'Safe',
          note: 'Widely recommended by obstetricians & endocrinologists for close glycemic monitoring in gestational and T1D pregnancy.',
        },
        {
          topic: 'Driving & Focus',
          status: 'Safe',
          note: 'Helpful for monitoring before driving; check glucose before long trips if on insulin.',
        },
        {
          topic: 'Kidney & Liver',
          status: 'Safe',
          note: 'Non-systemic wearable sensor; verify rapid shifts with a capillary glucometer in severe dialysis/dehydration.',
        },
        {
          topic: 'Storage',
          status: 'Room Temp (<30°C)',
          note: 'Store unopened sensor packs in a cool, dry place between 4°C and 25°C away from direct sunlight.',
        },
      ],
      storageInstructions: 'Keep sealed kit between 4°C and 25°C. Do not freeze the sensor applicator.',
      faqs: [
        {
          q: `What is the final delivered price of ${product.name} on Insulin Inside?`,
          a: `${product.name} costs ₹${product.price.toLocaleString('en-IN')} including GST and Pan-India courier delivery (4–5 working days).`,
        },
        {
          q: `Can Type 1 Diabetes (TD1) and Type 2 Diabetes patients use ${product.name}?`,
          a: `Yes, it helps both Type 1 insulin-dependent users (dose timing & hypo prevention) and Type 2 patients studying meal and exercise glucose spikes.`,
        },
        {
          q: 'Is the sensor waterproof in showers and monsoon rain?',
          a: 'Yes, the sensor patch is water-resistant for normal daily showering and swimming within manufacturer depth/duration limits.',
        },
      ],
    };
  } else if (product.category === 'Insulins') {
    defaultProfile = {
      overview: `${product.name} (${product.composition}) manufactured by ${product.manufacturer} is a prescription Schedule H biologic insulin used to manage elevated blood glucose in Type 1 (T1D / TD1) and Type 2 diabetes mellitus. Dispatched in 2°C–8°C cold-chain thermal packaging.`,
      usesAndBenefits: [
        product.tagline,
        'Supports healthy HbA1c targets and reduces long-term microvascular diabetes complications.',
        'Dispatched by Insulin Inside with insulated gel-pack cold-chain transit protection.',
      ],
      howItWorks: `${product.composition} replicates physiological human insulin by activating peripheral insulin receptors, driving glucose uptake into muscle and fat cells while suppressing excess liver glucose output.`,
      directionsForUse: [
        'Verify the label and clarity before every dose (rapid & glargine/degludec analogs are clear and colourless — never inject if cloudy or frozen).',
        'Attach a fresh sterile 4mm/32G pen needle, prime 2 units into air, and dial the dose prescribed by your physician.',
        'Inject subcutaneously into abdomen, thigh, or upper arm, rotating sites at every injection to avoid lipodystrophy.',
      ],
      sideEffects: [
        'Hypoglycemia (low blood sugar: sweating, tremor, hunger, dizziness) if meal is delayed or dose is high.',
        'Mild injection site redness, swelling, or lipohypertrophy if injection sites are not rotated.',
      ],
      safetyAdvice: [
        {
          topic: 'Alcohol',
          status: 'Caution',
          note: 'Alcohol blocks liver glucose release and significantly raises delayed hypoglycemia risk with insulin.',
        },
        {
          topic: 'Pregnancy & Lactation',
          status: 'Consult Doctor',
          note: 'Insulin requirements change by trimester; adjust doses strictly under your endocrinologist or OB-GYN.',
        },
        {
          topic: 'Driving & Focus',
          status: 'Caution',
          note: 'Check blood sugar before driving; keep fast glucose tabs handy in case of low blood sugar.',
        },
        {
          topic: 'Kidney & Liver',
          status: 'Consult Doctor',
          note: 'Impaired kidney or liver clearance can prolong insulin activity; regular dose monitoring is advised.',
        },
        {
          topic: 'Storage',
          status: '2°C–8°C Fridge',
          note: 'Store unopened pens in refrigerator (2°C–8°C, never freezer). In-use pens typically stay at room temp (<30°C) for up to 28 days.',
        },
      ],
      storageInstructions:
        'Unopened pens must be stored in a refrigerator at 2°C–8°C. Do not freeze or expose to direct heat/sunlight.',
      faqs: [
        {
          q: `How does Insulin Inside ship ${product.name} safely in Indian heat?`,
          a: `We pack all cold-chain insulins in thick EPS thermal boxes with calibrated 2°C–8°C medical gel packs and ship via priority corridors.`,
        },
        {
          q: 'Is a doctor prescription required for this insulin?',
          a: 'Yes. All injectable insulins fall under Schedule H prescription regulations in India and require an active physician prescription prior to dispatch.',
        },
        {
          q: 'Do you include delivery and taxes in ₹' + product.price.toLocaleString('en-IN') + '?',
          a: `Yes — ₹${product.price.toLocaleString('en-IN')} covers GST, cold-chain insulation, and standard Pan-India 4–5 working day courier.`,
        },
      ],
    };
  } else if (product.category === 'Oral Diabetes Care') {
    defaultProfile = {
      overview: `${product.name} contains ${product.composition} by ${product.manufacturer}. Prescribed for adult Type 2 Diabetes Mellitus (T2D) glycemic control and metabolic protection under medical supervision.`,
      usesAndBenefits: [
        product.tagline,
        'Supports fasting and post-meal glucose stability when paired with medical nutrition and activity.',
        'Genuine sealed pharma strip sourced from licensed stockists with fresh expiry dates.',
      ],
      howItWorks: `${product.composition} acts through targeted antidiabetic pathways—improving insulin sensitivity, urinary glucose clearance (SGLT2), or physiological incretin glucose-dependent insulin signaling (GLP-1).`,
      directionsForUse: [
        'Take strictly in the dose and timing prescribed by your physician.',
        'Swallow whole with water; do not break or chew prolonged-release/oral peptide tablets.',
        'Monitor HbA1c and fasting/post-meal glucose periodically alongside hydration.',
      ],
      sideEffects: [
        'Mild gastrointestinal discomfort, nausea, or increased urination depending on drug class.',
        'Hypoglycemia risk increases if co-prescribed with sulfonylureas or insulin.',
      ],
      safetyAdvice: [
        {
          topic: 'Alcohol',
          status: 'Caution',
          note: 'Excess alcohol raises hypoglycemia and lactic acidosis / dehydration risks.',
        },
        {
          topic: 'Pregnancy & Lactation',
          status: 'Consult Doctor',
          note: 'Most oral Type 2 tablets are switched to insulin during pregnancy; consult your specialist.',
        },
        {
          topic: 'Driving & Focus',
          status: 'Safe',
          note: 'Does not ordinarily affect alertness unless hypoglycemia occurs.',
        },
        {
          topic: 'Kidney & Liver',
          status: 'Consult Doctor',
          note: 'Periodic eGFR/kidney and liver function checks are recommended before dose changes.',
        },
        {
          topic: 'Storage',
          status: 'Room Temp (<30°C)',
          note: 'Keep tablets sealed inside original blister foil in a cool dry cabinet away from bathroom moisture.',
        },
      ],
      storageInstructions: 'Store below 30°C in original blister pack away from moisture and children.',
      faqs: [
        {
          q: `Is ${product.name} authentic and sealed?`,
          a: `Yes, 100% genuine ${product.manufacturer} sealed strip with batch & expiry printed clearly on delivery.`,
        },
        {
          q: 'Is prescription verification needed before shipping?',
          a: 'Yes, oral antidiabetic tablets are Schedule H/G medicines; you can share your doctor note or Rx on WhatsApp right after checkout.',
        },
      ],
    };
  } else {
    defaultProfile = {
      overview: `${product.name} (${product.composition}) from ${product.manufacturer} is an essential diabetes management supply trusted across Indian Type 1 (TD1) and Type 2 households for accurate testing, painless injections, or safe insulin temperature preservation.`,
      usesAndBenefits: [
        product.tagline,
        ...product.highlights,
      ],
      howItWorks: `${product.composition} ensures hygienic, reliable daily diabetes care—keeping needles sterile, strip enzyme photometry accurate, or insulin safeguarded between 2°C and 8°C.`,
      directionsForUse: [
        'Follow manufacturer step-by-step instructions printed inside the sealed box.',
        'For pen needles: always use a fresh sterile needle for every injection to avoid bent tips and dosing blockages.',
        'For cooling hardware / emergency kits: check temperature and expiry indicators before travel.',
      ],
      sideEffects: [
        'Non-systemic device / care accessory when used as directed. Report any emergency hypoglycemia to medical care immediately.',
      ],
      safetyAdvice: [
        {
          topic: 'Alcohol',
          status: 'Safe',
          note: 'Does not interact; cleanse injection sites gently and let alcohol dry before puncturing skin.',
        },
        {
          topic: 'Pregnancy & Lactation',
          status: 'Safe',
          note: 'Safe daily essential for expectant mothers managing gestational or pre-existing diabetes.',
        },
        {
          topic: 'Driving & Focus',
          status: 'Safe',
          note: 'Safe for travel, school, office, and long-haul commuting.',
        },
        {
          topic: 'Kidney & Liver',
          status: 'Safe',
          note: 'Hardware/diagnostic care accessory.',
        },
        {
          topic: 'Storage',
          status: product.coldChain ? '2°C–8°C Fridge' : 'Room Temp (<30°C)',
          note: product.coldChain
            ? 'Store under 2°C–8°C refrigeration prior to emergency use.'
            : 'Store cleanly away from extreme heat, moisture, and direct sunlight.',
        },
      ],
      storageInstructions: product.coldChain
        ? 'Store at 2°C–8°C refrigerated. Inspect solution clarity before reconstitution.'
        : 'Keep in clean, dry room temperature conditions.',
      faqs: [
        {
          q: `How quickly will ${product.name} reach me?`,
          a: 'Delivered anywhere in India within 4–5 working days (1–2 working days across Hyderabad, Telangana & Andhra Pradesh corridors).',
        },
        {
          q: 'Are GST and courier charges included?',
          a: `Yes, ₹${product.price.toLocaleString('en-IN')} is the final payable all-inclusive price.`,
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
