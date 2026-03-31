/**
 * templates.js — Centralized Template Registry for DocFlow AI
 * 
 * 15+ pre-built templates across Legal, Business, and Communication categories.
 * Each template includes HTML content and fields for AI elicitation.
 */

// ─── Template Categories ────────────────────────────────────────────
export const TEMPLATE_CATEGORIES = [
  { id: "all", label: "All Templates", icon: "📋" },
  { id: "legal", label: "Legal", icon: "⚖️" },
  { id: "business", label: "Business", icon: "💼" },
  { id: "communication", label: "Communication", icon: "✉️" },
  { id: "hr", label: "HR & Employment", icon: "👥" },
  { id: "finance", label: "Finance", icon: "💰" },
];

// ─── Templates ──────────────────────────────────────────────────────
export const TEMPLATES = [
  // ═══ LEGAL ═══
  {
    id: "nda",
    name: "Non-Disclosure Agreement",
    category: "legal",
    icon: "🔒",
    description: "Mutual or one-way NDA with India-specific confidentiality clauses, BNS references, and jurisdiction.",
    tags: ["nda", "confidentiality", "contract"],
    fields: [
      { id: "party_a_name", label: "Disclosing Party Name" },
      { id: "party_a_address", label: "Disclosing Party Address" },
      { id: "party_b_name", label: "Receiving Party Name" },
      { id: "party_b_address", label: "Receiving Party Address" },
      { id: "effective_date", label: "Effective Date", type: "date" },
      { id: "purpose_of_disclosure", label: "Purpose of Disclosure" },
      { id: "confidentiality_period", label: "Confidentiality Period (e.g., 2 years)" },
      { id: "jurisdiction", label: "Jurisdiction City (e.g., Mumbai)" },
    ],
    html: `<h2>Non-Disclosure Agreement</h2>
<p>This Non-Disclosure Agreement ("Agreement") is entered into as of <strong>[EFFECTIVE DATE]</strong>, by and between:</p>
<p><strong>Disclosing Party:</strong> [PARTY A NAME], having its registered office at [PARTY A ADDRESS]</p>
<p><strong>Receiving Party:</strong> [PARTY B NAME], having its registered office at [PARTY B ADDRESS]</p>
<p><strong>Purpose:</strong> The parties are evaluating and discussing <strong>[PURPOSE OF DISCLOSURE]</strong>.</p>
<h3>1. Definition of Confidential Information</h3>
<p>For purposes of this Agreement, "Confidential Information" shall include all information or data disclosed by the Disclosing Party to the Receiving Party, whether orally, in writing, or electronically, that is designated as confidential or that reasonably should be understood to be confidential.</p>
<h3>2. Obligations of Receiving Party</h3>
<p>The Receiving Party agrees to: (a) hold all Confidential Information in strict confidence; (b) not disclose such information to any third party without prior written consent; (c) use the information solely for the purpose of evaluating the business relationship.</p>
<h3>3. Exclusions</h3>
<p>Confidential Information does not include information that: (a) is or becomes publicly available through no fault of the Receiving Party; (b) was known prior to disclosure; (c) is independently developed without use of the Confidential Information.</p>
<h3>4. Term</h3>
<p>This Agreement shall remain in effect for a period of <strong>[CONFIDENTIALITY PERIOD]</strong> from the date of execution.</p>
<h3>5. Remedies</h3>
<p>The Receiving Party acknowledges that breach may cause irreparable harm. The Disclosing Party shall be entitled to seek injunctive relief in addition to any other remedies available under law, including under Section 316, Bharatiya Nyaya Sanhita (BNS), 2023.</p>
<h3>6. Governing Law</h3>
<p>This Agreement shall be governed by the laws of India, subject to the exclusive jurisdiction of courts in <strong>[JURISDICTION]</strong>.</p>
<h3>7. Data Protection</h3>
<p>Both parties agree to comply with the Digital Personal Data Protection (DPDP) Act, 2023, including obtaining necessary consent under Section 4 for processing any personal data exchanged under this Agreement.</p>
<h3>8. Execution & Signatures</h3>
<p>IN WITNESS WHEREOF, the parties have executed this Agreement on the date first written above.</p>
<p><strong>Disclosing Party:</strong> [PARTY A NAME]</p>
<p>Authorized Signatory: ____________________</p>
<p>Name: ____________________</p>
<p>Date: ____________________</p>
<p><strong>Receiving Party:</strong> [PARTY B NAME]</p>
<p>Authorized Signatory: ____________________</p>
<p>Name: ____________________</p>
<p>Date: ____________________</p>`,
  },
  {
    id: "service-agreement",
    name: "Service Agreement",
    category: "legal",
    icon: "📝",
    description: "Comprehensive service contract with GST, payment terms, SLA, and Indian jurisdiction.",
    tags: ["service", "contract", "consulting"],
    fields: [
      { id: "provider_name", label: "Service Provider Name" },
      { id: "client_name", label: "Client Name" },
      { id: "provider_gstin", label: "Provider GSTIN" },
      { id: "client_gstin", label: "Client GSTIN" },
      { id: "service_description", label: "Description of Services" },
      { id: "amount", label: "Service Fee (₹)", type: "number" },
      { id: "start_date", label: "Start Date", type: "date" },
      { id: "end_date", label: "End Date", type: "date" },
      { id: "jurisdiction", label: "Jurisdiction City" },
    ],
    html: `<h2>Service Agreement</h2>
<p>This Service Agreement ("Agreement") is made effective as of <strong>[START DATE]</strong>, by and between:</p>
<p><strong>Service Provider:</strong> [PROVIDER NAME], GSTIN: [PROVIDER GSTIN]</p>
<p><strong>Client:</strong> [CLIENT NAME], GSTIN: [CLIENT GSTIN]</p>
<h3>1. Scope of Services</h3>
<p>The Service Provider agrees to perform the following services: <strong>[SERVICE DESCRIPTION]</strong></p>
<h3>2. Compensation</h3>
<p>The Client shall pay the Service Provider ₹<strong>[AMOUNT]</strong> (inclusive of applicable GST as per CGST Act, 2017) as per the payment schedule outlined below.</p>
<ul><li>50% upon signing of the Agreement</li><li>50% upon completion of deliverables</li></ul>
<h3>3. Term & Termination</h3>
<p>This Agreement commences on [START DATE] and shall continue until [END DATE], unless terminated earlier by either party with 30 days written notice.</p>
<h3>4. Intellectual Property</h3>
<p>All intellectual property created during the engagement shall vest with the Client upon full payment, in accordance with the Copyright Act, 1957.</p>
<h3>5. Confidentiality</h3>
<p>Both parties agree to maintain confidentiality of proprietary information exchanged during the course of this Agreement.</p>
<h3>6. Governing Law</h3>
<p>This Agreement shall be governed by the laws of India, with disputes subject to the exclusive jurisdiction of courts in <strong>[JURISDICTION]</strong>.</p>
<h3>7. Execution & Signatures</h3>
<p>IN WITNESS WHEREOF, the parties have executed this Agreement on the date first written above.</p>
<p><strong>Service Provider:</strong> [PROVIDER NAME]</p>
<p>Authorized Signatory: ____________________</p>
<p>Name: ____________________</p>
<p>Date: ____________________</p>
<p><strong>Client:</strong> [CLIENT NAME]</p>
<p>Authorized Signatory: ____________________</p>
<p>Name: ____________________</p>
<p>Date: ____________________</p>`,
  },
  {
    id: "rental-agreement",
    name: "Rental / Lease Agreement",
    category: "legal",
    icon: "🏠",
    description: "Residential or commercial rental agreement with stamp duty references and Indian tenancy law.",
    tags: ["rental", "lease", "property", "tenancy"],
    fields: [
      { id: "landlord_name", label: "Landlord Name" },
      { id: "tenant_name", label: "Tenant Name" },
      { id: "property_address", label: "Property Address" },
      { id: "monthly_rent", label: "Monthly Rent (₹)", type: "number" },
      { id: "security_deposit", label: "Security Deposit (₹)", type: "number" },
      { id: "lease_start", label: "Lease Start Date", type: "date" },
      { id: "lease_duration", label: "Lease Duration (e.g., 11 months)" },
      { id: "jurisdiction", label: "Jurisdiction City" },
    ],
    html: `<h2>Rental / Lease Agreement</h2>
<p>This Rental Agreement is executed on <strong>[LEASE START]</strong>, by and between:</p>
<p><strong>Landlord:</strong> [LANDLORD NAME] (hereinafter referred to as "Lessor")</p>
<p><strong>Tenant:</strong> [TENANT NAME] (hereinafter referred to as "Lessee")</p>
<h3>1. Property Description</h3>
<p>The Lessor hereby agrees to let out and the Lessee agrees to take on rent the premises situated at: <strong>[PROPERTY ADDRESS]</strong></p>
<h3>2. Term</h3>
<p>The lease shall be for a period of <strong>[LEASE DURATION]</strong> commencing from [LEASE START].</p>
<h3>3. Rent</h3>
<p>The Lessee shall pay a monthly rent of ₹<strong>[MONTHLY RENT]</strong>, payable on or before the 5th of each calendar month.</p>
<h3>4. Security Deposit</h3>
<p>The Lessee shall pay a refundable security deposit of ₹<strong>[SECURITY DEPOSIT]</strong>, to be returned upon vacating the premises in good condition.</p>
<h3>5. Maintenance</h3>
<p>Minor repairs and day-to-day maintenance shall be the responsibility of the Lessee. Structural repairs shall be borne by the Lessor.</p>
<h3>6. Termination</h3>
<p>Either party may terminate this Agreement by providing two months' written notice to the other party.</p>
<h3>7. Registration & Stamp Duty</h3>
<p>This Agreement shall be executed on appropriate stamp paper as required under the Indian Stamp Act, 1899, and the Registration Act, 1908 (if lease exceeds 11 months).</p>
<h3>8. Governing Law</h3>
<p>This Agreement shall be governed by the Transfer of Property Act, 1882, and applicable state tenancy laws, subject to the jurisdiction of courts in <strong>[JURISDICTION]</strong>.</p>
<h3>9. Signatures</h3>
<p>IN WITNESS WHEREOF, both parties have signed this Agreement.</p>
<p><strong>Lessor (Landlord):</strong> [LANDLORD NAME]</p>
<p>Signature: ____________________</p>
<p>Date: ____________________</p>
<p><strong>Lessee (Tenant):</strong> [TENANT NAME]</p>
<p>Signature: ____________________</p>
<p>Date: ____________________</p>
<p><strong>Witness 1:</strong> ____________________</p>
<p><strong>Witness 2:</strong> ____________________</p>`,
  },
  {
    id: "power-of-attorney",
    name: "Power of Attorney",
    category: "legal",
    icon: "🖊️",
    description: "General or special power of attorney with scope definition and Indian legal references.",
    tags: ["poa", "power of attorney", "authorization"],
    fields: [
      { id: "principal_name", label: "Principal (Grantor) Name" },
      { id: "agent_name", label: "Agent (Attorney) Name" },
      { id: "purpose", label: "Purpose / Scope of Authority" },
      { id: "effective_date", label: "Effective Date", type: "date" },
      { id: "jurisdiction", label: "Jurisdiction City" },
    ],
    html: `<h2>Power of Attorney</h2>
<p>This Power of Attorney is executed on <strong>[EFFECTIVE DATE]</strong></p>
<p><strong>By:</strong> [PRINCIPAL NAME] (hereinafter referred to as the "Principal")</p>
<p><strong>In favour of:</strong> [AGENT NAME] (hereinafter referred to as the "Attorney")</p>
<h3>1. Grant of Authority</h3>
<p>The Principal hereby appoints the Attorney as their true and lawful agent with authority to act on behalf of the Principal for the following purpose: <strong>[PURPOSE]</strong></p>
<h3>2. Scope of Powers</h3>
<ul>
<li>Execute and sign documents on behalf of the Principal</li>
<li>Represent the Principal before government authorities and courts</li>
<li>Manage and administer specified affairs as described above</li>
</ul>
<h3>3. Duration</h3>
<p>This Power of Attorney shall remain in force until revoked in writing by the Principal or upon completion of the specified purpose.</p>
<h3>4. Revocation</h3>
<p>The Principal reserves the right to revoke this Power of Attorney at any time by written notice to the Attorney.</p>
<h3>5. Governing Law</h3>
<p>This Power of Attorney is governed by the Powers of Attorney Act, 1882, and the Indian Contract Act, 1872. Subject to the jurisdiction of courts in <strong>[JURISDICTION]</strong>.</p>
<h3>6. Execution & Signatures</h3>
<p>IN WITNESS WHEREOF, the Principal has executed this Power of Attorney in the presence of witnesses.</p>
<p><strong>Principal:</strong> [PRINCIPAL NAME]</p>
<p>Signature: ____________________</p>
<p>Date: ____________________</p>
<p><strong>Attorney:</strong> [AGENT NAME]</p>
<p>Signature (Acceptance): ____________________</p>
<p>Date: ____________________</p>
<p><strong>Witness 1:</strong> ____________________</p>
<p><strong>Witness 2:</strong> ____________________</p>`,
  },
  {
    id: "partnership-deed",
    name: "Partnership Deed",
    category: "legal",
    icon: "🤝",
    description: "Partnership formation deed with profit-sharing, duties, and Indian Partnership Act references.",
    tags: ["partnership", "deed", "business formation"],
    fields: [
      { id: "partner_a_name", label: "First Partner Name" },
      { id: "partner_b_name", label: "Second Partner Name" },
      { id: "firm_name", label: "Firm / Partnership Name" },
      { id: "business_nature", label: "Nature of Business" },
      { id: "capital_contribution", label: "Total Capital Contribution (₹)", type: "number" },
      { id: "profit_ratio", label: "Profit Sharing Ratio (e.g., 50:50)" },
      { id: "effective_date", label: "Effective Date", type: "date" },
      { id: "jurisdiction", label: "Jurisdiction City" },
    ],
    html: `<h2>Partnership Deed</h2>
<p>This Partnership Deed is entered into on <strong>[EFFECTIVE DATE]</strong>, by and between:</p>
<p><strong>First Partner:</strong> [PARTNER A NAME]</p>
<p><strong>Second Partner:</strong> [PARTNER B NAME]</p>
<h3>1. Name of Firm</h3>
<p>The partnership shall carry on business under the name and style of "<strong>[FIRM NAME]</strong>".</p>
<h3>2. Nature of Business</h3>
<p>The firm shall engage in: <strong>[BUSINESS NATURE]</strong></p>
<h3>3. Capital Contribution</h3>
<p>The total capital of the firm shall be ₹<strong>[CAPITAL CONTRIBUTION]</strong>, contributed equally by the partners unless otherwise agreed.</p>
<h3>4. Profit and Loss Sharing</h3>
<p>Profits and losses shall be shared in the ratio of <strong>[PROFIT RATIO]</strong>.</p>
<h3>5. Duties and Obligations</h3>
<p>Each partner shall devote their full time and attention to the business and act in good faith toward the other partner(s).</p>
<h3>6. Banking</h3>
<p>The firm shall maintain a joint bank account. Withdrawals above ₹50,000 shall require joint signatures.</p>
<h3>7. Dissolution</h3>
<p>The partnership may be dissolved by mutual consent or as per the provisions of the Indian Partnership Act, 1932.</p>
<h3>8. Governing Law</h3>
<p>This Deed is governed by the Indian Partnership Act, 1932, subject to the jurisdiction of courts in <strong>[JURISDICTION]</strong>.</p>
<h3>9. Signatures</h3>
<p>IN WITNESS WHEREOF, the partners have signed this Deed on the date mentioned above.</p>
<p><strong>First Partner:</strong> [PARTNER A NAME]</p>
<p>Signature: ____________________</p>
<p>Date: ____________________</p>
<p><strong>Second Partner:</strong> [PARTNER B NAME]</p>
<p>Signature: ____________________</p>
<p>Date: ____________________</p>
<p><strong>Witness 1:</strong> ____________________</p>
<p><strong>Witness 2:</strong> ____________________</p>`,
  },

  // ═══ HR & EMPLOYMENT ═══
  {
    id: "employment-agreement",
    name: "Employment Agreement",
    category: "hr",
    icon: "👔",
    description: "Comprehensive employment contract with TDS, PF, and Indian labor law compliance.",
    tags: ["employment", "offer", "hiring", "hr"],
    fields: [
      { id: "company_name", label: "Company Name" },
      { id: "employee_name", label: "Employee Name" },
      { id: "designation", label: "Designation / Role" },
      { id: "salary", label: "Monthly Gross Salary (₹)", type: "number" },
      { id: "start_date", label: "Joining Date", type: "date" },
      { id: "probation_period", label: "Probation Period (e.g., 6 months)" },
      { id: "notice_period", label: "Notice Period (e.g., 30 days)" },
      { id: "jurisdiction", label: "Jurisdiction City" },
    ],
    html: `<h2>Employment Agreement</h2>
<p>This Employment Agreement ("Agreement") is entered into on <strong>[START DATE]</strong>, by and between:</p>
<p><strong>Employer:</strong> [COMPANY NAME]</p>
<p><strong>Employee:</strong> [EMPLOYEE NAME]</p>
<h3>1. Position & Duties</h3>
<p>The Employee shall serve as <strong>[DESIGNATION]</strong> and perform duties as assigned by the Employer.</p>
<h3>2. Compensation</h3>
<p>The Employee shall receive a monthly gross salary of ₹<strong>[SALARY]</strong>, subject to applicable TDS deductions under Section 192, Income Tax Act, 1961. The salary includes applicable PF contributions as per the Employees' Provident Fund Act, 1952.</p>
<h3>3. Probation</h3>
<p>The Employee shall be on probation for <strong>[PROBATION PERIOD]</strong> from the date of joining. During probation, either party may terminate with 15 days' notice.</p>
<h3>4. Working Hours</h3>
<p>Standard working hours shall be 9 hours per day, 5 days a week, in compliance with applicable state Shops and Establishments Act.</p>
<h3>5. Confidentiality</h3>
<p>The Employee shall maintain strict confidentiality regarding all proprietary information encountered during the course of employment, both during and after the term of employment.</p>
<h3>6. Termination</h3>
<p>After probation, either party may terminate this Agreement with <strong>[NOTICE PERIOD]</strong> written notice, subject to applicable provisions under the Industrial Disputes Act, 1947.</p>
<h3>7. Governing Law</h3>
<p>This Agreement shall be governed by the laws of India, subject to the jurisdiction of courts in <strong>[JURISDICTION]</strong>.</p>`,
  },
  {
    id: "offer-letter",
    name: "Offer Letter",
    category: "hr",
    icon: "📨",
    description: "Professional job offer letter with compensation details and joining instructions.",
    tags: ["offer letter", "hiring", "recruitment"],
    fields: [
      { id: "company_name", label: "Company Name" },
      { id: "candidate_name", label: "Candidate Name" },
      { id: "designation", label: "Designation" },
      { id: "salary", label: "Annual CTC (₹)", type: "number" },
      { id: "joining_date", label: "Expected Joining Date", type: "date" },
      { id: "reporting_manager", label: "Reporting Manager Name" },
      { id: "office_location", label: "Office Location" },
      { id: "hr_manager_name", label: "HR Manager Name" },
    ],
    html: `<h2>Offer Letter</h2>
<p>Date: <strong>[JOINING DATE]</strong></p>
<p>Dear <strong>[CANDIDATE NAME]</strong>,</p>
<p>We are pleased to extend this offer of employment for the position of <strong>[DESIGNATION]</strong> at <strong>[COMPANY NAME]</strong>.</p>
<h3>Compensation</h3>
<p>Your annual Cost to Company (CTC) will be ₹<strong>[SALARY]</strong>, subject to applicable tax deductions.</p>
<h3>Joining Details</h3>
<ul>
<li><strong>Expected Joining Date:</strong> [JOINING DATE]</li>
<li><strong>Reporting To:</strong> [REPORTING MANAGER]</li>
<li><strong>Location:</strong> [OFFICE LOCATION]</li>
</ul>
<h3>Documents Required</h3>
<ul>
<li>PAN Card and Aadhaar Card copies</li>
<li>Educational certificates (originals for verification)</li>
<li>Previous employer relieving letter</li>
<li>Passport-size photographs (2 nos.)</li>
</ul>
<p>Please confirm your acceptance by signing and returning this letter within 7 days.</p>
<p>We look forward to welcoming you to the team!</p>
<p>Warm regards,<br/>[HR MANAGER NAME]<br/>[COMPANY NAME]</p>`,
  },

  // ═══ BUSINESS ═══
  {
    id: "project-proposal",
    name: "Project Proposal",
    category: "business",
    icon: "🎯",
    description: "Professional project proposal with objectives, timeline, budget, and deliverables.",
    tags: ["proposal", "project", "plan"],
    fields: [
      { id: "project_title", label: "Project Title" },
      { id: "company_name", label: "Company / Team Name" },
      { id: "client_name", label: "Client / Stakeholder Name" },
      { id: "budget", label: "Estimated Budget (₹)", type: "number" },
      { id: "timeline", label: "Timeline (e.g., 3 months)" },
      { id: "prepared_by", label: "Prepared By" },
      { id: "date", label: "Date", type: "date" },
      { id: "objective_1", label: "Objective 1" },
      { id: "objective_2", label: "Objective 2" },
      { id: "objective_3", label: "Objective 3" },
      { id: "phase_1_duration", label: "Phase 1 Duration" },
      { id: "phase_2_duration", label: "Phase 2 Duration" },
      { id: "phase_3_duration", label: "Phase 3 Duration" },
      { id: "deliverable_1", label: "Deliverable 1" },
      { id: "deliverable_2", label: "Deliverable 2" },
      { id: "deliverable_3", label: "Deliverable 3" },
    ],
    html: `<h2>Project Proposal</h2>
<p><strong>Project:</strong> [PROJECT TITLE]</p>
<p><strong>Prepared by:</strong> [PREPARED BY], [COMPANY NAME]</p>
<p><strong>For:</strong> [CLIENT NAME]</p>
<p><strong>Date:</strong> [DATE]</p>
<h3>1. Executive Summary</h3>
<p>This proposal outlines the plan for <strong>[PROJECT TITLE]</strong>, including objectives, scope, timeline, and budget.</p>
<h3>2. Objectives</h3>
<ul>
<li>[OBJECTIVE 1]</li>
<li>[OBJECTIVE 2]</li>
<li>[OBJECTIVE 3]</li>
</ul>
<h3>3. Scope of Work</h3>
<p>[Detailed description of what will be delivered]</p>
<h3>4. Timeline</h3>
<p>Estimated project duration: <strong>[TIMELINE]</strong></p>
<ul>
<li><strong>Phase 1:</strong> Planning & Research — [PHASE 1 DURATION]</li>
<li><strong>Phase 2:</strong> Development — [PHASE 2 DURATION]</li>
<li><strong>Phase 3:</strong> Testing & Delivery — [PHASE 3 DURATION]</li>
</ul>
<h3>5. Budget</h3>
<p>Estimated total budget: ₹<strong>[BUDGET]</strong> (exclusive of GST)</p>
<h3>6. Deliverables</h3>
<ul>
<li>[DELIVERABLE 1]</li>
<li>[DELIVERABLE 2]</li>
<li>[DELIVERABLE 3]</li>
</ul>
<h3>7. Terms</h3>
<p>Payment terms: 50% advance, 50% upon delivery. All amounts subject to applicable GST.</p>`,
  },
  {
    id: "weekly-report",
    name: "Weekly Status Report",
    category: "business",
    icon: "📊",
    description: "Structured weekly update with accomplishments, upcoming tasks, and blockers.",
    tags: ["report", "weekly", "status update"],
    fields: [
      { id: "author_name", label: "Your Name" },
      { id: "department", label: "Department / Team" },
      { id: "week_ending_date", label: "Week Ending Date", type: "date" },
      { id: "key_achievements", label: "Key Achievements This Week" },
      { id: "upcoming_tasks", label: "Upcoming Tasks Next Week" },
    ],
    html: `<h2>Weekly Status Report</h2>
<p><strong>Report Date:</strong> [WEEK ENDING DATE]</p>
<p><strong>Prepared by:</strong> [AUTHOR NAME]</p>
<p><strong>Department:</strong> [DEPARTMENT]</p>
<h3>1. Accomplishments This Week</h3>
<ul>
<li>[KEY ACHIEVEMENTS]</li>
</ul>
<h3>2. Upcoming Tasks</h3>
<ul>
<li>[UPCOMING TASKS]</li>
</ul>
<h3>3. Blockers & Risks</h3>
<ul>
<li>[List any blockers or risks]</li>
</ul>
<h3>4. Metrics</h3>
<p>[Key performance indicators or metrics for the week]</p>`,
  },
  {
    id: "business-plan",
    name: "Business Plan",
    category: "business",
    icon: "📈",
    description: "Comprehensive business plan with market analysis, revenue model, and financial projections.",
    tags: ["business plan", "startup", "strategy"],
    fields: [
      { id: "company_name", label: "Company Name" },
      { id: "founder_name", label: "Founder / CEO Name" },
      { id: "industry", label: "Industry / Sector" },
      { id: "target_market", label: "Target Market" },
      { id: "date", label: "Date", type: "date" },
      { id: "mission_statement", label: "Mission Statement" },
      { id: "estimated_market_size", label: "Estimated Market Size" },
      { id: "key_competitors", label: "Key Competitors" },
      { id: "revenue_year_1", label: "Revenue Projection Year 1 (₹)", type: "number" },
      { id: "revenue_year_2", label: "Revenue Projection Year 2 (₹)", type: "number" },
      { id: "revenue_year_3", label: "Revenue Projection Year 3 (₹)", type: "number" },
      { id: "funding_amount", label: "Funding Amount Sought (₹)", type: "number" },
      { id: "funding_round", label: "Funding Round (e.g., Seed, Series A)" },
      { id: "funding_purpose", label: "Funding Purpose" },
    ],
    html: `<h2>Business Plan</h2>
<p><strong>[COMPANY NAME]</strong></p>
<p>Prepared by: [FOUNDER NAME] | Date: [DATE]</p>
<h3>1. Executive Summary</h3>
<p>[COMPANY NAME] is a [INDUSTRY] company focused on serving [TARGET MARKET]. Our mission is to [MISSION STATEMENT].</p>
<h3>2. Problem Statement</h3>
<p>[Describe the problem your business solves]</p>
<h3>3. Solution</h3>
<p>[Describe your product or service]</p>
<h3>4. Market Analysis</h3>
<p><strong>Target Market:</strong> [TARGET MARKET]</p>
<p><strong>Market Size:</strong> [ESTIMATED MARKET SIZE]</p>
<p><strong>Competitors:</strong> [KEY COMPETITORS]</p>
<h3>5. Revenue Model</h3>
<p>[How the business will generate revenue]</p>
<h3>6. Financial Projections</h3>
<ul>
<li><strong>Year 1:</strong> ₹[REVENUE YEAR 1]</li>
<li><strong>Year 2:</strong> ₹[REVENUE YEAR 2]</li>
<li><strong>Year 3:</strong> ₹[REVENUE YEAR 3]</li>
</ul>
<h3>7. Team</h3>
<p>[Key team members and their roles]</p>
<h3>8. Funding Requirements</h3>
<p>Seeking ₹[FUNDING AMOUNT] in [FUNDING ROUND] funding for [FUNDING PURPOSE].</p>`,
  },
  {
    id: "executive-summary",
    name: "Executive Summary",
    category: "business",
    icon: "📋",
    description: "Concise executive summary for reports, presentations, or decision-making.",
    tags: ["summary", "executive", "brief"],
    fields: [
      { id: "title", label: "Summary Title" },
      { id: "author_name", label: "Prepared By" },
      { id: "date", label: "Date", type: "date" },
      { id: "summary_topic", label: "Topic / Subject" },
      { id: "highlight_1", label: "Key Highlight 1" },
      { id: "highlight_2", label: "Key Highlight 2" },
      { id: "highlight_3", label: "Key Highlight 3" },
      { id: "recommendation_1", label: "Recommendation 1" },
      { id: "recommendation_2", label: "Recommendation 2" },
    ],
    html: `<h2>Executive Summary</h2>
<p><strong>[TITLE]</strong></p>
<p>Prepared by: [AUTHOR NAME] | Date: [DATE]</p>
<h3>Overview</h3>
<p>[SUMMARY TOPIC] — [Provide a high-level overview]</p>
<h3>Key Highlights</h3>
<ul>
<li>[HIGHLIGHT 1]</li>
<li>[HIGHLIGHT 2]</li>
<li>[HIGHLIGHT 3]</li>
</ul>
<h3>Analysis</h3>
<p>[Detailed analysis of the topic]</p>
<h3>Recommendations</h3>
<ul>
<li>[RECOMMENDATION 1]</li>
<li>[RECOMMENDATION 2]</li>
</ul>
<h3>Next Steps</h3>
<p>[Outline the recommended next steps]</p>`,
  },

  // ═══ COMMUNICATION ═══
  {
    id: "professional-email",
    name: "Professional Email",
    category: "communication",
    icon: "📧",
    description: "Clean, professional email draft for business correspondence.",
    tags: ["email", "correspondence", "letter"],
    fields: [
      { id: "recipient_name", label: "Recipient Name" },
      { id: "sender_name", label: "Your Name" },
      { id: "sender_title", label: "Your Title / Position" },
      { id: "subject", label: "Email Subject" },
      { id: "key_points", label: "Key Points to Cover" },
    ],
    html: `<h2>Professional Email Draft</h2>
<p><strong>To:</strong> [RECIPIENT NAME]</p>
<p><strong>From:</strong> [SENDER NAME], [SENDER TITLE]</p>
<p><strong>Subject:</strong> [SUBJECT]</p>
<hr/>
<h3>Opening</h3>
<p>Dear [RECIPIENT NAME],</p>
<h3>Main Message</h3>
<p>[KEY POINTS]</p>
<h3>Closing</h3>
<p>Please let me know if you have any questions or need further clarification.</p>
<p>Best regards,<br/>[SENDER NAME]<br/>[SENDER TITLE]</p>`,
  },
  {
    id: "internal-memo",
    name: "Internal Memo",
    category: "communication",
    icon: "📌",
    description: "Formal internal memo for organizational announcements and directives.",
    tags: ["memo", "internal", "notice", "announcement"],
    fields: [
      { id: "from_name", label: "From (Your Name)" },
      { id: "to_name", label: "To (Recipients)" },
      { id: "subject", label: "Subject" },
      { id: "date", label: "Date", type: "date" },
      { id: "key_message", label: "Key Message" },
      { id: "action_1", label: "Action Item 1" },
      { id: "action_2", label: "Action Item 2" },
      { id: "due_date", label: "Action Items Due Date", type: "date" },
    ],
    html: `<h2>Internal Memo</h2>
<p><strong>Date:</strong> [DATE]</p>
<p><strong>To:</strong> [TO NAME]</p>
<p><strong>From:</strong> [FROM NAME]</p>
<p><strong>Subject:</strong> [SUBJECT]</p>
<hr/>
<h3>Purpose</h3>
<p>[KEY MESSAGE]</p>
<h3>Action Items</h3>
<ul>
<li>[ACTION 1]</li>
<li>[ACTION 2]</li>
</ul>
<h3>Timeline</h3>
<p>Please complete the above action items by [DUE DATE].</p>
<h3>Point of Contact</h3>
<p>Please direct any questions to [FROM NAME].</p>`,
  },
  {
    id: "meeting-minutes",
    name: "Meeting Minutes",
    category: "communication",
    icon: "📝",
    description: "Structured meeting minutes with attendees, discussion points, and action items.",
    tags: ["meeting", "minutes", "notes"],
    fields: [
      { id: "meeting_title", label: "Meeting Title" },
      { id: "date", label: "Meeting Date", type: "date" },
      { id: "attendees", label: "Attendees (comma-separated)" },
      { id: "organizer", label: "Meeting Organizer" },
      { id: "agenda_item_1", label: "Agenda Item 1" },
      { id: "agenda_item_2", label: "Agenda Item 2" },
      { id: "agenda_item_3", label: "Agenda Item 3" },
      { id: "action_item_1", label: "Action Item 1" },
      { id: "action_owner_1", label: "Action Item 1 Owner" },
      { id: "action_due_1", label: "Action Item 1 Due Date", type: "date" },
      { id: "action_item_2", label: "Action Item 2" },
      { id: "action_owner_2", label: "Action Item 2 Owner" },
      { id: "action_due_2", label: "Action Item 2 Due Date", type: "date" },
      { id: "next_meeting_date", label: "Next Meeting Date", type: "date" },
      { id: "next_meeting_time", label: "Next Meeting Time" },
      { id: "next_meeting_location", label: "Next Meeting Location" },
    ],
    html: `<h2>Meeting Minutes</h2>
<p><strong>Meeting:</strong> [MEETING TITLE]</p>
<p><strong>Date:</strong> [DATE]</p>
<p><strong>Organizer:</strong> [ORGANIZER]</p>
<p><strong>Attendees:</strong> [ATTENDEES]</p>
<h3>Agenda</h3>
<ul>
<li>[AGENDA ITEM 1]</li>
<li>[AGENDA ITEM 2]</li>
<li>[AGENDA ITEM 3]</li>
</ul>
<h3>Discussion Summary</h3>
<p>[Key discussion points and decisions made]</p>
<h3>Action Items</h3>
<ul>
<li>[ACTION ITEM 1] — Assigned to: [ACTION OWNER 1] — Due: [ACTION DUE 1]</li>
<li>[ACTION ITEM 2] — Assigned to: [ACTION OWNER 2] — Due: [ACTION DUE 2]</li>
</ul>
<h3>Next Meeting</h3>
<p>Date: [NEXT MEETING DATE] | Time: [NEXT MEETING TIME] | Location: [NEXT MEETING LOCATION]</p>`,
  },
  {
    id: "press-release",
    name: "Press Release",
    category: "communication",
    icon: "📰",
    description: "Professional press release for announcements, launches, and company milestones.",
    tags: ["press", "media", "announcement", "pr"],
    fields: [
      { id: "company_name", label: "Company Name" },
      { id: "headline", label: "Press Release Headline" },
      { id: "city", label: "City" },
      { id: "date", label: "Release Date", type: "date" },
      { id: "contact_name", label: "Media Contact Name" },
      { id: "contact_email", label: "Media Contact Email" },
      { id: "announcement_summary", label: "Announcement Summary" },
      { id: "spokesperson_name", label: "Spokesperson Name" },
      { id: "spokesperson_title", label: "Spokesperson Title" },
    ],
    html: `<h2>[HEADLINE]</h2>
<p><em>[CITY], [DATE]</em> — <strong>[COMPANY NAME]</strong> today announced [ANNOUNCEMENT SUMMARY].</p>
<h3>Details</h3>
<p>[Provide detailed information about the announcement, including context, significance, and key facts]</p>
<h3>Quote</h3>
<p>"[Insert quote from company spokesperson]," said [SPOKESPERSON NAME], [SPOKESPERSON TITLE] at [COMPANY NAME].</p>
<h3>About [COMPANY NAME]</h3>
<p>[Brief company description, mission, and key facts]</p>
<h3>Media Contact</h3>
<p>[CONTACT NAME]<br/>[CONTACT EMAIL]<br/>[COMPANY NAME]</p>`,
  },

  // ═══ FINANCE ═══
  {
    id: "invoice",
    name: "Tax Invoice",
    category: "finance",
    icon: "🧾",
    description: "GST-compliant tax invoice with proper HSN/SAC codes and tax breakdowns.",
    tags: ["invoice", "billing", "gst", "tax"],
    fields: [
      { id: "company_name", label: "Your Company Name" },
      { id: "company_gstin", label: "Your GSTIN" },
      { id: "client_name", label: "Client / Bill To Name" },
      { id: "client_gstin", label: "Client GSTIN" },
      { id: "invoice_number", label: "Invoice Number" },
      { id: "invoice_date", label: "Invoice Date", type: "date" },
      { id: "amount", label: "Base Amount (₹)", type: "number" },
      { id: "service_product_description", label: "Service/Product Description" },
      { id: "hsn_sac_code", label: "HSN/SAC Code" },
      { id: "cgst_amount", label: "CGST Amount (₹)", type: "number" },
      { id: "sgst_amount", label: "SGST Amount (₹)", type: "number" },
      { id: "total_amount", label: "Total Amount (₹)", type: "number" },
      { id: "bank_name", label: "Bank Name" },
      { id: "account_number", label: "Bank Account Number" },
      { id: "ifsc_code", label: "IFSC Code" },
    ],
    html: `<h2>Tax Invoice</h2>
<p><strong>Invoice No:</strong> [INVOICE NUMBER] | <strong>Date:</strong> [INVOICE DATE]</p>
<hr/>
<p><strong>From:</strong> [COMPANY NAME]<br/>GSTIN: [COMPANY GSTIN]</p>
<p><strong>Bill To:</strong> [CLIENT NAME]<br/>GSTIN: [CLIENT GSTIN]</p>
<hr/>
<h3>Particulars</h3>
<p><strong>Description:</strong> [SERVICE PRODUCT DESCRIPTION]</p>
<p><strong>HSN/SAC Code:</strong> [HSN SAC CODE]</p>
<p><strong>Base Amount:</strong> ₹[AMOUNT]</p>
<p><strong>CGST (9%):</strong> ₹[CGST AMOUNT]</p>
<p><strong>SGST (9%):</strong> ₹[SGST AMOUNT]</p>
<p><strong>Total (incl. GST):</strong> ₹[TOTAL AMOUNT]</p>
<hr/>
<h3>Bank Details</h3>
<p><strong>Bank:</strong> [BANK NAME]</p>
<p><strong>A/C No:</strong> [ACCOUNT NUMBER]</p>
<p><strong>IFSC:</strong> [IFSC CODE]</p>
<hr/>
<p><em>This is a computer-generated invoice and is valid without signature as per the CGST Act, 2017.</em></p>`,
  },
  {
    id: "quotation",
    name: "Price Quotation",
    category: "finance",
    icon: "💵",
    description: "Professional price quotation with terms, validity, and GST breakdowns.",
    tags: ["quotation", "quote", "pricing", "estimate"],
    fields: [
      { id: "company_name", label: "Your Company Name" },
      { id: "client_name", label: "Client Name" },
      { id: "quotation_number", label: "Quotation Number" },
      { id: "date", label: "Date", type: "date" },
      { id: "validity", label: "Validity Period (e.g., 30 days)" },
      { id: "item_1_description", label: "Item 1 Description" },
      { id: "item_1_amount", label: "Item 1 Amount (₹)", type: "number" },
      { id: "item_2_description", label: "Item 2 Description" },
      { id: "item_2_amount", label: "Item 2 Amount (₹)", type: "number" },
      { id: "item_3_description", label: "Item 3 Description" },
      { id: "item_3_amount", label: "Item 3 Amount (₹)", type: "number" },
      { id: "subtotal", label: "Subtotal (₹)", type: "number" },
      { id: "gst_amount", label: "GST Amount (₹)", type: "number" },
      { id: "total_amount", label: "Grand Total (₹)", type: "number" },
      { id: "timeline", label: "Delivery Timeline" },
    ],
    html: `<h2>Price Quotation</h2>
<p><strong>Quotation No:</strong> [QUOTATION NUMBER] | <strong>Date:</strong> [DATE]</p>
<p><strong>From:</strong> [COMPANY NAME]</p>
<p><strong>To:</strong> [CLIENT NAME]</p>
<hr/>
<h3>Quoted Items</h3>
<ul>
<li><strong>Item 1:</strong> [ITEM 1 DESCRIPTION] — ₹[ITEM 1 AMOUNT]</li>
<li><strong>Item 2:</strong> [ITEM 2 DESCRIPTION] — ₹[ITEM 2 AMOUNT]</li>
<li><strong>Item 3:</strong> [ITEM 3 DESCRIPTION] — ₹[ITEM 3 AMOUNT]</li>
</ul>
<p><strong>Subtotal:</strong> ₹[SUBTOTAL]</p>
<p><strong>GST (18%):</strong> ₹[GST AMOUNT]</p>
<p><strong>Grand Total:</strong> ₹[TOTAL AMOUNT]</p>
<h3>Terms & Conditions</h3>
<ul>
<li>This quotation is valid for <strong>[VALIDITY]</strong> from the date of issue</li>
<li>Payment terms: 50% advance, balance on delivery</li>
<li>Prices are exclusive of GST unless otherwise stated</li>
<li>Delivery timeline: [TIMELINE] from order confirmation</li>
</ul>
<p>For acceptance, please sign and return a copy of this quotation.</p>`,
  },
];

// ─── Helper Functions ───────────────────────────────────────────────

/** Get templates filtered by category */
export function getTemplatesByCategory(categoryId) {
  if (categoryId === "all") return TEMPLATES;
  return TEMPLATES.filter((t) => t.category === categoryId);
}

/** Search templates by name, description, or tags */
export function searchTemplates(query) {
  if (!query?.trim()) return TEMPLATES;
  const q = query.toLowerCase();
  return TEMPLATES.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.tags.some((tag) => tag.includes(q))
  );
}

/** Get a single template by ID */
export function getTemplateById(id) {
  return TEMPLATES.find((t) => t.id === id) || null;
}
