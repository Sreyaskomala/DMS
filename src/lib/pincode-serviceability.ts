export interface DeliveryQuote {
  serviceable: boolean;
  pincode: string;
  regionLabel: string;
  expectedStateHints: string[];
  tier: 'express' | 'standard' | 'unsupported';
  etaLabel: string;
  dispatchWindow: string;
  coldChainSupported: boolean;
  thermalNote: string;
  error?: string;
}

const PIN_PREFIX_REGIONS: { prefixes: string[]; region: string; hints: string[]; express?: boolean }[] = [
  { prefixes: ['50'], region: 'Telangana', hints: ['hyderabad', 'secunderabad', 'telangana', 'warangal', 'karimnagar', 'nizamabad', 'khammam', 'godavarikhani'], express: true },
  { prefixes: ['51', '52', '53'], region: 'Andhra Pradesh', hints: ['andhra', 'visakhapatnam', 'vizag', 'vijayawada', 'guntur', 'tirupati', 'kakinada', 'rajahmundry', 'nellore'], express: true },
  { prefixes: ['11'], region: 'Delhi NCR', hints: ['delhi', 'new delhi', 'ncr'] },
  { prefixes: ['12', '13'], region: 'Haryana', hints: ['haryana', 'gurgaon', 'gurugram', 'faridabad', 'ambala', 'panipat'] },
  { prefixes: ['14', '15', '16'], region: 'Punjab / Chandigarh', hints: ['punjab', 'chandigarh', 'ludhiana', 'amritsar', 'jalandhar'] },
  { prefixes: ['17'], region: 'Himachal Pradesh', hints: ['himachal', 'shimla', 'manali', 'solan'] },
  { prefixes: ['18', '19'], region: 'Jammu & Kashmir / Ladakh', hints: ['jammu', 'kashmir', 'srinagar', 'ladakh', 'leh'] },
  { prefixes: ['20', '21', '22', '23', '24', '25', '26', '27', '28'], region: 'Uttar Pradesh / Uttarakhand', hints: ['uttar pradesh', 'up', 'noida', 'ghaziabad', 'lucknow', 'kanpur', 'varanasi', 'agra', 'dehradun'] },
  { prefixes: ['30', '31', '32', '33', '34'], region: 'Rajasthan', hints: ['rajasthan', 'jaipur', 'udaipur', 'jodhpur', 'kota'] },
  { prefixes: ['36', '37', '38', '39'], region: 'Gujarat', hints: ['gujarat', 'ahmedabad', 'surat', 'vadodara', 'rajkot'] },
  { prefixes: ['40', '41', '42', '43', '44'], region: 'Maharashtra / Goa', hints: ['maharashtra', 'mumbai', 'pune', 'nagpur', 'thane', 'nashik', 'goa'] },
  { prefixes: ['45', '46', '47', '48'], region: 'Madhya Pradesh', hints: ['madhya pradesh', 'mp', 'indore', 'bhopal', 'gwalior', 'jabalpur'] },
  { prefixes: ['49'], region: 'Chhattisgarh', hints: ['chhattisgarh', 'raipur', 'bhilai'] },
  { prefixes: ['56', '57', '58', '59'], region: 'Karnataka', hints: ['karnataka', 'bengaluru', 'bangalore', 'mysuru', 'mangalore', 'hubli'] },
  { prefixes: ['60', '61', '62', '63', '64'], region: 'Tamil Nadu / Puducherry', hints: ['tamil nadu', 'chennai', 'coimbatore', 'madurai', 'trichy', 'salem', 'puducherry'] },
  { prefixes: ['67', '68', '69'], region: 'Kerala', hints: ['kerala', 'kochi', 'ernakulam', 'thiruvananthapuram', 'kozhikode'] },
  { prefixes: ['70', '71', '72', '73', '74'], region: 'West Bengal / Sikkim / A&N', hints: ['west bengal', 'kolkata', 'howrah', 'siliguri', 'durgapur', 'sikkim'] },
  { prefixes: ['75', '76', '77'], region: 'Odisha', hints: ['odisha', 'bhubaneswar', 'cuttack', 'puri', 'rourkela'] },
  { prefixes: ['78', '79'], region: 'North-East India / Assam', hints: ['assam', 'guwahati', 'meghalaya', 'manipur', 'tripura', 'nagaland', 'mizoram', 'arunachal'] },
  { prefixes: ['80', '81', '82', '83', '84', '85'], region: 'Bihar / Jharkhand', hints: ['bihar', 'patna', 'jharkhand', 'ranchi', 'jamshedpur'] },
];

const REJECTED_TEST_PINS = new Set(['000000', '111111', '222222', '333333', '444444', '555555', '666666', '777777', '888888', '999999', '123456', '654321']);

export function getCurrentDispatchWindow(now = new Date()): string {
  // Compute IST (UTC+5:30) cleanly regardless of server timezone
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
  const ist = new Date(utcMs + 5.5 * 3600_000);
  const day = ist.getDay(); // 0=Sun, 6=Sat
  const hour = ist.getHours();

  if (day === 0) {
    return 'Sunday order · Expected dispatch Monday after verification';
  }
  if (day === 6 && hour >= 15) {
    return 'After Sat 3:00 PM IST cutoff · Expected dispatch Monday after verification';
  }
  if (hour < 15) {
    return 'Same or next working day after verification (before 3:00 PM IST)';
  }
  return 'Next working day dispatch (after 3:00 PM IST cutoff)';
}

export function evaluatePincodeDelivery(
  rawPin: string,
  hasColdChain = false,
  now = new Date()
): DeliveryQuote {
  const pin = rawPin.replace(/\s+/g, '');
  const dispatchWindow = getCurrentDispatchWindow(now);

  // Indian civilian delivery PIN codes start strictly with 1-8 and never match dummy patterns
  if (!/^[1-8]\d{5}$/.test(pin) || REJECTED_TEST_PINS.has(pin)) {
    return {
      serviceable: false,
      pincode: pin,
      regionLabel: 'Invalid PIN Code',
      expectedStateHints: [],
      tier: 'unsupported',
      etaLabel: 'Not serviceable',
      dispatchWindow,
      coldChainSupported: false,
      thermalNote: 'Enter a valid 6-digit Indian PIN code (first digit 1–8).',
      error: `PIN "${pin || 'empty'}" is not a valid Indian delivery PIN code.`,
    };
  }

  const p2 = pin.slice(0, 2);
  const regionMatch = PIN_PREFIX_REGIONS.find((r) => r.prefixes.includes(p2));
  const regionLabel = regionMatch?.region ?? 'India Courier Network';

  // Extreme remote island/high-altitude lanes not validated for 48–72h 2°C-8°C passive cold-chain
  const coldChainRestricted =
    pin.startsWith('744') || // Andaman & Nicobar Islands
    pin.startsWith('68255') || // Lakshadweep
    pin.startsWith('194'); // Ladakh

  if (hasColdChain && coldChainRestricted) {
    return {
      serviceable: false,
      pincode: pin,
      regionLabel,
      expectedStateHints: regionMatch?.hints ?? [],
      tier: 'unsupported',
      etaLabel: 'Cold-chain unavailable online',
      dispatchWindow,
      coldChainSupported: false,
      thermalNote:
        '2°C–8°C insulin courier transit cannot be guaranteed to this remote PIN online. Message support@insulininside.org for air-cargo check.',
      error: `Cold-chain insulin shipping is restricted for ${pin} (${regionLabel}).`,
    };
  }

  const isExpress = Boolean(regionMatch?.express);
  const etaLabel = isExpress
    ? '1–2 working days (Express Corridor)'
    : '4–5 working days (Insured Pan-India Courier)';

  return {
    serviceable: true,
    pincode: pin,
    regionLabel,
    expectedStateHints: regionMatch?.hints ?? [],
    tier: isExpress ? 'express' : 'standard',
    etaLabel,
    dispatchWindow,
    coldChainSupported: true,
    thermalNote: hasColdChain
      ? 'Regional estimate only. Confirm cold-chain availability for this PIN before ordering.'
      : 'Regional estimate only. Exact courier coverage requires confirmation.',
  };
}

export function detectPinCityMismatch(pincode: string, cityStateInput: string): string | null {
  const quote = evaluatePincodeDelivery(pincode, false);
  if (!quote.serviceable || quote.expectedStateHints.length === 0) return null;
  const typed = cityStateInput.trim().toLowerCase();
  if (typed.length < 2) return null;

  const matchesThisRegion = quote.expectedStateHints.some((h) => typed.includes(h));
  if (matchesThisRegion) return null;

  // Check if typed city belongs clearly to ANOTHER postal zone
  const conflictingRegion = PIN_PREFIX_REGIONS.find(
    (r) =>
      r.region !== quote.regionLabel &&
      r.hints.some((h) => h.length >= 4 && typed.includes(h))
  );

  if (conflictingRegion) {
    return `PIN ${quote.pincode} belongs to ${quote.regionLabel}, but City/State says "${cityStateInput.trim()}" (${conflictingRegion.region}). Please match your PIN and city before continuing.`;
  }
  return null;
}
