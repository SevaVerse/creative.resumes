import type { ResumeData, SampleId, TemplateId } from "@/types/resume";

// Filled-in resumes that open in the builder at /?sample=<id>, ready to edit. To add one: put its id in
// SAMPLE_IDS (src/types/resume.ts), its content here, and its guide page's slug in `format`.
//
// Every person, college and employer here is made up. Keep it obvious: @example.com addresses, a phone
// number that cannot be dialled, and "Sample", "Example" or "ABC" in the names of organisations.

export type EditableSample = {
  /** Short name on the guide page and in the builder. */
  label: string;
  /** One line on who the sample suits. */
  suits: string;
  /** The /resume-format/<slug>/ page that shows it. */
  format: string;
  template: TemplateId;
  data: ResumeData;
};

const MADE_UP_CONTACT = { phone: "+91 00000 00000", website: "", linkedin: "linkedin.com/in/your-profile" };

export const DECLARATION_TEXT =
  "I hereby declare that the information given above is true and correct to the best of my knowledge.";

export const EDITABLE_SAMPLES: Record<SampleId, EditableSample> = {
  "bcom-accounts": {
    label: "Accounts and GST",
    suits: "For accounts assistant, accounts executive and GST roles",
    format: "bcom-fresher",
    template: "campus",
    data: {
      ...MADE_UP_CONTACT,
      name: "Ananya Kulkarni",
      email: "ananya.kulkarni@example.com",
      summary:
        "B.Com graduate looking for an accounts assistant role. Handled Tally Prime vouchers, bank reconciliation and GST return data during a three-month internship at a CA firm.",
      education:
        "B.Com (Accounting and Finance) — ABC College of Commerce, Pune, 2023–2026 · 74%\nClass XII, Commerce (Maharashtra State Board) — 81% · 2023\nClass X (Maharashtra State Board) — 84% · 2021",
      skills: [
        { name: "Tally Prime", level: 80 },
        { name: "GST returns (GSTR-1, GSTR-3B)", level: 70 },
        { name: "Bank reconciliation", level: 75 },
        { name: "TDS basics", level: 55 },
        { name: "MS Excel (pivot tables, VLOOKUP)", level: 75 },
        { name: "Typing, 40 wpm", level: 70 },
      ],
      projects:
        "GST credit check: built an Excel workbook that matches purchase bills with GSTR-2B and marks missing credits\nFinal-year project: compared three years of working capital ratios for two listed FMCG companies",
      experiences: [
        {
          title: "Accounts Intern",
          company: "Sample & Co., Chartered Accountants, Pune",
          startDate: "May 2025",
          endDate: "Jul 2025",
          current: false,
          details:
            "Entered 600+ sales, purchase and expense vouchers in Tally Prime\nReconciled bank accounts for 3 clients every month and listed unmatched entries\nPrepared GSTR-1 sales data for 8 small businesses ahead of filing dates",
        },
      ],
      certifications:
        "Tally Prime with GST, certificate course (2025)\nAdvanced Excel, online course (2024)\nTreasurer, college commerce club (2024–25): kept accounts for a Rs 60,000 event budget",
    },
  },
  "bcom-audit": {
    label: "Audit and CA track",
    suits: "For audit assistant and articleship roles, with CA Inter in progress",
    format: "bcom-fresher",
    template: "campus",
    data: {
      ...MADE_UP_CONTACT,
      name: "Imran Shaikh",
      email: "imran.shaikh@example.com",
      summary:
        "B.Com graduate with CA Intermediate Group I cleared, looking for an audit assistant or articleship role. Helped on two statutory audits as an intern, from vouching to working papers.",
      education:
        "CA Intermediate — Group I cleared, 2026 · Group II in progress\nB.Com (Advanced Accountancy) — ABC College of Commerce, Nagpur, 2022–2025 · 78%\nClass XII, Commerce (CBSE) — 86% · 2022\nClass X (CBSE) — 88% · 2020",
      skills: [
        { name: "Vouching and ledger scrutiny", level: 75 },
        { name: "Audit working papers", level: 70 },
        { name: "Accounting Standards basics", level: 65 },
        { name: "Tally Prime", level: 75 },
        { name: "MS Excel (SUMIFS, pivot tables, XLOOKUP)", level: 80 },
        { name: "TDS and GST basics", level: 60 },
      ],
      projects:
        "Final-year project: studied how five listed companies value inventory under Ind AS 2",
      experiences: [
        {
          title: "Audit Intern",
          company: "Example & Associates, Chartered Accountants, Nagpur",
          startDate: "Dec 2025",
          endDate: "Mar 2026",
          current: false,
          details:
            "Vouched 900+ expense and purchase entries for two statutory audits\nChecked 140 fixed assets against the asset register and purchase bills\nPrepared balance confirmation letters for 25 debtors and tracked the replies",
        },
      ],
      certifications:
        "Excel for accounting and audit, online course (2025)\nFirst prize, inter-college accounting quiz (2024)",
    },
  },
  "bcom-banking": {
    label: "Banking and finance",
    suits: "For bank operations, customer service and NBFC roles, with a declaration",
    format: "bcom-fresher",
    template: "campus",
    data: {
      ...MADE_UP_CONTACT,
      name: "Sneha Reddy",
      email: "sneha.reddy@example.com",
      summary:
        "B.Com graduate looking for a bank operations or customer service role. Helped customers with account forms and KYC papers during a credit society internship.",
      education:
        "B.Com (Banking and Insurance) — ABC Degree College, Hyderabad, 2023–2026 · CGPA 7.9/10\nClass XII, Commerce (Telangana State Board) — 85% · 2023\nClass X (Telangana State Board) — CGPA 8.8/10 · 2021",
      skills: [
        { name: "Customer service", level: 80 },
        { name: "KYC and account opening forms", level: 75 },
        { name: "Cash handling basics", level: 60 },
        { name: "MS Excel (reports, charts)", level: 70 },
        { name: "Tally Prime", level: 60 },
      ],
      projects:
        "UPI use in small shops: surveyed 60 shopkeepers near the college and presented the findings to the commerce department",
      experiences: [
        {
          title: "Customer Service Intern",
          company: "Example Co-operative Credit Society, Hyderabad",
          startDate: "Jun 2025",
          endDate: "Aug 2025",
          current: false,
          details:
            "Helped 30 to 40 members a day with forms, passbook updates and queries\nChecked 250+ account opening forms against the KYC list and returned incomplete ones the same day\nKept the daily enquiry register in Excel",
        },
      ],
      certifications:
        "NISM Series V-A: Mutual Fund Distributors (2026)\nNSS volunteer: helped 45 people fill bank forms at a financial literacy camp (2024)",
      personalDetails: [{ label: "Languages known", value: "English, Hindi, Telugu" }],
      declaration: { text: DECLARATION_TEXT, place: "Hyderabad", date: "" },
    },
  },
};

/** Samples shown on one resume format page, in display order. */
export function samplesForFormat(slug: string): (EditableSample & { id: SampleId })[] {
  return (Object.entries(EDITABLE_SAMPLES) as [SampleId, EditableSample][])
    .filter(([, s]) => s.format === slug)
    .map(([id, s]) => ({ id, ...s }));
}
