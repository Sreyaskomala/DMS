// Production Data Architecture Types for Insulin Inside Platform
// Reference: PRD Section 6.1 (docs/PRD.md)

export type DeviceClass = "Class B" | "Class C IVD" | "Non-Regulated Accessory";
export type CoolingType = "Gel" | "Evaporative" | "Thermoelectric" | "None";
export type LicenseType = "Drug License (Form 20/21)" | "Form MD-42 Certificate";
export type FulfillmentMode = "4h Masked Pickup" | "Same-Day Courier";
export type OrderEscrowState = "Held" | "Released" | "Refunded";

export type OrderStatus =
    | "Pending_SLA"
    | "Accepted"
    | "Expired_Rerouted"
    | "Ready_QR"
    | "Completed"
    | "Disputed";

export interface PartnerStore {
    partner_id: string;
    /** Legal shop name (strictly masked in pre-checkout screens) */
    legal_name: string;
    /** Public locality label shown pre-checkout (e.g. "Verified Banjara Hills Surgical Hub") */
    zone_display_label: string;
    city: "Hyderabad" | "Secunderabad" | "Bengaluru" | "Mumbai" | "Delhi-NCR";
    pincode: string;
    locality: string;
    geo_coords: { lat: number; lng: number };
    license_type: LicenseType;
    license_number: string;
    license_retention_due_date: string;
    gstin: string;
    verification_status: "Active" | "Pending_Verification" | "Suspended";
    sla_tier: "Tier 1 (Instant 15m)" | "Tier 2 (Standard 30m)";
    rating_avg: number;
    reviews_count: number;
    phone_masked: string;
    address_masked: string;
    /** Unmasked street address and contact revealed ONLY post-checkout */
    address_full?: string;
    phone_full?: string;
}

export interface CatalogProduct {
    sku_id: string;
    category: "CGM" | "Cooling" | "Needle" | "Bundle" | "Phase3-Drug";
    brand: string;
    title: string;
    subtitle: string;
    mrp: number;
    partner_baseline_price: number;
    device_class: DeviceClass;
    cdsco_reg_no: string;
    cooling_type: CoolingType;
    /** Detailed thermal limits for Cooling Suitability Matrix */
    temp_range?: string;
    ambient_max_c?: number;
    pre_freeze_hours?: string;
    power_specs?: string;
    suitability_warning?: string;
    wear_duration_days?: number;
    requires_serial_scan: boolean;
    bundle_only_bool: boolean;
    image: string;
    highlight_badge?: string;
    compatible_app_or_reader?: string;
}

export interface PartnerOfferInventory {
    offer_id: string;
    partner_id: string;
    sku_id: string;
    partner_selling_price: number;
    stock_qty: number;
    nearest_expiry_date: string;
    hold_eligible_bool: boolean;
    last_synced_at: string;
}

export interface OrderFulfillment {
    order_id: string;
    user_id: string;
    partner_id: string;
    sku_id: string;
    quantity: number;
    total_price: number;
    fulfillment_mode: FulfillmentMode;
    status: OrderStatus;
    sla_accept_deadline: string;
    hold_expires_at: string;
    pickup_qr_token: string;
    lot_number?: string;
    serial_number?: string;
    partner_gst_invoice_url?: string;
    escrow_state: OrderEscrowState;
    created_at: string;
}

export interface SerializedCGMShield {
    shield_id: string;
    order_id: string;
    user_id: string;
    sku_id: string;
    brand: string;
    model_name: string;
    serial_number: string;
    lot_number: string;
    activated_date: string;
    expiry_date: string;
    replacement_warranty_days: number;
    warranty_status: "Active" | "Claimed" | "Expired";
    recall_check_status: "Passed (No Active Recall)" | "Action Required (Manufacturer Notice)";
    gst_invoice_number: string;
}

export interface UserVitalsLog {
    log_id: string;
    user_id: string;
    log_type: "FBS" | "PBS" | "Basal" | "Bolus" | "Oral" | "BP" | "Weight" | "MealCarb";
    numeric_value: number;
    unit: string;
    meal_context?: string;
    timestamp: string;
    active_cgm_start_date?: string;
    cgm_wear_days?: 14 | 15;
    predicted_refill_date?: string;
}
