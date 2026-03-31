/**
 * userProfile.js — User and company profile management
 */

const PROFILE_KEY = "docflow_user_profile";

export const DEFAULT_PROFILE = {
  personal: {
    fullName: "",
    email: "",
    phone: "",
    address: ""
  },
  company: {
    companyName: "",
    companyType: "sole_proprietor", // sole_proprietor, partnership, llc, corporation
    gstin: "",
    pan: "",
    businessAddress: "",
    jurisdiction: "New Delhi"
  },
  preferences: {
    defaultTemplate: "nda_standard",
    defaultJurisdiction: "New Delhi",
    autoSaveVersions: true
  }
};

export function saveProfile(profile) {
  if (typeof window === "undefined") return null;
  const normalized = normalizeProfile(profile);
  const flat = toFlatProfile(normalized);
  // Keep both nested + flat fields for backward compatibility.
  localStorage.setItem(PROFILE_KEY, JSON.stringify({ ...flat, ...normalized }));
  return normalized;
}

export function getProfile() {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const saved = localStorage.getItem(PROFILE_KEY);
    if (!saved) return DEFAULT_PROFILE;
    return normalizeProfile(JSON.parse(saved));
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function updateProfile(updates) {
  const profile = getProfile();
  const updated = deepMerge(profile, updates);
  saveProfile(updated);
  return updated;
}

export function getProfileAsFormData() {
  const profile = getProfile();
  return {
    party_a_name: profile.company?.companyName || "",
    party_b_name: profile.personal?.fullName || "",
    jurisdiction: profile.company?.jurisdiction || "",
    gstin: profile.company?.gstin || "",
    pan: profile.company?.pan || "",
    provider_name: profile.company?.companyName || "",
    client_name: "",
    company_name: profile.company?.companyName || "",
    employee_name: profile.personal?.fullName || "",
    email: profile.personal?.email || "",
    phone: profile.personal?.phone || "",
  };
}

function deepMerge(target, source) {
  const output = Object.assign({}, target);
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target))
          Object.assign(output, { [key]: source[key] });
        else
          output[key] = deepMerge(target[key], source[key]);
      } else {
        Object.assign(output, { [key]: source[key] });
      }
    });
  }
  return output;
}

function isObject(item) {
  return item && typeof item === "object" && !Array.isArray(item);
}

function normalizeProfile(raw) {
  if (!isObject(raw)) return { ...DEFAULT_PROFILE };

  // New nested format
  if (isObject(raw.personal) || isObject(raw.company) || isObject(raw.preferences)) {
    return deepMerge(DEFAULT_PROFILE, raw);
  }

  // Legacy flat format (from userProfileStore.js)
  const jurisdiction = raw.jurisdictionCity || raw.jurisdiction || DEFAULT_PROFILE.company.jurisdiction;
  return deepMerge(DEFAULT_PROFILE, {
    personal: {
      fullName: raw.fullName || "",
      email: raw.email || "",
      phone: raw.phone || "",
      address: raw.address || "",
    },
    company: {
      companyName: raw.companyName || "",
      companyType: raw.companyType || DEFAULT_PROFILE.company.companyType,
      gstin: raw.gstin || "",
      pan: raw.pan || "",
      businessAddress: raw.companyAddress || "",
      jurisdiction,
    },
    preferences: {
      defaultTemplate: raw.defaultTemplate || DEFAULT_PROFILE.preferences.defaultTemplate,
      defaultJurisdiction: raw.defaultJurisdiction || jurisdiction,
      autoSaveVersions:
        typeof raw.autoSaveVersions === "boolean"
          ? raw.autoSaveVersions
          : DEFAULT_PROFILE.preferences.autoSaveVersions,
    },
  });
}

function toFlatProfile(profile) {
  return {
    fullName: profile.personal?.fullName || "",
    email: profile.personal?.email || "",
    phone: profile.personal?.phone || "",
    address: profile.personal?.address || "",
    companyName: profile.company?.companyName || "",
    companyAddress: profile.company?.businessAddress || "",
    companyType: profile.company?.companyType || "",
    gstin: profile.company?.gstin || "",
    pan: profile.company?.pan || "",
    jurisdictionCity: profile.company?.jurisdiction || "",
    autoSaveVersions: !!profile.preferences?.autoSaveVersions,
    defaultTemplate: profile.preferences?.defaultTemplate || "",
    defaultJurisdiction: profile.preferences?.defaultJurisdiction || "",
  };
}
