/**
 * clauseLibrary.js — Common legal clauses and phrases
 */

export const CLAUSE_LIBRARY = {
  confidentiality: [
    {
      title: "Standard Confidentiality Clause",
      text: "The Receiving Party agrees to maintain strict confidentiality of all Confidential Information and shall not disclose it to any third party without the prior written consent of the Disclosing Party.",
      category: "Confidentiality"
    },
    {
      title: "Mutual Confidentiality",
      text: "Both parties agree to maintain the confidential nature of all disclosed information and to protect such information using reasonable measures. Unauthorized disclosure shall result in immediate termination of this Agreement.",
      category: "Confidentiality"
    }
  ],
  termination: [
    {
      title: "Termination for Convenience",
      text: "Either party may terminate this Agreement at any time by providing [30/60/90] days written notice to the other party. Upon termination, all obligations shall cease except those expressly stated to survive termination.",
      category: "Termination"
    },
    {
      title: "Termination for Cause",
      text: "This Agreement may be terminated immediately without notice if either party: (a) materially breaches any provision; (b) engages in illegal activities; or (c) becomes insolvent.",
      category: "Termination"
    }
  ],
  liability: [
    {
      title: "Limitation of Liability",
      text: "IN NO EVENT SHALL EITHER PARTY BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.",
      category: "Liability"
    },
    {
      title: "Indemnification",
      text: "Each party shall indemnify and hold harmless the other party from any claims, damages, or costs arising out of its breach of this Agreement or violation of applicable law.",
      category: "Liability"
    }
  ],
  jurisdiction: [
    {
      title: "Delhi Jurisdiction",
      text: "This Agreement shall be governed by and construed in accordance with the laws of India applicable in Delhi, without regard to its conflict of law provisions. The parties irrevocably submit to the exclusive jurisdiction of the courts located in New Delhi.",
      category: "Jurisdiction"
    },
    {
      title: "Mumbai Jurisdiction",
      text: "This Agreement shall be governed by the laws of India as applicable in Maharashtra. Both parties irrevocably consent to the jurisdiction of the courts in Mumbai.",
      category: "Jurisdiction"
    },
    {
      title: "Arbitration Clause",
      text: "Any dispute arising out of or in connection with this Agreement shall be resolved through arbitration in accordance with the Arbitration & Conciliation Act, 1996. The arbitration shall be conducted by a single arbitrator in English language.",
      category: "Jurisdiction"
    }
  ],
  payment: [
    {
      title: "Payment Terms - Net 30",
      text: "Invoices shall be paid within 30 days of invoice date. Payment shall be made via bank transfer to the designated account. A late payment fee of 1.5% per month shall apply to overdue amounts.",
      category: "Payment"
    },
    {
      title: "GST Treatment",
      text: "All fees mentioned above are exclusive of Goods and Services Tax (GST) applicable at the current rate. The Service Provider shall issue a tax invoice, and the Client shall pay GST in addition to the service fees.",
      category: "Payment"
    }
  ],
  force_majeure: [
    {
      title: "Force Majeure Clause",
      text: "Neither party shall be liable for any failure or delay in performance under this Agreement due to causes beyond its reasonable control, including but not limited to acts of God, war, terrorism, pandemic, government action, or natural disasters.",
      category: "Force Majeure"
    }
  ]
};

export function getClausesByCategory(category) {
  if (!category) {
    return Object.values(CLAUSE_LIBRARY).flat();
  }
  return CLAUSE_LIBRARY[category] || [];
}

export function getAllCategories() {
  return Object.keys(CLAUSE_LIBRARY);
}

export function searchClauses(query) {
  const lowerQuery = query.toLowerCase();
  const results = [];
  
  Object.values(CLAUSE_LIBRARY).forEach(clauses => {
    clauses.forEach(clause => {
      if (clause.title.toLowerCase().includes(lowerQuery) || 
          clause.text.toLowerCase().includes(lowerQuery)) {
        results.push(clause);
      }
    });
  });

  return results;
}
