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

// Government samples have no LinkedIn line: the notices we read ask for a phone number, email and address.
const GOV_CONTACT = { ...MADE_UP_CONTACT, linkedin: "" };

export const DECLARATION_TEXT =
  "I hereby declare that the information given above is true and correct to the best of my knowledge.";

/** Place, date and signature are left for the person to complete when they sign. */
const UNSIGNED_DECLARATION = { text: DECLARATION_TEXT, place: "", date: "" };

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
  "gov-office": {
    label: "Office assistant and data entry",
    suits: "For contract posts in ministries, agencies and district offices. Some ask for a CV along with their own form.",
    format: "government-job",
    template: "campus",
    data: {
      ...GOV_CONTACT,
      name: "Rahul Saxena",
      email: "rahul.saxena@example.com",
      summary:
        "B.A. graduate applying for contract office assistant and data entry operator posts. Types 40 wpm in English and 32 wpm in Hindi, and has eight months of experience with registers, scanning and Excel records.",
      education:
        "B.A. (Economics, Political Science) — ABC Government College, Bhopal, 2022–2025 · 68.4% (1231/1800)\nDiploma in Computer Applications — Sample Computer Institute, Bhopal, 2024–2025 · 76%\nClass XII, Humanities (CBSE) — 2022 · 81.2% (406/500)\nClass X (CBSE) — 2020 · 79.6% (398/500)",
      skills: [
        { name: "Typing: English 40 wpm, Hindi 32 wpm", level: 80 },
        { name: "MS Word, Excel and PowerPoint", level: 75 },
        { name: "Data entry and checking", level: 80 },
        { name: "File and register keeping", level: 75 },
        { name: "Letters and email in Hindi and English", level: 70 },
      ],
      projects: "",
      experiences: [
        {
          title: "Data Entry Assistant (contract)",
          company: "Sample Public Library, Bhopal",
          startDate: "03/11/2025",
          endDate: "30/06/2026",
          current: false,
          details:
            "Entered 9,000+ book and member records in Excel and checked each page against the paper register\nScanned 1,200 old files and indexed them by year and subject\nKept the inward and outward register and typed routine letters in Hindi and English",
        },
      ],
      certifications:
        "Course on Computer Concepts (CCC), NIELIT (2024)\nNSS volunteer, two years (2022–2024)",
      personalDetails: [
        { label: "Father's name", value: "Suresh Saxena" },
        { label: "Date of birth", value: "14/08/2004" },
        { label: "Nationality", value: "Indian" },
        { label: "Languages known", value: "Hindi, English (read, write, speak)" },
        { label: "Address", value: "House No. 12, Sample Colony, Bhopal, Madhya Pradesh 000000" },
      ],
      declaration: UNSIGNED_DECLARATION,
    },
  },
  "gov-research": {
    label: "Project assistant, research institutes",
    suits: "For project assistant and project associate posts. Some institutes take a CV by email, others have their own form.",
    format: "government-job",
    template: "campus",
    data: {
      ...GOV_CONTACT,
      name: "Divya Thomas",
      email: "divya.thomas@example.com",
      summary:
        "M.Sc. Biotechnology graduate applying for project assistant and project associate posts. Ten months of dissertation work on plant tissue culture, with regular DNA extraction, PCR and gel electrophoresis.",
      education:
        "M.Sc. (Biotechnology) — Example University, Kochi, 2024–2026 · CGPA 8.1/10\nB.Sc. (Botany) — ABC College of Science, Kottayam, 2021–2024 · 77.5%\nClass XII, Science (Kerala State Board) — 2021 · 88%\nClass X (CBSE) — 2019 · 90.2%",
      skills: [
        { name: "Plant tissue culture", level: 80 },
        { name: "DNA extraction and PCR", level: 75 },
        { name: "Agarose gel electrophoresis", level: 75 },
        { name: "Spectrophotometry", level: 65 },
        { name: "MS Excel and basic R", level: 65 },
        { name: "Lab notebook and stock records", level: 75 },
      ],
      projects:
        "M.Sc. dissertation (July 2025 to April 2026): improved a tissue culture protocol for banana, raising shoot survival from 52% to 71% across 240 explants\nB.Sc. project (2024): recorded 64 medicinal plant species on campus and prepared 40 herbarium sheets",
      experiences: [
        {
          title: "Summer Research Trainee",
          company: "Sample Institute of Plant Sciences, Thiruvananthapuram",
          startDate: "02/06/2025",
          endDate: "27/06/2025",
          current: false,
          details:
            "Ran 60+ PCR reactions and checked the products on agarose gels\nPrepared media, buffers and stock solutions and kept the chemical register\nEntered readings in Excel and plotted them every week",
        },
      ],
      certifications:
        "GATE 2026 (Biotechnology): qualified\nPoster presentation, state-level students' science meet (2025)",
      // Only a date of birth: these posts have age limits, but the notices don't ask for the rest.
      personalDetails: [{ label: "Date of birth", value: "22/01/2004" }],
      declaration: null,
    },
  },
  "gov-teacher": {
    label: "Contract teacher (B.Ed.)",
    suits: "For contract teaching posts, such as Kendriya Vidyalaya walk-ins. Those schools have their own bio-data form, so fill that in too.",
    format: "government-job",
    template: "campus",
    data: {
      ...GOV_CONTACT,
      name: "Arjun Das",
      email: "arjun.das@example.com",
      summary:
        "B.Ed. graduate with CTET Paper II, applying for contract TGT (Mathematics) posts. Taught Classes VI to VIII for 16 weeks as a school intern, in English and Hindi.",
      education:
        "B.Ed. (Mathematics, Physical Science) — Sample College of Education, Bhubaneswar, 2024–2026 · 79.5%\nB.Sc. (Mathematics, Physics, Chemistry) — ABC Science College, Cuttack, 2021–2024 · 71.2%\nClass XII, Science (CBSE) — 2021 · 84.4%\nClass X (CBSE) — 2019 · 87.2%",
      skills: [
        { name: "Lesson planning (NCERT, Classes VI to X)", level: 80 },
        { name: "Setting and marking tests", level: 75 },
        { name: "Teaching in English and Hindi", level: 75 },
        { name: "Classroom management", level: 70 },
        { name: "MS PowerPoint, Excel and smart board", level: 70 },
      ],
      projects: "",
      experiences: [
        {
          title: "Teaching Intern (B.Ed. school internship)",
          company: "Example Public School, Bhubaneswar",
          startDate: "04/08/2025",
          endDate: "21/11/2025",
          current: false,
          details:
            "Taught 60 mathematics lessons to Classes VI to VIII, each with a written plan\nSet and marked 4 unit tests for 120 students and gave extra practice to 18 who scored low\nMade 10 low-cost teaching aids for fractions, angles and graphs",
        },
      ],
      certifications:
        "CTET Paper II (Mathematics and Science): qualified (2026)\nVolunteer tutor, weekend mathematics classes for 25 children (2024)",
      personalDetails: [
        { label: "Father's name", value: "Prakash Das" },
        { label: "Date of birth", value: "09/11/2003" },
        { label: "Nationality", value: "Indian" },
        { label: "Languages known", value: "Odia, Hindi, English (read, write, speak)" },
        { label: "Address", value: "Plot No. 8, Example Nagar, Bhubaneswar, Odisha 000000" },
      ],
      declaration: UNSIGNED_DECLARATION,
    },
  },
};

/** Samples shown on one resume format page, in display order. */
export function samplesForFormat(slug: string): (EditableSample & { id: SampleId })[] {
  return (Object.entries(EDITABLE_SAMPLES) as [SampleId, EditableSample][])
    .filter(([, s]) => s.format === slug)
    .map(([id, s]) => ({ id, ...s }));
}
