# Product Requirements Document (PRD): Insulin Inside Production Platform

## 1. Product Vision, Competitive Wedge, and Three-Phase Rollout

Insulin Inside is conceived as an integrated Indian diabetes management and hyperlocal commerce ecosystem designed to connect patients, caregivers, and independent neighbourhood pharmacies on a single platform. As documented in the Indian diabetes market research compiled for this initiative, demographic scale provides a substantial foundation: the ICMR-INDIAB study estimates over 101 million Indian adults living with diabetes and 136 million with pre-diabetes, while the International Diabetes Federation records approximately 89.8 million adult diabetes cases nationwide. Within diabetes hardware specifically, Grand View Research estimates India's continuous glucose monitoring (CGM) market at USD 45.9 million in 2025, projected to reach USD 105.7 million by 2033 at an 11.6% compound annual growth rate.

Delivering an "everything platform" spanning devices, consumables, diet guidance, vitals tracking, clinical tips, structured peer discussion rooms, city-based doctor discovery, and eventually prescription insulin and oral medicines cannot be launched safely in a single release. Because the current prototype hosted on Vercel relies on hardcoded demonstration data and insulin-first storefront copy, moving to production requires decomposing the full vision into three gated phases. Phase 1 establishes an immediate commercial wedge through diabetes devices and consumables (CGMs, insulin cooling and storage hardware, pen needles, and syringes) fulfilled via verified independent medical shops and surgical hubs, paired with free daily care software. Phase 2 introduces high-frequency retention through post-and-discussion community rooms and a city-based doctor directory with patient star ratings. Phase 3 unlocks oral diabetes medications, 2°C–8°C prescription insulin fulfillment, and PMBJP Jan Aushadhi price comparisons once prescription-verification and cold-chain transit gates are satisfied.

### 1.1 Market Reality: Empowering Independent Medical Shops Against Organized Chains

Independent Indian medical shops and surgical dealers face sustained margin and discovery pressure from four well-capitalized retail archetypes documented in the competitive research:

* **Omnichannel Chains With Proprietary Margin Stacks**: MedPlus operates more than 5,500 stores across 10 states including Telangana with over 28,000 in-house staff, relying on private-label margins, in-house last-mile delivery, and algorithm-driven replenishment to sustain 6.2% to 6.6% operating margins. Apollo Pharmacy and Apollo Homecare pair dense physical clinic-pharmacy trust with 19-minute delivery on needles (such as BD Ultra-Fine 6mm) and same-day metro CGM "Buy or Rent" options with technician setup (such as BeatO CGM at ₹3,899).
* **Full-Stack E-Pharmacies Converting Local Shops Into Demand Nodes**: Tata 1mg achieved a 31% gross merchandise value (GMV) market share by late 2023 alongside ₹1,627 crore in FY23 operating revenue, bundling e-pharmacy, diagnostics, e-consultations, and more than 600 local "Health Partners." PharmEasy and Netmeds compete aggressively on discounted commodity hardware (FreeStyle Libre at ₹4,064–₹4,881 and Outer Woods cooling pouches at 54%–60% off MRP), backed by deep distribution links—Abbott India reports that roughly 6.5 million of its 8-million-patient holistic-care reach flows through PharmEasy and Tata 1mg.
* **Quick Commerce Dark Stores**: Blinkit and Zepto deliver FreeStyle Libre 2 Plus (₹5,138), BeatO CGM (₹4,049), Sugar.fit CGM (₹4,990), glucometer kits, test strips, and insulin syringes in 8 to 19 minutes across major metros including Hyderabad, Bengaluru, Mumbai, and Delhi-NCR, providing speed with zero clinical education or cooling guidance.
* **Digital Therapeutics (DTx) Coaching Platforms**: BeatO (3M+ users, particularly strong in Tier 3 and Tier 4 cities, raising USD 33M Series B plus INR 42 crore earlier), Sugar.fit (revenue up 77% to ₹66.5 crore in FY25 on ~USD 26M funding), and Fitterfly (part of PB Health in 2025, starting at ₹49/day or ₹1,666/month on Tata 1mg) treat CGM hardware as a customer-acquisition funnel into recurring paid coaching subscriptions, alongside newer entrants such as Zydus Lifesciences (launching Diasens and GlucoLive in March 2026) and DrStore (Tracky 3-pack at ₹10,501 on Flipkart).

Rather than burning capital on dark stores or forcing patients into coaching retainers, Insulin Inside turns marginalized independent medical shops and surgical hubs into a unified partner network. As reflected on the current prototype's partner cards, specialist neighbourhood pharmacies and surgical agencies already offer 18%–20% flat discounts or wholesale-level retail pricing, yet lack digital discovery, live inventory visibility, and patient-retention tools. Making this alliance viable in production requires replacing every demo element on the live storefront while engineering strict contractual and product guardrails against off-platform buyer leakage.

### 1.2 Three-Phase Product Roadmap

Sequencing the evolution from prototype to full-stack ecosystem ensures that partner unit economics, regulatory compliance, and user retention reinforce each other before higher-liability drug workflows go live. The table below outlines the scope, user value, compliance perimeter, and exit criteria for all three phases.

| Phase | Core Product Scope | User Value Proposition | Partner & Regulatory Scope | Key Unlock / Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1: Devices Wedge & Daily Care (Production Launch)** | CGMs, cooling/storage devices, pen needles, syringes, care bundles; Glucose/BP/Weight tracker, Indian Food Carb Guide, Refill Engine, 1-Click Doctor PDF, Clinical Tips | Free Indian diabetes workflow + verified local stock + cooling suitability guidance + serialized CGM warranty protection | Licensed chemists & surgical hubs (Drug License or CDSCO Form MD-42); masked pre-checkout discovery; zero consignment storage | Positive unit margins on care kits; verified lot/serial dispatch; controlled off-platform repeat leakage |
| **Phase 2: Community Rooms & Doctor Discovery** | Topic- and city-organized Community Rooms (posts, threads, upvotes, Q&A); City-filtered Doctor Directory with verified patient star ratings | Peer troubleshooting on CGMs, Indian meals, and cooling gear + trusted local doctor discovery linked to 1-Click Doctor PDF | Verified patient-review gating tied to consultation/PDF share; moderated community clinical safety rules | Habitual DAU/MAU engagement loop; legal sign-off on healthcare practitioner listings & review moderation |
| **Phase 3: Full-Stack Medicines & Insulin** | Oral diabetes medications, basal/bolus insulin, 2°C–8°C pharmacy cold-chain fulfillment, PMBJP Jan Aushadhi generic price parity | Single unified diabetes care + device + medicine ecosystem with transparent neighbourhood and generic alternatives | Retail pharmacist supervision, regulated prescription verification, validated 2°C–8°C last-mile cold-chain packaging | Full drug-distribution compliance, live fridge-telemetry feeds, and repeat prescription retention |

---

## 2. Demo-to-Production Audit: Replacing Hardcoded Landing Page Assets

An inspection of the current Insulin Inside landing page (`dms-beryl-iota.vercel.app`) shows that while the layout communicates the long-term vision clearly, every operational metric, offer card, and navigation action currently relies on static demonstration values. Launching Phase 1 production traffic against this page without replacing its placeholder data will mislead patients regarding insulin availability, expose local shop names prematurely, and create compliance exposure.

### 2.1 Audit of Static Demo Elements and Mandatory Production Replacements

Reviewing the scraped landing page passages reveals four structural defects in the current build: insulin-first hero merchandising that contradicts a device-first rollout, hardcoded counters and truncated license strings, unmasked single-city partner names, and collapsed navigation routes. Every placeholder item documented on the live page must be replaced as specified below.

| Current Demo Element on Live Page | Observed Value / Behavior | Production Defect or Risk | Required Production Replacement |
| :--- | :--- | :--- | :--- |
| **Top Status Bar & Hero Sub-badge** | `"Telangana DCA Compliant • 2°C - 8°C Cold-Chain Assured • Save 20% - 80% on Refills"` | Claims active biological cold-chain drug compliance before insulin fulfillment exists; creates regulatory audit exposure | Replace with `"CDSCO MDR-Compliant Devices • Verified Cooling & Refill Hub • Save on Care Kits"` in Phase 1; restore 2°C–8°C drug badge only in Phase 3 |
| **Live Chemist Refill Hub Counter** | Hardcoded `"8 Chemists Active"` | Static count misleads users outside Hyderabad or when partner inventory is unavailable | Dynamic query counting verified, SLA-active partners within the user's selected city/pin-code radius with live SKU stock > 0 |
| **Hero Featured Product Card** | `"Lantus SoloStar Pen (100 IU/ml)"` at Sri Balaji Medical (MRP ₹985, ₹795, Save 19%, Cold-Chain 3.8°C, Ready for 4h Hold) | Promotes prescription insulin as primary SKU despite Phase 1 non-insulin launch; exposes exact shop name pre-checkout | Replace with live Phase 1 featured cards: CGM sensors, Cooling/Storage units, and 100-count Pen Needle kits; mask exact vendor name until payment |
| **Jan Aushadhi Comparison Strip** | `"PMBJP Jan Aushadhi Regular Insulin: ₹140 / vial at Osmania Hospital Jan Aushadhi Kendra (83% cheaper)"` | Hardcoded Hyderabad insulin price benchmark unusable for a device-first launch | Gate Jan Aushadhi insulin comparison behind a Phase 3 feature flag; replace in Phase 1 with Device Value & Care-Kit Savings comparisons |
| **Catalog Primary CTA** | `"Explore All 50+ Diabetes Medicines →"` | Promises 50+ medicines that are not purchasable in Phase 1 | Update to `"Explore Verified CGMs, Coolers & Supplies →"` backed by real database SKU count |
| **Featured Partner Cards (3 Samples)** | Sri Balaji Medical (TS/DCA/HYD/20/2 ..., 3.8°C, ★4.9), Meenakshi Pharma (TS/DCA/RAN/20/2 ..., 4.1°C, ★4.8), Royal Chemist (TS/DCA/SEC/20/2 ..., 3.5°C, ★4.9) | Exposes full shop names pre-checkout (enabling instant offline bypass); shows truncated unverified license strings and static fridge temps | Display masked zone badges pre-checkout (`"Verified Banjara Hills Surgical Hub • DCA/MD-42 Active"`); hydrate real ratings and verifiable license IDs stored securely in partner records |
| **Collapsed Navigation Links** | Seven header/hero links (Our Mission, Diabetes Guides, Clinical Tools, Help & Grievance, Chemist Portal, Check Chemist Stock, Open Tracker) route to `/about`; eight action CTAs route to `/pharmacy-portal`; three stock buttons route to `/marketplace` | Broken information architecture where clicking Tracker, Guides, or Chemist Portal loads generic routes | Wire dedicated production routes: `/tracker`, `/guides`, `/devices`, `/community`, `/doctors`, `/partner-portal`, `/help-grievance`, `/about` |

### 2.2 Uninspected Sub-Routes Requiring Pre-Launch Engineering QA

Because the current source corpus captures only the main landing page and does not include the rendered views behind `/about`, `/pharmacy-portal`, and `/marketplace`, engineering and product leads must perform a line-by-line route audit of those three existing paths prior to Phase 1 staging. Any static mock arrays, simulated checkout dialogs, or unauthenticated partner forms inside `/pharmacy-portal` and `/marketplace` must be removed and wired directly to the live relational entities defined in Section 6. Once the storefront and sub-routes are stripped of placeholder data, the platform can safely implement its Phase 1 commercial and clinical modules.

---

## 3. Phase 1 Core Functional Requirements: Devices, Partner Network, and Daily Care

Phase 1 transforms Insulin Inside from a static prototype into a production medical-device marketplace and daily diabetes care companion. Every requirement in this section is structured to help independent neighbourhood shops compete on digital discovery while closing the six failure modes identified in the risk research: buyer-vendor disintermediation, CDSCO MDR 2017 non-compliance, phantom inventory, thermal hardware misuse, CGM recall/warranty friction, and low-ticket needle margin collapse.

### 3.1 Storefront, Catalog Taxonomy, and Cooling Suitability Engine

To prevent clinical misuse of storage hardware and eliminate unprofitable single-pack fulfillment, the Phase 1 catalog enforces strict metadata schemas across three core SKU categories—anchored to verified Indian market price bands—and bundles commodity items into sustainable kits.

1. **Continuous Glucose Monitors (CGMs)**: CGM sensors represent high-ticket recurring consumables worn on 14- to 15-day cycles (two sensors per month, equating to roughly ₹6,000–₹10,000 in monthly ongoing patient spend). Every CGM SKU (benchmarking market products such as Abbott FreeStyle Libre / Libre 2 Plus at ₹4,064–₹5,138, GlucoRx Vixxa 2 from ₹3,099/sensor on a 6-pack plan, BeatO CGM at ₹3,899–₹4,049, Sugar.fit CGM at ₹3,999–₹4,990 single or ₹7,499 two-pack, and DrStore Tracky at ~₹3,500/sensor in a ₹10,501 three-pack) must record wear duration, compatible reader/app requirements, CDSCO import/manufacturing approval reference, and a mandatory lot-plus-serial scan flag.
2. **Cooling and Storage Hardware (Cooling Suitability Matrix)**: Because cooling products operate under sharply different thermal limits, every storage SKU must render a structured suitability badge before checkout is permitted.
   - *Passive ice-gel pouches* (such as Outer Woods wallets retailing at ₹598–₹1,599 online against ₹1,299–₹3,999 MRP) must disclose the 24–48 hour deep-freezing requirement and 4–20+ hour cooling window.
   - *Evaporative crystal wallets* (such as FRIO, ~£15.95 / imported in India) must disclose 18°C–26°C in-use temperature maintenance for 45+ hours up to 37.8°C ambient using water, alongside an explicit warning that evaporative wallets are not 2°C–8°C fridge-storage substitutes.
   - *Active thermoelectric coolers* (such as Godrej TEC InsuliCool+ 0.5L/0.56L at ₹5,490–₹7,199) must display 2°C–8°C continuous cooling, 1-year warranty terms, the 4-hour external 20,000 mAh power-bank backup limit (explicitly noting whether the external power bank and accessories are included or sold separately), and the ambient rating drop from 43°C on AC adapter to 32°C on power bank.
3. **Pen Needles, Syringes, and Care Bundles**: Because standalone 5-needle packs (BD Ultra-Fine III Nano 4mm 32G at ₹92–₹101 or NovoFine at ₹67) yield narrow absolute rupee margins that cannot absorb courier or acquisition subsidies, the catalog must restrict sub-threshold standalone shipping. Instead, Phase 1 defaults to 100-count needle boxes (benchmarking Accu-Chek Accu-Fine at ₹1,253–₹1,279) and monthly "Insulin-Ready Care Kits" combining needle boxes, test strips/lancets, and cooling accessories or CGM protective bundles to sustain healthy per-order unit economics.

### 3.2 Anti-Disintermediation Fulfillment, Partner Portal, and Chemist Economics

Marketplace research by Harvard Business School (Professor Feng Zhu), Mercur, Sharetribe, and Hokodo establishes that trust signals (ratings, verified badges, local discovery) accelerate disintermediation once buyer and seller connect, and that repeat purchases leak off-platform fastest whenever vendors gain direct customer contact and can split a 10%–30% marketplace commission. Mercur specifically identifies five leakage channels—parcel inserts, order messages, sales documents, shop names in listings, and return interactions—while Sharetribe notes that basic keyword filters fail when participants spell out phone numbers. To protect both local shop volume and platform revenue, Phase 1 enforces an end-to-end anti-bypass workflow across discovery, fulfillment, and incentives.

1. **Pre-Checkout Vendor Identity Masking**: All browse cards, search listings, and product pages strip out the chemist's legal shop name, street address, and phone number. Buyers evaluate masked locality cards displaying zone, compliance badge, and rating (`"Verified Banjara Hills Surgical Hub • DCA / MD-42 Active • ★4.9 • Ready for 4h Hold"`), and receive the exact shop name, map pin, and encrypted Pickup QR Code only after digital payment clears.
2. **Elimination of Unsecured Consignment Warehousing**: Rather than storing platform-owned stock inside partner shops under informal MOUs—which ties up working capital, creates expiry write-offs, and allows chemists to substitute their own retail stock—partners fulfill from their own paid, licensed stock via the Verified Partner-Inventory Model. All pickup and courier bags use tamper-sealed packaging with a strict zero-insert SLA prohibiting shop flyers, business cards, or unmasked personal phone numbers.
3. **Timed 4-Hour Hold and Lot/Serial Fulfillment Workflow**: When a patient places an order, the system locks a short partner-acceptance timer inside the Chemist Portal; if the primary shop misses or declines confirmation, the router automatically cascades to the next nearest verified partner without exposing a stockout to the buyer. Upon acceptance, the partner must scan the First-Expired, First-Out (FEFO) expiry date, batch lot number, and CGM serial number inside the Chemist Portal before the system unlocks the buyer's 4-hour pickup OTP/QR window. Escrow settlement releases to the chemist only upon QR/OTP scan at handoff.
4. **Platform-Locked Value Hooks and Volume-Rebate Economics**: Every on-platform CGM purchase saves the partner's GST invoice, batch lot, and serial number into the patient's Serialized CGM Replacement Shield, providing one-click manufacturer recall checks and defect-replacement packaging—a vital safeguard given large-scale sensor corrections such as Abbott's 2024 and November 2025 FreeStyle Libre 3 / 3 Plus recalls (~3 million sensors in the U.S. and 736 severe events globally) and FDA warning letter over accuracy testing, where manufacturers enforce strict lot/serial verification and replacement caps. One-time cooling purchases also grant platform-locked refill credits redeemable only on future CGM sensors and needle kits. On the partner side, replacing punitive high per-order commissions with modest base transaction fees plus monthly volume-tiered rebates and verified QR-pickup bonuses makes staying on-platform more profitable for chemists than poaching individual buyers, reinforced by SLA suspension clauses for verified solicitation reports.

### 3.3 CDSCO MDR 2017 Compliance and Marketplace Facilitator Guardrails

Launching without prescription insulin does not place the platform outside Indian medical-device regulation. Under India's Medical Devices Rules (MDR), 2017—specifically G.S.R. 754(E), effective September 30, 2022—any person or entity that sells, stocks, exhibits, offers for sale, or distributes a medical device without a qualifying retail or wholesale drug license must obtain a premises-specific Form MD-42 Registration Certificate (applied via Form MD-41 on the CDSCO SUGAM portal for a ₹3,000 fee per premises, valid indefinitely with a ₹3,000 five-year retention fee). Because pen needles are Class B devices and blood glucose monitors are Class C in-vitro diagnostic (IVD) devices (requiring MD-14/15 import or MD-7/9 manufacturing approvals), onboarding unlicensed general stores, kirana shops, or uncertified storage lockers exposes both partners and the platform to product seizure, fines, and criminal penalties under the Drugs and Cosmetics Act, 1940.

**Legal Perimeter Gate**: According to legal analysis by Synergia Legal (MNLU Mumbai), marketplaces that take ownership of inventory, fix retail prices, or control physical fulfillment forfeit passive "technology facilitator" immunity and assume direct statutory and consumer liability. Production onboarding must therefore enforce two non-negotiable rules:
1. Every partner premises listing Class B or Class C devices must pass automated verification of an active Drug Sale License or Form MD-42 Certificate plus GSTIN before inventory can go live.
2. All Terms of Service and checkout flows must confirm that the licensed partner holds legal title to stock, controls its independent offer price, and issues the GST invoice directly to the buyer.

### 3.4 Daily Care Tracker, Indian Food Carb Guide, Refill Prediction, and Doctor PDF

Whereas quick-commerce apps offer zero ongoing care and DTx platforms charge monthly coaching fees, Insulin Inside's free care suite drives daily patient engagement and creates natural switching costs against off-platform purchases.

* **Vitals and Therapy Logger**: Unified daily capture for Fasting Blood Sugar (FBS), Postprandial Blood Sugar (PBS), basal and bolus insulin doses (logged by patients managing existing prescriptions), oral medications, blood pressure, and weight, tied to active 14- or 15-day CGM sensor timelines.
* **Indian Food Carb Guide and Clinical Library**: Production deployment of the medically reviewed knowledge base covering traditional Indian meals (Roti, Rice, Dosa carbohydrate exchanges and glycemic loads), the 15-15 hypoglycemia emergency rule, and summer insulin storage protocols cross-linked directly to the Cooling Suitability Matrix.
* **Smart Refill Prediction Engine**: Automated consumption tracking that calculates sensor replacement windows (triggering alerts on Day 11–12 of a 14- or 15-day CGM cycle) and needle-box depletion dates, routing one-tap replenishment to 4-hour masked local pickup or scheduled same-day courier dispatch.
* **1-Click Doctor PDF Report**: Standardized export summarizing longitudinal FBS/PBS curves, medication logs, BP/weight trends, and meal patterns into a clean clinic-ready PDF, directly anchoring Phase 2's doctor discovery workflow.

---

## 4. Phase 2 Expansion Requirements: Community Rooms and City-Based Doctor Discovery

Once Phase 1 confirms fulfillment reliability, MDR compliance, and tracker engagement, Phase 2 activates two community and clinical discovery pillars designed to deepen daily habit formation and turn Insulin Inside into a comprehensive diabetes hub.

### 4.1 Post-and-Discussion Community Rooms (iQOO-Style Forum Architecture)

Extending the prototype's Peer Community pillar (Type 1, Type 2, Parents, and Indian local chapters), Phase 2 launches a structured post-and-discussion forum inspired by high-engagement community platforms so patients can share practical troubleshooting, device experiences, and city-specific advice without leaving the app.

1. **Topic and City Room Structure**: Partition discussions into persistent Care & Hardware Rooms (Type 1 Care, Type 2 & Lifestyle, Parents & Caregivers, CGM Sensors & Accuracy, Cooling Hardware & Travel, Indian Diet & Carb Exchanges) paired with City Chapters synced to active partner cities.
2. **Structured Post Formats and Engagement Loops**: Support Question & Answer threads (with "Helpful / Accepted Peer Answer" markers), Verified Device & Cooler Field Reviews (tagged to catalog SKUs without exposing partner shop names), and Anonymized Meal/Glucose Spike Logs, complete with nested comments, upvotes, and saved-post collections.
3. **Moderation and Anti-Leakage Controls**: Enforce persistent medical disclaimers on peer posts, automated moderation queues for dosing-change claims or unverified remedies, zero-tolerance filtering against commercial solicitation or external phone/WhatsApp drops by vendors, and distinct verification badges separating Peer Members from Verified Medical Reviewers.

### 4.2 City-Based Doctor Directory, Patient Star Ratings, and Clinical Verification Gates

To close the loop between the 1-Click Doctor PDF Report and clinical consultations, Phase 2 introduces a City-Based Doctor Directory enabling patients to filter diabetes specialists by city, locality, and verified patient ratings.

* **Doctor Profile and Star-Rating Schema**: Display verified practitioner credentials, specialty focus, city and locality, clinic timings, consultation modes, and multi-dimensional star ratings (overall score, clarity of explanation, and diabetes-care follow-through) alongside aggregate review counts.
* **Anti-Gaming Review Verification**: Prohibit unverified anonymous star ratings that expose the platform to spam or competitor manipulation. Require each published review to link to a verified interaction signal (such as an authenticated clinic receipt upload or timestamped Doctor PDF share) with transparent practitioner dispute and moderation workflows.

**Open Regulatory & Legal Gate (Phase 2 Doctor Ratings)**: The current research corpus addresses CDSCO medical-device registration and e-pharmacy liability, but does not cover Indian statutory rules governing public healthcare-practitioner directories, medical-ethics restrictions on physician advertising/solicitation, or intermediary liability for patient star ratings. Legal sign-off on doctor opt-in consent and review-moderation policies is mandatory before Phase 2 enters production release.

---

## 5. Phase 3 Expansion Requirements: Full-Stack Medicines, Insulin Cold-Chain, and Jan Aushadhi

Phase 3 activates the full-stack medicine vision currently previewed on the landing page—bringing oral diabetes therapies, basal and bolus insulins, and PMBJP Jan Aushadhi generic price parity live—only after Phase 1 and Phase 2 establish recurring traffic and regulatory readiness.

### 5.1 Gate Conditions for Activating Prescription Medicines and 2°C–8°C Insulin

Enabling prescription medicines and biological insulin requires clearing four hard operational and compliance gates beyond Phase 1 device rules:

1. **Regulated Prescription and Pharmacist Supervision Pipeline**: Production e-prescription upload, mandatory verification by a registered retail pharmacist inside the Chemist Portal, refill-limit controls, and immutable audit trails compliant with Indian pharmacy law under the Drugs and Cosmetics Act framework.
2. **Authenticated Pharmacy Fridge Telemetry and 2°C–8°C Transit**: Replacing static landing-page temperature badges (3.5°C–4.1°C) with verified IoT sensor feeds or timestamped daily fridge-log submissions inside the Chemist Portal, paired with validated 2°C–8°C cold-chain courier packaging for home deliveries.
3. **Live PMBJP Jan Aushadhi & Generic Parity Feed**: Connecting generic insulin and oral-medicine price benchmarks (such as the prototype's ₹140/vial Jan Aushadhi comparison) to verified store-level stock feeds rather than hardcoded strings, preventing dead-end trips to out-of-stock counters.
4. **Tiered Pharmacy License Separation**: Restricting Phase 3 drug and insulin listings strictly to partners holding full Retail Drug Sale Licenses and verified on-site pharmacists, keeping Phase 1 Form MD-42 medical-device-only dealers scoped solely to devices and consumables.

---

## 6. Production Data Architecture, Acceptance Criteria, and Open Compliance Gates

Eliminating hardcoded arrays from the Vercel prototype requires binding every user-facing widget, partner screen, and clinical tracker to normalized production entities with explicit validation rules.

### 6.1 Core Production Entities and Required Data Attributes

To enforce pre-checkout vendor masking, CDSCO license gating, lot/serial traceability, and phased feature flags in code, backend engineering must implement the seven core entities detailed below.

| Entity | Mandatory Production Attributes | Validation & Security Constraints |
| :--- | :--- | :--- |
| **PartnerStore** | `partner_id`, `legal_name` (masked pre-checkout), `zone_display_label`, `city`, `pincode`, `geo_coords`, `license_type` (Drug License / Form MD-42), `license_number`, `license_retention_due_date`, `gstin`, `verification_status`, `sla_tier`, `rating_avg` | Cannot transition `verification_status` to Active without valid license upload, GSTIN match, and admin approval; `legal_name` and exact address suppressed in pre-checkout API payloads |
| **CatalogProduct** | `sku_id`, `category` (CGM / Cooling / Needle / Bundle / Phase3-Drug), `brand`, `title`, `mrp`, `device_class` (Class B / Class C IVD), `cdsco_reg_no`, `cooling_type` (Gel / Evaporative / Thermoelectric), `temp_range`, `ambient_max_c`, `pre_freeze_hours`, `power_specs`, `requires_serial_scan`, `bundle_only_bool` | Cooling SKUs blocked from publishing if thermal constraint fields are null; low-ticket 5-needle packs flagged `bundle_only_bool` to protect unit economics |
| **PartnerOfferInventory** | `offer_id`, `partner_id`, `sku_id`, `partner_selling_price`, `stock_qty`, `nearest_expiry_date`, `hold_eligible_bool`, `last_synced_at` | Auto-hides listing if `stock_qty <= 0` or `nearest_expiry_date` violates minimum shelf-life threshold; partner retains independent price authority |
| **OrderFulfillment** | `order_id`, `user_id`, `partner_id`, `fulfillment_mode` (4h Masked Pickup / Same-Day Courier), `status` (Pending_SLA / Accepted / Expired_Rerouted / Ready_QR / Completed / Disputed), `sla_accept_deadline`, `hold_expires_at`, `pickup_qr_token`, `lot_number`, `serial_number`, `partner_gst_invoice_url`, `escrow_state` | `status` cannot advance to Ready_QR for CGMs without valid `lot_number` and `serial_number`; `pickup_qr_token` rotates per order; escrow releases only upon QR/OTP confirmation |
| **UserVitalsLog & RefillState** | `log_id`, `user_id`, `log_type` (FBS / PBS / Basal / Bolus / Oral / BP / Weight / MealCarb), `numeric_value`, `meal_context`, `active_cgm_start_date`, `cgm_wear_days` (14 or 15), `predicted_refill_date` | Drives 1-Click Doctor PDF export and Day 11–12 automated refill alerts; strict tenant isolation and encrypted health-data storage |
| **CommunityPost (Phase 2)** | `post_id`, `room_id`, `city_chapter`, `author_id`, `post_type` (Question / Device_Review / Meal_Share / Tip), `body`, `upvotes`, `accepted_reply_id`, `moderation_status`, `clinical_disclaimer_flag` | Automated anti-spam filtering for external phone numbers/URLs; flagged medical-dosing claims routed to clinical moderation queue |
| **DoctorProfile & Review (Phase 2)** | `doctor_id`, `full_name`, `specialty`, `registration_id`, `city`, `locality`, `clinic_name`, `star_rating_avg`, `verified_review_count`, `review_verification_token` | Reviews accepted only with verified consultation or PDF-share proof; gated behind legal sign-off on Indian practitioner directory regulations |

### 6.2 Production Release Readiness Checklist and Open Dependencies

Before cutting over traffic from the Vercel demonstration site to Phase 1 production—and before advancing Phase 2 or Phase 3 into active release—product, engineering, and legal leads must sign off on six release gates:

1. **Zero-Mockup Frontend Audit**: Verify that all hardcoded landing-page strings ("8 Chemists Active", "Lantus SoloStar", "50+ Diabetes Medicines", static 3.8°C badges, and duplicate `/about` or `/pharmacy-portal` placeholder links) are eliminated and every sub-route (`/pharmacy-portal`, `/marketplace`, `/about`) is audited against live APIs.
2. **Pre-Checkout Masking Penetration Test**: Confirm via API payload inspection that pre-payment catalog and hold screens never expose partner legal names, street addresses, phone numbers, or raw license files.
3. **CDSCO MDR 2017 & Tax Flow Sign-Off**: Validate Form MD-42 / Drug License onboarding gates, zero-insert packaging SLAs, monthly volume-rebate partner contracts, and direct partner-to-buyer GST invoicing.
4. **Lot/Serial & Recall Staging Drill**: Execute an end-to-end staging test covering masked CGM checkout, timed partner acceptance, fallback rerouting, Chemist Portal lot/serial barcode entry, QR pickup confirmation, escrow release, and 1-click warranty replacement export.
5. **Cooling Suitability UX Verification**: Confirm that every cooling hardware listing surfaces pre-freeze windows (24–48 hours for gel packs), evaporative temperature bounds (18°C–26°C in-use only), and thermoelectric battery limits (4-hour backup, 32°C battery ambient ceiling, and power-bank disclosure) prior to checkout.
6. **Open Phase 2 & Phase 3 Legal Reviews**: Complete dedicated Indian healthcare legal reviews covering (a) doctor-directory opt-in and star-rating moderation prior to Phase 2, and (b) prescription-verification, pharmacist-supervision, and 2°C–8°C cold-chain transit compliance prior to Phase 3 insulin activation.
