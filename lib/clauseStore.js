/**
 * clauseStore.js — Smart Clause Library Storage for DocFlow AI
 *
 * Manages reusable legal clauses using localStorage.
 * Includes a set of standard default clauses.
 */

const STORAGE_KEY = "docflow_clauses";

const DEFAULT_CLAUSES = [
  {
    id: "clause_gov_law_ind",
    title: "Governing Law & Jurisdiction (India)",
    category: "Dispute Resolution",
    text: "This Agreement shall be governed by and construed in accordance with the laws of India. Any disputes arising out of or in connection with this Agreement shall be subject to the exclusive jurisdiction of the courts located in [JURISDICTION].",
  },
  {
    id: "clause_confidentiality_std",
    title: "Standard Confidentiality",
    category: "Confidentiality",
    text: "The Receiving Party agrees to hold all Confidential Information in strict confidence and not to disclose it to any third party without the prior written consent of the Disclosing Party, except as required by law.",
  },
  {
    id: "clause_severability",
    title: "Severability",
    category: "General",
    text: "If any provision of this Agreement is held to be invalid, illegal, or unenforceable, the remaining provisions shall continue in full force and effect as if such invalid, illegal, or unenforceable provision had never been included.",
  },
  {
    id: "clause_force_majeure",
    title: "Force Majeure",
    category: "Risk Allocation",
    text: "Neither party shall be liable for any failure or delay in performance under this Agreement (other than for delay in the payment of money due and payable hereunder) to the extent said failures or delays are proximately caused by causes beyond that party's reasonable control and occurring without its fault or negligence.",
  },
  {
    id: "clause_entire_agreement",
    title: "Entire Agreement",
    category: "General",
    text: "This Agreement constitutes the entire agreement between the parties with respect to the subject matter hereof and supersedes all prior and contemporaneous communications, understandings, and agreements, whether oral or written.",
  },
  {
    id: "clause_indemnification",
    title: "Basic Indemnification",
    category: "Risk Allocation",
    text: "Each party agrees to indemnify, defend, and hold harmless the other party from and against any and all claims, damages, liabilities, costs, and expenses arising out of or related to any breach of this Agreement by the indemnifying party.",
  }
];

/** Retrieve all clauses (custom + defaults if none exist) */
export function getClauses() {
  if (typeof window === "undefined") return DEFAULT_CLAUSES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Initialize with defaults if empty
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_CLAUSES));
      return DEFAULT_CLAUSES;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_CLAUSES;
  }
}

/** Save a new custom clause */
export function saveClause(title, text, category = "Custom") {
  const clauses = getClauses();
  const newClause = {
    id: `clause_${Date.now()}`,
    title,
    text,
    category,
    isCustom: true, // Identify user-added clauses
  };
  clauses.push(newClause);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clauses));
  return clauses;
}

/** Delete a custom clause */
export function deleteClause(id) {
  const clauses = getClauses();
  const filtered = clauses.filter((c) => c.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return filtered;
}
