/**
 * userProfileStore.js — Persistent User Profile for DocFlow AI
 *
 * localStorage-backed store for user details that are
 * auto-filled into document placeholders across sessions.
 */

const STORAGE_KEY = "docflow_user_profile";

// ─── Default profile fields ─────────────────────────────────────────
const DEFAULT_PROFILE = {
  // Personal
  fullName: "",
  designation: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",

  // Business
  companyName: "",
  companyAddress: "",
  companyType: "", // Pvt Ltd, LLP, Sole Proprietor, etc.
  gstin: "",
  pan: "",
  cin: "", // Corporate Identification Number
  tan: "",

  // Banking
  bankName: "",
  accountNumber: "",
  ifscCode: "",

  // Legal defaults
  jurisdictionCity: "",
  noticePeriodDays: "30",
  confidentialityYears: "2",
};

// ─── Placeholder → profile field mapping ────────────────────────────
const PLACEHOLDER_MAP = {
  // Names / Parties
  "PARTY A NAME": "companyName",
  "PARTY B NAME": "fullName",
  "PROVIDER NAME": "companyName",
  "CLIENT NAME": "fullName",
  "COMPANY NAME": "companyName",
  "EMPLOYEE NAME": "fullName",
  "EMPLOYER NAME": "companyName",
  "YOUR NAME": "fullName",
  "FULL NAME": "fullName",
  "NAME": "fullName",
  "DISCLOSING PARTY": "companyName",
  "RECEIVING PARTY": "fullName",

  // Contact
  "EMAIL": "email",
  "EMAIL ADDRESS": "email",
  "PHONE": "phone",
  "PHONE NUMBER": "phone",
  "ADDRESS": "address",
  "CITY": "city",
  "STATE": "state",
  "PINCODE": "pincode",
  "PIN CODE": "pincode",

  // Business IDs
  "GSTIN": "gstin",
  "PROVIDER GSTIN": "gstin",
  "CLIENT GSTIN": "gstin",
  "PAN": "pan",
  "PAN NUMBER": "pan",
  "CIN": "cin",
  "CIN NUMBER": "cin",
  "TAN": "tan",

  // Company
  "COMPANY ADDRESS": "companyAddress",
  "REGISTERED OFFICE": "companyAddress",
  "COMPANY TYPE": "companyType",

  // Banking
  "BANK NAME": "bankName",
  "ACCOUNT NUMBER": "accountNumber",
  "IFSC CODE": "ifscCode",
  "IFSC": "ifscCode",

  // Legal
  "JURISDICTION": "jurisdictionCity",
  "JURISDICTION CITY": "jurisdictionCity",
  "NOTICE PERIOD": "noticePeriodDays",
  "CONFIDENTIALITY PERIOD": "confidentialityYears",

  // Designation
  "DESIGNATION": "designation",
  "TITLE": "designation",
  "POSITION": "designation",
};

// ─── CRUD ───────────────────────────────────────────────────────────

/** Load profile from localStorage */
export function getProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

/** Save profile to localStorage */
export function saveProfile(profile) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

/** Update specific fields */
export function updateProfile(updates) {
  const current = getProfile();
  const updated = { ...current, ...updates };
  saveProfile(updated);
  return updated;
}

/** Clear profile */
export function clearProfile() {
  localStorage.removeItem(STORAGE_KEY);
  return { ...DEFAULT_PROFILE };
}

/** Check if profile has any data filled */
export function isProfileEmpty() {
  const profile = getProfile();
  return Object.values(profile).every((v) => !v || v === "30" || v === "2");
}

// ─── Smart Fill Logic ───────────────────────────────────────────────

/**
 * Detect placeholders in HTML and return which ones can be auto-filled
 * Returns: { fillable: [{placeholder, field, value}], unfillable: [placeholder] }
 */
export function detectFillablePlaceholders(html) {
  if (!html) return { fillable: [], unfillable: [] };
  const profile = getProfile();
  const placeholderRegex = /\[([A-Z][A-Z\s_]+[A-Z])\]/g;
  const seen = new Set();
  const fillable = [];
  const unfillable = [];

  let match;
  while ((match = placeholderRegex.exec(html)) !== null) {
    const placeholder = match[1];
    if (seen.has(placeholder)) continue;
    seen.add(placeholder);

    const field = PLACEHOLDER_MAP[placeholder];
    if (field && profile[field]) {
      fillable.push({ placeholder, field, value: profile[field] });
    } else {
      unfillable.push(placeholder);
    }
  }

  return { fillable, unfillable };
}

/**
 * Apply smart fill — replace placeholders in HTML with profile values.
 * Only replaces fillable ones (where profile has data).
 */
export function applySmartFill(html) {
  if (!html) return html;
  const { fillable } = detectFillablePlaceholders(html);
  let result = html;
  for (const { placeholder, value } of fillable) {
    const regex = new RegExp(`\\[${placeholder}\\]`, "g");
    result = result.replace(regex, `<strong>${value}</strong>`);
  }
  return result;
}

/** Get profile field labels for UI display */
export function getProfileFieldGroups() {
  return [
    {
      label: "Personal",
      fields: [
        { key: "fullName", label: "Full Name" },
        { key: "designation", label: "Designation / Title" },
        { key: "email", label: "Email Address" },
        { key: "phone", label: "Phone Number" },
        { key: "address", label: "Address" },
        { key: "city", label: "City" },
        { key: "state", label: "State" },
        { key: "pincode", label: "PIN Code" },
      ],
    },
    {
      label: "Business",
      fields: [
        { key: "companyName", label: "Company Name" },
        { key: "companyAddress", label: "Company Address" },
        { key: "companyType", label: "Company Type" },
        { key: "gstin", label: "GSTIN" },
        { key: "pan", label: "PAN" },
        { key: "cin", label: "CIN" },
        { key: "tan", label: "TAN" },
      ],
    },
    {
      label: "Banking",
      fields: [
        { key: "bankName", label: "Bank Name" },
        { key: "accountNumber", label: "Account Number" },
        { key: "ifscCode", label: "IFSC Code" },
      ],
    },
    {
      label: "Legal Defaults",
      fields: [
        { key: "jurisdictionCity", label: "Jurisdiction City" },
        { key: "noticePeriodDays", label: "Notice Period (days)" },
        { key: "confidentialityYears", label: "Confidentiality Period (years)" },
      ],
    },
  ];
}

export { PLACEHOLDER_MAP, DEFAULT_PROFILE };
