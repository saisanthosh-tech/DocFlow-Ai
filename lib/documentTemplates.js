/**
 * documentTemplates.js — Document templates for quick start
 */

export const DOCUMENT_TEMPLATES = {
  nda_standard: {
    id: "nda_standard",
    title: "Standard NDA",
    category: "NDA",
    description: "Mutual non-disclosure agreement",
    html: `<h2>NON-DISCLOSURE AGREEMENT</h2>
<p>This Non-Disclosure Agreement ("Agreement") is entered into as of <strong>[EFFECTIVE_DATE]</strong> between:</p>

<h3>PARTIES</h3>
<p><strong>Party A:</strong> [PARTY_A_NAME]<br>
<strong>Party B:</strong> [PARTY_B_NAME]<br>
<strong>Jurisdiction:</strong> [JURISDICTION]</p>

<h3>DEFINITIONS</h3>
<p><strong>Confidential Information</strong> means all information, technical data, trade secrets, and business information disclosed by one party to the other, whether in written, oral, electronic, or visual form.</p>

<h3>OBLIGATIONS OF RECEIVING PARTY</h3>
<ul>
<li>Maintain the confidentiality of all disclosed information</li>
<li>Limit access to employees with a legitimate business need</li>
<li>Protect the information using reasonable security measures</li>
<li>Not disclose to third parties without written consent</li>
</ul>

<h3>TERM AND DURATION</h3>
<p>This Agreement shall commence on the Effective Date and continue for <strong>[CONFIDENTIALITY_PERIOD]</strong> from the date of disclosure.</p>

<h3>GOVERNING LAW</h3>
<p>This Agreement shall be governed by and construed in accordance with the laws of <strong>[JURISDICTION]</strong>, without regard to conflicts of law. Both parties agree to submit to the exclusive jurisdiction of courts in <strong>[JURISDICTION]</strong>.</p>

<h3>EXECUTION</h3>
<p>IN WITNESS WHEREOF, the parties have executed this Agreement as of the Effective Date.</p>`,
    requiredFields: ["party_a_name", "party_b_name", "effective_date", "confidentiality_period", "jurisdiction"]
  },

  service_agreement: {
    id: "service_agreement",
    title: "Service Agreement",
    category: "Service Agreement",
    description: "Professional service agreement with GST compliance",
    html: `<h2>SERVICE AGREEMENT</h2>
<p>This Service Agreement ("Agreement") is entered into as of <strong>[EFFECTIVE_DATE]</strong> between:</p>

<h3>PARTIES</h3>
<p><strong>Service Provider:</strong> [PROVIDER_NAME] (GSTIN: [GSTIN])<br>
<strong>Client:</strong> [CLIENT_NAME]<br>
<strong>Jurisdiction:</strong> [JURISDICTION]</p>

<h3>SCOPE OF SERVICES</h3>
<p>[SERVICE_DESCRIPTION]</p>

<h3>COMPENSATION</h3>
<p><strong>Service Fee:</strong> ₹[AMOUNT] (Excluding GST at applicable rate)<br>
<strong>Payment Terms:</strong> [PAYMENT_TERMS]</p>

<h3>TERM AND TERMINATION</h3>
<p>This Agreement shall commence on [START_DATE] and continue until [END_DATE]. Either party may terminate with [NOTICE_PERIOD] days written notice.</p>

<h3>CONFIDENTIALITY</h3>
<p>Both parties agree to maintain confidentiality of any proprietary information shared during service delivery.</p>

<h3>GOVERNING LAW</h3>
<p>This Agreement shall be governed by the laws of <strong>[JURISDICTION]</strong>. Both parties agree to arbitration under the Arbitration & Conciliation Act, 1996.</p>`,
    requiredFields: ["provider_name", "gstin", "client_name", "service_description", "amount", "jurisdiction"]
  },

  employment_contract: {
    id: "employment_contract",
    title: "Employment Contract",
    category: "Employment",
    description: "Full-time employment agreement with TDS reference",
    html: `<h2>EMPLOYMENT AGREEMENT</h2>
<p>This Employment Agreement ("Agreement") is made as of <strong>[EFFECTIVE_DATE]</strong> between:</p>

<h3>PARTIES</h3>
<p><strong>Employer:</strong> [COMPANY_NAME] (PAN: [PAN])<br>
<strong>Employee:</strong> [EMPLOYEE_NAME]<br>
<strong>Jurisdiction:</strong> [JURISDICTION]</p>

<h3>POSITION AND DUTIES</h3>
<p><strong>Position:</strong> [DESIGNATION]<br>
<strong>Department:</strong> [DEPARTMENT]<br>
<strong>Reporting To:</strong> [REPORTING_MANAGER]</p>

<h3>COMPENSATION</h3>
<p><strong>Annual Salary:</strong> ₹[SALARY]<br>
<strong>TDS Treatment:</strong> As per Income Tax Act, 1961, Section 192<br>
<strong>Payment Frequency:</strong> Monthly on the last working day</p>

<h3>TERM OF EMPLOYMENT</h3>
<p><strong>Start Date:</strong> [START_DATE]<br>
<strong>Probation Period:</strong> [PROBATION_PERIOD] months<br>
<strong>Notice Period:</strong> [NOTICE_PERIOD] days (either party)</p>

<h3>CONFIDENTIALITY</h3>
<p>The Employee agrees to maintain strict confidentiality of all company proprietary information, trade secrets, and business data.</p>

<h3>TERMINATION</h3>
<p>Employment may be terminated by either party with [NOTICE_PERIOD] days written notice. Summary termination is permitted for gross misconduct.</p>

<h3>GOVERNING LAW</h3>
<p>This Agreement shall be governed by the laws of <strong>[JURISDICTION]</strong> and applicable labor laws of India.</p>`,
    requiredFields: ["company_name", "employee_name", "designation", "salary", "probation_period", "jurisdiction"]
  }
};

export function getTemplateWithData(templateId, data = {}) {
  const template = DOCUMENT_TEMPLATES[templateId];
  if (!template) return null;

  let html = template.html;
  Object.entries(data).forEach(([key, value]) => {
    const placeholder = `[${key.toUpperCase()}]`;
    html = html.replace(new RegExp(placeholder, 'g'), value || placeholder);
  });

  return { ...template, html, filledData: data };
}

export function getAllTemplates() {
  return Object.values(DOCUMENT_TEMPLATES).map(t => ({
    id: t.id,
    title: t.title,
    category: t.category,
    description: t.description
  }));
}
