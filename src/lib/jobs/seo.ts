import type { JobRow } from "@/types/database";
import { formatPay, parsePay, stripPay } from "./pay";
import { jobExcerpt } from "./quality";

// SEO helpers for the /jobs pages: crawlable category landing pages and
// schema.org JobPosting markup so listings are eligible for Google for Jobs.

export type FaqItem = { q: string; a: string };

type CategoryCopy = { title: string; description: string; intro: string };

export type JobCategory = {
  slug: string;
  /** Short label used in navigation and breadcrumbs. */
  label: string;
  /** Page <title> (the site template appends "| SecureCV"). */
  title: string;
  h1: string;
  description: string;
  intro: string;
  /**
   * Copy that replaces the fields above while none of the page's own listings is a government job, so a
   * page never promises vacancies it doesn't have. See categoryCopy.
   */
  noGovt?: Partial<CategoryCopy>;
  keywords: string[];
  faq: FaqItem[];
  match: (job: JobRow) => boolean;
  /** Search snippet built from the page's own listings; falls back to "N openings · description". */
  snippet?: (jobs: JobRow[]) => string;
  /** A resume guide that fits this page's openings, linked under the intro. */
  guide?: { href: string; label: string };
};

/**
 * Fewer listings than this makes a filter not worth offering: its chip or link is hidden, and its
 * landing page adds related jobs below its own so visitors don't land on a near-empty page.
 */
export const THIN_LISTING_COUNT = 5;

const text = (j: JobRow) => `${j.title} ${j.organization} ${j.location ?? ""} ${j.employment_type ?? ""}`;
const hasTag = (tag: string) => (j: JobRow) => j.tags.includes(tag);
const inCity = (re: RegExp) => (j: JobRow) => re.test(j.location ?? "");
/** Only the start of a description sorts a job: further down, "degree" or "intern" is often about someone else. */
const opening = (j: Pick<JobRow, "summary">) => jobExcerpt(j.summary) ?? "";
/** Eligibility is usually stated in the title or summary ("10th pass", "ITI", "any graduate"). */
const needsQualification = (re: RegExp) => (j: JobRow) => re.test(`${j.title} ${opening(j)}`);

/** City page snippet: "12 fresher jobs in Pune today, at Acme, Globex and more. …" from the page's own listings. */
const citySnippet = (city: string) => (jobs: JobRow[]): string => {
  const counts = new Map<string, number>();
  for (const j of jobs) {
    if (/not disclosed/i.test(j.organization)) continue;
    counts.set(j.organization, (counts.get(j.organization) ?? 0) + 1);
  }
  const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([org]) => org);
  const head = jobs.length > 0 ? `${jobs.length} fresher ${jobs.length === 1 ? "job" : "jobs"} in ${city} today` : `Fresher jobs in ${city}`;
  const at = top.length > 0 ? `, at ${top.join(", ")}${counts.size > top.length ? " and more" : ""}` : "";
  return `${head}${at}. Entry-level roles and internships from career pages and job boards, updated daily.`;
};

export const JOB_CATEGORIES: JobCategory[] = [
  {
    slug: "government",
    label: "Government jobs",
    title: "Government Jobs for Freshers — Latest Sarkari Naukri Vacancies",
    h1: "Government jobs for freshers",
    description:
      "Latest government jobs for freshers in India: central and state vacancies, PSU recruitment, banking, railways and defence notifications open to fresh graduates. Updated daily.",
    intro:
      "Sarkari naukri openings that fresh graduates, diploma holders and 10th/12th pass candidates can apply for — collected from official recruitment feeds and refreshed every day. Always confirm eligibility and the last date in the official notification.",
    noGovt: {
      title: "Government Jobs for Freshers: Where Vacancies Are Announced",
      description:
        "Where government jobs for freshers in India are announced: links to the official UPSC, SSC, IBPS and apprenticeship portals, and how to apply safely.",
      intro:
        "There are no government jobs on this board right now. The official portals below announce new vacancies first, so start there, and confirm eligibility and the last date in each notification.",
    },
    keywords: ["government jobs for freshers", "sarkari naukri", "govt jobs 2026", "PSU recruitment freshers", "latest government vacancies"],
    faq: [
      { q: "Can freshers apply for government jobs?", a: "Yes. Most government recruitments (SSC, UPSC, IBPS, RRB, state PSCs and PSUs) select through exams and do not require prior work experience — only the stated education and age limits." },
      { q: "Where are government vacancies announced first?", a: "On the official recruiting body's website and in the weekly Employment News. Any government job listed here links to its official notice." },
      { q: "Do I have to pay to apply?", a: "Only the official application fee stated in the notification, paid on the official portal. Never pay an agent or a third-party site for a government job." },
    ],
    match: (j) => j.sector === "government",
  },
  {
    slug: "private",
    label: "Private jobs",
    title: "Private Jobs for Freshers — Entry-Level Openings at Companies in India",
    h1: "Private jobs for freshers",
    description:
      "Entry-level private sector jobs for freshers in India: graduate trainee, associate, junior developer and analyst roles from company career pages and job boards. Refreshed daily.",
    intro:
      "Entry-level roles at private companies — graduate trainee programmes, associate and junior positions — pulled from company career pages and job boards. Senior roles are filtered out so every listing is fresher-friendly.",
    keywords: ["private jobs for freshers", "fresher jobs in India", "entry level jobs", "graduate trainee jobs", "jobs for freshers 2026"],
    faq: [
      { q: "What counts as a fresher job?", a: "A role open to candidates with 0–1 years of experience: trainee, intern, apprentice, junior or entry-level positions. Listings that ask for 3+ years or senior titles are excluded." },
      { q: "How often are these jobs updated?", a: "Every day. New listings are marked “New” and expired ones are removed automatically." },
    ],
    match: (j) => j.sector === "private",
  },
  {
    slug: "internships",
    label: "Internships",
    title: "Internships for BTech Students in India",
    h1: "Internships for students and freshers",
    description:
      "Latest internships in India for students and fresh graduates — engineering, data, business and government internships, including remote options. Updated daily.",
    intro:
      "Internships are the fastest way to get your first line of real experience on a resume. These openings come from company career pages, job boards and official programmes and are refreshed daily.",
    noGovt: {
      description:
        "Latest internships in India for students and fresh graduates: engineering, data and business internships, including remote options. Updated daily.",
      intro:
        "Internships are the fastest way to get your first line of real experience on a resume. These openings come from company career pages and job boards and are refreshed daily.",
    },
    keywords: ["internships for freshers", "internship in India", "remote internship", "paid internship", "summer internship 2026"],
    faq: [
      { q: "Can I get an internship after graduation?", a: "Yes. Many companies and government programmes accept recent graduates as interns, and internships often convert to full-time offers." },
      { q: "How should I list an internship on my resume?", a: "Put it under Experience with the organisation, dates and 2–3 bullet points describing what you built or improved, with numbers where possible." },
    ],
    match: hasTag("Internship"),
    snippet: (jobs) => {
      const remote = jobs.filter(hasTag("Remote")).length;
      const count = jobs.length > 0 ? `${jobs.length} internships` : "Internships";
      return `${count} for 2nd, 3rd and final year BTech and college students in India${remote > 0 ? `, ${remote} of them remote` : ""}. Updated daily. Apply free, no sign-up.`;
    },
    guide: { href: "/resume-format/internship/", label: "Internship resume format with BTech samples" },
  },
  {
    slug: "apprenticeships",
    label: "Apprenticeships",
    title: "Apprenticeship Jobs for Freshers — Graduate, Diploma & ITI Apprentices",
    h1: "Apprenticeships for freshers",
    description:
      "Latest apprenticeship openings for graduates, diploma and ITI freshers in India, including PSU and NATS/NAPS apprentice recruitment. Updated daily.",
    intro:
      "Apprenticeships pay a stipend while you train on the job, and many PSUs give preference to former apprentices in later recruitment. Register on the official NATS or Apprenticeship India portal before applying.",
    noGovt: {
      description:
        "Latest apprenticeship openings for graduates, diploma and ITI freshers in India, plus links to the official NATS and NAPS portals. Updated daily.",
      intro:
        "Apprenticeships pay a stipend while you train on the job. For apprenticeships at public sector companies, register on the official NATS or Apprenticeship India portal, which are linked below.",
    },
    keywords: ["apprenticeship for freshers", "graduate apprentice", "diploma apprentice", "ITI apprentice", "NATS apprenticeship"],
    faq: [
      { q: "Who can apply for apprenticeships?", a: "Graduates and diploma holders apply through NATS; ITI and 10th/12th pass candidates apply through the Apprenticeship India (NAPS) portal. Eligibility is usually limited to recent pass-outs." },
      { q: "Do apprentices get paid?", a: "Yes. Apprentices receive a monthly stipend fixed by the government scheme or the employer." },
    ],
    match: hasTag("Apprenticeship"),
  },
  {
    slug: "trainee",
    label: "Trainee jobs",
    title: "Graduate & Management Trainee Jobs for Freshers",
    h1: "Trainee jobs for freshers",
    description:
      "Graduate trainee, engineering trainee and management trainee openings for freshers in India from PSUs and private companies. Refreshed daily.",
    intro:
      "Trainee programmes hire fresh graduates in batches and train them for a permanent role — a common entry route at PSUs, banks and large companies.",
    noGovt: {
      description:
        "Graduate trainee, engineering trainee and management trainee openings for freshers at companies in India. Refreshed daily.",
      intro:
        "Trainee programmes hire fresh graduates in batches and train them for a permanent role, a common way into large companies.",
    },
    keywords: ["graduate trainee jobs", "management trainee", "engineering trainee", "GET recruitment", "trainee jobs for freshers"],
    faq: [
      { q: "What is a graduate engineer trainee (GET)?", a: "A GET is a fresh engineering graduate hired on a training period (usually 1 year) before being absorbed as an engineer. PSUs often recruit GETs through GATE scores." },
    ],
    match: hasTag("Trainee"),
  },
  {
    slug: "remote",
    label: "Remote jobs",
    title: "Remote Jobs for Freshers — Work From Home Entry-Level Roles",
    h1: "Remote jobs for freshers",
    description:
      "Entry-level remote and work-from-home jobs and internships for freshers in India. Links to company career pages and job boards, updated daily.",
    intro:
      "Work-from-home roles open to freshers, from remote internships to junior positions. Legitimate employers never ask for a fee — be wary of any remote offer that does.",
    keywords: ["remote jobs for freshers", "work from home jobs freshers", "remote internship India", "wfh jobs freshers"],
    faq: [
      { q: "Are remote jobs for freshers genuine?", a: "Many are, but remote listings attract scams. Apply only on the company's own career page, and never pay for training, equipment or registration." },
    ],
    match: (j) => j.tags.includes("Remote") || /\bremote\b|work from home/i.test(text(j)),
  },
  {
    slug: "software-engineering",
    label: "Software & engineering",
    title: "Software Engineer & Developer Jobs for Freshers",
    h1: "Software and engineering jobs for freshers",
    description:
      "Fresher software engineer, developer, SDE-1 and engineering trainee jobs in India — from product companies, startups and PSUs. Updated daily.",
    intro:
      "Entry-level roles for B.Tech, BE, BCA, MCA and diploma graduates: associate and junior developer jobs, SDE-1 openings and engineering trainee posts.",
    noGovt: {
      description:
        "Fresher software engineer, developer, SDE-1 and engineering trainee jobs in India, from product companies and startups. Updated daily.",
    },
    keywords: ["software engineer fresher jobs", "developer jobs for freshers", "SDE 1 jobs", "B.Tech fresher jobs", "IT jobs for freshers"],
    faq: [
      { q: "What should a fresher software engineer resume include?", a: "Education first, then projects with links, internships, technical skills grouped by category, and any competitive programming or hackathon results. Keep it to one page." },
    ],
    match: hasTag("Engineering"),
  },
  {
    slug: "data-analyst",
    label: "Data & analyst",
    title: "Data Analyst Jobs for Freshers — Entry-Level Data & Analytics Roles",
    h1: "Data analyst jobs for freshers",
    description:
      "Entry-level data analyst, business analyst and analytics jobs and internships for freshers in India. Refreshed daily.",
    intro:
      "Junior data, analytics and business analyst roles for fresh graduates. SQL, spreadsheets and one visualisation tool are the usual baseline skills.",
    keywords: ["data analyst fresher jobs", "business analyst fresher", "analytics jobs for freshers", "junior data analyst"],
    faq: [
      { q: "Can freshers get data analyst jobs?", a: "Yes. Many companies hire junior analysts straight out of college; a portfolio of 2–3 data projects with SQL and dashboards helps a lot." },
    ],
    match: hasTag("Data"),
  },
  {
    slug: "banking",
    label: "Bank jobs",
    title: "Bank Jobs for Freshers — PO, Clerk & Banking Vacancies",
    h1: "Bank jobs for freshers",
    description:
      "Latest bank jobs for freshers: IBPS, SBI and RBI PO, clerk and specialist officer vacancies plus private banking trainee roles. Updated daily.",
    intro:
      "Banking recruitment for graduates — public sector bank exams (IBPS, SBI, RBI) and private bank trainee programmes. Exam notifications list exact eligibility and dates.",
    noGovt: {
      title: "Bank Jobs for Freshers: Private Banking & Trainee Roles",
      description:
        "Entry-level roles at private banks and finance companies for freshers in India, plus where IBPS, SBI and RBI exam vacancies are announced.",
      intro:
        "Entry-level roles at private banks and finance companies. Public sector bank exams (IBPS, SBI, RBI) are not listed here right now; their notifications come out on the official portals below.",
    },
    keywords: ["bank jobs for freshers", "IBPS PO", "SBI clerk", "RBI assistant", "bank recruitment 2026"],
    faq: [
      { q: "Which bank exams can freshers take?", a: "IBPS PO, IBPS Clerk, IBPS RRB, SBI PO, SBI Clerk and RBI Assistant/Grade B are all open to graduates without work experience." },
    ],
    match: hasTag("Banking"),
  },
  {
    slug: "railways",
    label: "Railway jobs",
    title: "Railway Jobs for Freshers — RRB & Indian Railways Recruitment",
    h1: "Railway jobs for freshers",
    description:
      "Latest Indian Railways and RRB recruitment for freshers: NTPC, Group D, ALP, JE and railway apprentice vacancies. Updated daily.",
    intro:
      "Indian Railways is one of the largest recruiters of freshers. Openings are announced by the Railway Recruitment Boards (RRB/RRC) and listed here with links to the official notice.",
    noGovt: {
      title: "Railway Jobs for Freshers: Where RRB Vacancies Are Announced",
      description:
        "Where Indian Railways vacancies for freshers are announced, and how to apply safely on the official RRB and RRC websites.",
      intro:
        "There are no Indian Railways vacancies on this board right now. The Railway Recruitment Boards (RRB/RRC) announce them on their own websites, so check there first.",
    },
    keywords: ["railway jobs for freshers", "RRB recruitment", "RRB NTPC", "railway apprentice", "Group D railway"],
    faq: [
      { q: "Where do I apply for railway jobs?", a: "Only on the official RRB or RRC regional websites linked in the notification. Beware of fake railway recruitment sites." },
    ],
    match: hasTag("Railways"),
  },
  {
    slug: "defence",
    label: "Defence jobs",
    title: "Defence Jobs for Freshers — Army, Navy, Air Force & DRDO",
    h1: "Defence jobs for freshers",
    description:
      "Defence recruitment for freshers: Indian Army, Navy, Air Force, Agniveer, DRDO and defence PSU vacancies open to fresh candidates. Updated daily.",
    intro:
      "Entry routes into the armed forces and defence research organisations — from Agniveer and technical entries to DRDO and defence PSU openings.",
    noGovt: {
      title: "Defence Jobs for Freshers: Entry Routes & Where to Apply",
      description:
        "How freshers can join the Indian Army, Navy, Air Force and defence research organisations, and where each one announces its vacancies.",
      intro:
        "There are no armed forces or defence research vacancies on this board right now. Each service announces its entries, from Agniveer to technical graduate schemes, on its own official website.",
    },
    keywords: ["defence jobs for freshers", "Indian Army recruitment", "Navy recruitment", "Air Force jobs", "DRDO recruitment"],
    faq: [
      { q: "Can freshers join the Indian Army, Navy or Air Force?", a: "Yes. Entries such as Agniveer, NDA, CDS and technical graduate schemes are designed for candidates without prior work experience." },
    ],
    match: hasTag("Defence"),
  },
  {
    slug: "teaching",
    label: "Teaching jobs",
    title: "Teaching Jobs for Freshers — Teacher, TGT, PGT & Lecturer Vacancies",
    h1: "Teaching jobs for freshers",
    description:
      "Teaching jobs for freshers in India: TGT, PGT, primary teacher, lecturer and faculty vacancies in government and private schools and colleges.",
    intro:
      "Teacher and faculty openings for fresh B.Ed, M.Ed and postgraduate candidates, including Kendriya and Navodaya Vidyalaya recruitment.",
    noGovt: {
      description:
        "Teaching jobs for freshers in India: primary teacher, subject teacher, lecturer and faculty openings at private schools, colleges and education companies.",
      intro:
        "Teacher and faculty openings for fresh B.Ed, M.Ed and postgraduate candidates at private schools, colleges and education companies.",
    },
    keywords: ["teaching jobs for freshers", "TGT PGT vacancy", "teacher recruitment", "lecturer jobs freshers"],
    faq: [
      { q: "Do I need a TET to apply for teaching jobs?", a: "Most government school posts require CTET or a state TET plus B.Ed. Check the eligibility section of each notification." },
    ],
    match: hasTag("Teaching"),
  },
  {
    slug: "healthcare",
    label: "Healthcare jobs",
    title: "Healthcare Jobs for Freshers — Nursing, Pharmacy & Medical Vacancies",
    h1: "Healthcare jobs for freshers",
    description:
      "Entry-level healthcare jobs for freshers: staff nurse, pharmacist, lab technician and medical officer vacancies at AIIMS, NHM and hospitals.",
    intro:
      "Openings for fresh nursing, pharmacy, paramedical and medical graduates at government hospitals, health missions and private healthcare providers.",
    noGovt: {
      description:
        "Entry-level healthcare jobs for freshers in India: nursing, pharmacy, lab technician and medical roles at private hospitals and healthcare companies.",
      intro:
        "Openings for fresh nursing, pharmacy, paramedical and medical graduates at private hospitals and healthcare companies.",
    },
    keywords: ["nursing jobs freshers", "pharmacist vacancy", "AIIMS recruitment", "NHM recruitment", "medical jobs for freshers"],
    faq: [
      { q: "Can fresh nursing graduates apply at AIIMS?", a: "Yes. AIIMS nursing officer recruitment (NORCET) is open to eligible B.Sc Nursing graduates, usually without experience requirements." },
    ],
    match: hasTag("Healthcare"),
  },
  {
    slug: "bangalore",
    label: "Bangalore",
    title: "Fresher Jobs in Bangalore (Bengaluru) — Entry-Level Openings",
    h1: "Fresher jobs in Bangalore",
    description: "Fresher jobs in Bangalore (Bengaluru): entry-level software, data and operations roles and internships from company career pages and job boards, refreshed daily.",
    intro:
      "Bengaluru is India's largest tech hiring hub, and most entry-level openings here are software, data, support and operations roles at product companies, startups and global capability centres around Whitefield, Electronic City and the Outer Ring Road. Every opening below is located in Bengaluru and is pulled from company career pages and job boards each morning; listings that leave the employer's board drop off within a few days.",
    keywords: ["fresher jobs in Bangalore", "jobs in Bengaluru for freshers", "Bangalore internships"],
    faq: [
      { q: "How do freshers get a job in Bangalore?", a: "Apply directly on company career pages soon after a role is posted, keep a one-page resume with two or three strong projects, and keep a GitHub or portfolio link up to date. Many Bengaluru employers hire through off-campus drives and referrals as well as campus placements." },
      { q: "Should I put Bengaluru on my resume if I live elsewhere?", a: "Put your current city, and add “Open to relocating to Bengaluru” in your header or objective. Recruiters filter by location, and saying you can relocate keeps you in the shortlist." },
    ],
    match: inCity(/bengaluru|bangalore/i),
    snippet: citySnippet("Bangalore"),
  },
  {
    slug: "hyderabad",
    label: "Hyderabad",
    title: "Fresher Jobs in Hyderabad — Entry-Level Openings",
    h1: "Fresher jobs in Hyderabad",
    description: "Fresher jobs in Hyderabad: entry-level IT, data, operations and life sciences roles and internships from company career pages and job boards, refreshed daily.",
    intro:
      "Hyderabad's hiring is concentrated in HITEC City, Gachibowli and the Financial District, where many global companies run large engineering and operations centres, and freshers with a science background also find roles in pharma and life sciences around Genome Valley. Every opening below is located in Hyderabad, pulled from company career pages and job boards each morning; closed listings drop off within a few days.",
    keywords: ["fresher jobs in Hyderabad", "Hyderabad jobs for freshers", "Hyderabad internships"],
    faq: [
      { q: "Which kinds of fresher jobs are common in Hyderabad?", a: "Software and data roles at technology companies and global capability centres, process and operations roles at shared-service centres, and lab, quality and regulatory roles in pharma and life sciences." },
      { q: "What should a Hyderabad fresher resume highlight?", a: "For tech roles, your stack and projects; for operations roles, communication, Excel and any internship; for pharma roles, your lab techniques and instruments. Keep it to one page and tailor the top third to the role." },
    ],
    match: inCity(/hyderabad/i),
    snippet: citySnippet("Hyderabad"),
  },
  {
    slug: "pune",
    label: "Pune",
    title: "Fresher Jobs in Pune — Entry-Level Openings",
    h1: "Fresher jobs in Pune",
    description: "Fresher jobs in Pune: entry-level IT, engineering and manufacturing roles and internships from company career pages and job boards, refreshed daily.",
    intro:
      "Pune combines large IT parks in Hinjewadi, Kharadi and Magarpatta with automotive and manufacturing employers around Chakan and Pimpri-Chinchwad, so freshers from both computer science and core engineering branches find openings here. Every opening below is located in Pune, pulled from company career pages and job boards each morning; closed listings drop off within a few days.",
    keywords: ["fresher jobs in Pune", "Pune jobs for freshers", "Pune internships"],
    faq: [
      { q: "Can mechanical or electrical freshers find jobs in Pune?", a: "Yes. Pune's automotive and manufacturing belt hires graduate engineer trainees and diploma holders, alongside the IT roles. Put your branch, final-year project and any industrial training near the top of your resume." },
      { q: "Is an internship in Pune worth it before a full-time job?", a: "Often yes: many Pune employers convert interns to full-time roles, and an internship line gives you concrete work to talk about in interviews." },
    ],
    match: inCity(/pune/i),
    snippet: citySnippet("Pune"),
  },
  {
    slug: "chennai",
    label: "Chennai",
    title: "Fresher Jobs in Chennai — Entry-Level Openings",
    h1: "Fresher jobs in Chennai",
    description: "Fresher jobs in Chennai: entry-level software, SaaS, automotive and electronics roles and internships from company career pages and job boards, refreshed daily.",
    intro:
      "Chennai's IT corridor along the Old Mahabalipuram Road (OMR) is home to software and SaaS companies, while the automotive and electronics plants around Sriperumbudur and Oragadam hire core engineering freshers. Every opening below is located in Chennai, pulled from company career pages and job boards each morning; closed listings drop off within a few days.",
    keywords: ["fresher jobs in Chennai", "Chennai jobs for freshers", "Chennai internships"],
    faq: [
      { q: "Do Chennai employers hire non-IT freshers?", a: "Yes. Manufacturing, automotive and electronics companies hire engineering trainees and diploma holders, and banks and service companies hire graduates for operations and support roles." },
      { q: "Does knowing Tamil help for jobs in Chennai?", a: "For customer-facing and field roles it can help, and you can list it under Languages. Most software and corporate roles work in English." },
    ],
    match: inCity(/chennai/i),
    snippet: citySnippet("Chennai"),
  },
  {
    slug: "mumbai",
    label: "Mumbai",
    title: "Fresher Jobs in Mumbai — Entry-Level Openings",
    h1: "Fresher jobs in Mumbai",
    description: "Fresher jobs in Mumbai, Navi Mumbai and Thane: entry-level finance, fintech, tech and operations roles and internships, refreshed daily.",
    intro:
      "Mumbai is India's financial capital, so entry-level openings here lean towards banking, fintech, consulting, media and operations, with tech teams in Powai, Andheri, Bandra Kurla Complex, Navi Mumbai and Thane. Every opening below is located in the Mumbai region, pulled from company career pages and job boards each morning; closed listings drop off within a few days.",
    keywords: ["fresher jobs in Mumbai", "Mumbai jobs for freshers", "Navi Mumbai fresher jobs", "Thane jobs for freshers"],
    faq: [
      { q: "Which fresher jobs are common in Mumbai?", a: "Banking and finance operations, fintech and software roles, analyst roles at consulting and research firms, and marketing or media roles. B.Com, BMS and BAF graduates have more options here than in most cities." },
      { q: "What should a commerce fresher's resume show for Mumbai roles?", a: "Your degree and marks, any articleship or internship, and tools such as Excel, Tally and GST software. Our B.Com fresher resume format has a sample." },
    ],
    match: inCity(/mumbai|navi mumbai|thane/i),
    snippet: citySnippet("Mumbai"),
  },
  {
    slug: "delhi-ncr",
    label: "Delhi NCR",
    title: "Fresher Jobs in Delhi NCR — Delhi, Noida & Gurgaon",
    h1: "Fresher jobs in Delhi NCR",
    description: "Fresher jobs in Delhi NCR: entry-level roles and internships in Delhi, Noida, Gurgaon (Gurugram) and the wider NCR, refreshed daily.",
    intro:
      "Gurugram's Cyber City and Golf Course Road and Noida's IT sectors host consulting, e-commerce and technology companies, while Delhi itself is home to many central government offices and public sector headquarters. Every opening below is located in Delhi, Noida, Gurugram or elsewhere in the NCR, pulled from company career pages and job boards each morning; closed listings drop off within a few days.",
    keywords: ["fresher jobs in Delhi", "jobs in Noida for freshers", "Gurgaon fresher jobs", "Delhi NCR jobs"],
    faq: [
      { q: "Is it better to look for fresher jobs in Noida or Gurugram?", a: "Both have large tech and services employers. Gurugram leans towards consulting, e-commerce and corporate offices; Noida towards IT services and product companies. Apply to both if you can commute across the NCR." },
      { q: "Where are central government jobs in Delhi announced?", a: "On the recruiting body's official website and in the Employment News. Any government job listed here links to its official notice." },
    ],
    match: inCity(/delhi|ncr|noida|gurgaon|gurugram|ghaziabad|faridabad/i),
    snippet: citySnippet("Delhi NCR"),
  },
  // Eligibility-based pages: how most people search for government jobs. Bare "SSC" is avoided
  // because it usually means the Staff Selection Commission, not the Class X exam.
  {
    slug: "10th-pass",
    label: "10th pass jobs",
    title: "10th Pass Jobs — Latest Govt & Private Vacancies for Matric Pass",
    h1: "Jobs for 10th pass candidates",
    description: "Latest 10th pass (matriculation / SSLC) government and private jobs: MTS, peon, constable, apprentice and helper vacancies. Refreshed daily with official links.",
    intro: "Openings where Class 10 (matriculation, SSLC) is the stated minimum qualification. Always confirm age limits, physical standards and the last date in the official notification.",
    noGovt: {
      title: "10th Pass Jobs: Latest Vacancies for Matric Pass",
      description:
        "Latest private jobs and apprenticeships for 10th pass (matriculation / SSLC) candidates. Refreshed daily.",
      intro:
        "Private openings where Class 10 (matriculation, SSLC) is the stated minimum qualification. Always confirm the requirements in the original posting before you apply.",
    },
    keywords: ["10th pass jobs", "10th pass govt jobs", "matric pass jobs", "SSLC jobs", "MTS jobs"],
    faq: [
      { q: "Which government jobs can I get after 10th?", a: "Multi-tasking staff (MTS), constable, railway Group D/Level 1, postal Gramin Dak Sevak and many apprenticeships accept Class 10 as the minimum. Each notification lists the exact eligibility." },
      { q: "Do I need a resume for a 10th pass job?", a: "Government exams use an online form instead. For private jobs and apprenticeships, a simple one-page resume with your marks, skills and any training helps you stand out." },
    ],
    match: needsQualification(/\b10th\b|\bmatric(ulation)?\b|\bsslc\b|\bclass\s*(x|10)\b/i),
  },
  {
    slug: "12th-pass",
    label: "12th pass jobs",
    title: "12th Pass Jobs — Latest Govt & Private Vacancies After 12th",
    h1: "Jobs for 12th pass candidates",
    description: "Latest 12th pass (10+2 / HSC) government and private jobs: clerk, data entry, constable, stenographer and trainee openings. Refreshed daily with official links.",
    intro: "Openings where Class 12 (10+2, HSC, higher secondary) is the stated minimum qualification, from official recruitment feeds and company career pages.",
    noGovt: {
      title: "12th Pass Jobs: Latest Vacancies After 12th",
      description:
        "Latest private jobs and apprenticeships for 12th pass (10+2 / HSC) candidates. Refreshed daily.",
      intro:
        "Private openings where Class 12 (10+2, HSC, higher secondary) is the stated minimum qualification, from company career pages and job boards.",
    },
    keywords: ["12th pass jobs", "12th pass govt jobs", "jobs after 12th", "10+2 jobs", "HSC pass jobs"],
    faq: [
      { q: "Which government jobs can I get after 12th?", a: "SSC CHSL (clerk, data entry operator), state police constable, stenographer, railway non-technical posts and defence entries such as Agniveer accept 10+2. Check each notice for age and subject requirements." },
      { q: "Can I get a private job after 12th?", a: "Yes — customer support, sales, data entry and retail roles often accept 12th pass candidates, and many offer training. A short resume that highlights communication and computer skills helps." },
    ],
    match: needsQualification(/\b12th\b|\bhsc\b|\bclass\s*(xii|12)\b|higher secondary|10\s*\+\s*2/i),
  },
  {
    slug: "iti",
    label: "ITI jobs",
    title: "ITI Jobs — Latest Apprentice & Technician Vacancies for ITI Pass",
    h1: "Jobs for ITI pass candidates",
    description: "Latest ITI jobs and apprenticeships for electricians, fitters, welders, mechanics and other NCVT/SCVT trades in government and private companies. Refreshed daily.",
    intro: "Openings that ask for an ITI certificate (NCVT or SCVT) — apprenticeships, technician and operator roles in PSUs, railways and manufacturing.",
    noGovt: {
      description:
        "Latest ITI jobs and apprenticeships for electricians, fitters, welders, mechanics and other NCVT/SCVT trades at companies in India. Refreshed daily.",
      intro:
        "Openings that ask for an ITI certificate (NCVT or SCVT): apprenticeships, technician and operator roles at companies.",
    },
    keywords: ["ITI jobs", "ITI apprentice", "ITI pass govt jobs", "NCVT jobs", "fitter electrician jobs"],
    faq: [
      { q: "Which trades are most in demand?", a: "Electrician, fitter, welder, mechanic (motor vehicle and diesel), COPA and machinist trades appear most often in PSU and railway apprenticeship notices." },
      { q: "Is an apprenticeship worth it after ITI?", a: "Usually yes: it pays a stipend, adds a National Apprenticeship Certificate to your resume, and some employers reserve permanent posts for their former apprentices." },
    ],
    match: needsQualification(/\biti\b|industrial training institute|\bncvt\b|\bscvt\b/i),
  },
  {
    slug: "diploma",
    label: "Diploma jobs",
    title: "Diploma Jobs — Latest Jobs for Polytechnic Diploma Holders",
    h1: "Jobs for diploma holders",
    description: "Latest jobs for diploma and polytechnic holders: junior engineer, technician, supervisor and apprentice roles in government and private sectors. Refreshed daily.",
    intro: "Openings that ask for a diploma (usually a three-year polytechnic diploma in engineering) — junior engineer, technician and supervisor roles.",
    noGovt: {
      description:
        "Latest jobs for diploma and polytechnic holders: junior engineer, technician, supervisor and apprentice roles at companies in India. Refreshed daily.",
    },
    keywords: ["diploma jobs", "polytechnic jobs", "junior engineer jobs", "diploma engineer fresher jobs", "diploma apprentice"],
    faq: [
      { q: "Can diploma holders apply for junior engineer posts?", a: "Yes. SSC JE, railway JE and many state JE recruitments accept a diploma in the relevant engineering branch." },
      { q: "What should a diploma holder put on a resume?", a: "Your branch and percentage, your final-year project, any industrial training or apprenticeship, and the tools and machines you have used." },
    ],
    match: needsQualification(/\bdiploma\b|\bpolytechnic\b/i),
  },
  {
    slug: "graduate",
    label: "Graduate jobs",
    title: "Jobs for Graduates — Any Graduate Fresher Vacancies (Govt & Private)",
    h1: "Jobs for graduates",
    description: "Latest jobs open to fresh graduates — any graduate, B.Tech, B.Com, B.Sc, BCA and BBA — in government and private sectors. Refreshed daily.",
    intro: "Openings that ask for a bachelor's degree, including “any graduate” government posts, graduate trainee programmes and entry-level private roles.",
    noGovt: {
      title: "Jobs for Graduates: Any Graduate Fresher Vacancies",
      description:
        "Latest jobs open to fresh graduates (any graduate, B.Tech, B.Com, B.Sc, BCA and BBA) at companies in India. Refreshed daily.",
      intro:
        "Openings that ask for a bachelor's degree, including roles open to any graduate, graduate trainee programmes and entry-level private roles.",
    },
    keywords: ["jobs for graduates", "any graduate jobs", "graduate fresher jobs", "B.Com fresher jobs", "BCA fresher jobs"],
    faq: [
      { q: "Which government jobs are open to any graduate?", a: "SSC CGL, bank PO and clerk exams (IBPS, SBI), UPSC civil services and many state PSC posts accept a degree in any subject." },
      { q: "How should a fresh graduate format a resume?", a: "Lead with your degree, then projects and internships, then skills. Keep it to one page — see our fresher resume format guide." },
    ],
    match: needsQualification(/\bany graduate\b|\bgraduat(e|es|ion)\b|\bb\.?\s?tech\b|\bb\.?\s?sc\b|\bb\.?\s?com\b|\bbca\b|\bbba\b|\bbachelor'?s?\b/i),
  },
];

export function getJobCategory(slug: string): JobCategory | undefined {
  return JOB_CATEGORIES.find((c) => c.slug === slug);
}

/** The page's title, description and intro for the listings it has right now. */
export function categoryCopy(category: JobCategory, own: JobRow[]): CategoryCopy {
  const { title, description, intro } = category;
  const hasGovt = own.some((j) => j.sector === "government");
  return { title, description, intro, ...(hasGovt ? {} : category.noGovt) };
}

export function jobDetailPath(id: string): string {
  return `/jobs/listing/${id}/`;
}

// Sources whose apply URL goes through a job-board redirect rather than the employer's own page.
const AGGREGATOR_SOURCES = new Set(["Adzuna"]);

/** Apply-button label that doesn't claim an employer site when the link goes via an aggregator. */
export function applyLinkLabel(job: Pick<JobRow, "source">): string {
  return AGGREGATOR_SOURCES.has(job.source) ? `View & apply via ${job.source}` : "View & apply on official site";
}

/** "November 2026" in IST, for fresh-looking titles. */
export function monthYear(date = new Date()): string {
  return date.toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
}

export function faqJsonLd(faq: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbJsonLd(baseUrl: string, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${baseUrl}${it.path}` })),
  };
}

export function itemListJsonLd(baseUrl: string, jobs: JobRow[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: jobs.length,
    itemListElement: jobs.slice(0, 50).map((j, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${baseUrl}${jobDetailPath(j.id)}`,
      name: `${j.title} — ${j.organization}`,
    })),
  };
}

function schemaEmploymentType(job: JobRow): string[] {
  const t = `${job.employment_type ?? ""} ${job.title}`.toLowerCase();
  const types = new Set<string>();
  if (/intern|apprentice|trainee/.test(t)) types.add("INTERN");
  if (/full[\s-]?time|permanent/.test(t)) types.add("FULL_TIME");
  if (/part[\s-]?time/.test(t)) types.add("PART_TIME");
  if (/contract|temporary|fixed[\s-]?term/.test(t)) types.add(/temporary/.test(t) ? "TEMPORARY" : "CONTRACTOR");
  if (types.size === 0) types.add("FULL_TIME");
  return [...types];
}

/**
 * Listing expiry: the stated last date; otherwise the date the daily refresh removes the listing for age
 * (first posted more than `maxAgeDays` ago, see pruneJobs). A listing with neither date has no known
 * expiry, so none is claimed. Listings that leave their source earlier are removed sooner and 404.
 */
export function jobValidThrough(job: Pick<JobRow, "last_date" | "posted_at">, maxAgeDays: number): string | null {
  // A date-only last date stays open through that day (same UTC-day rule as listActiveJobs/pruneJobs).
  if (job.last_date) return /T00:00:00(\.000)?Z$/.test(job.last_date) ? `${job.last_date.slice(0, 10)}T23:59:59Z` : job.last_date;
  if (!job.posted_at) return null;
  const posted = new Date(job.posted_at);
  if (Number.isNaN(posted.getTime())) return null;
  return new Date(posted.getTime() + maxAgeDays * 86_400_000).toISOString();
}

export function jobDescription(job: JobRow): string {
  const sector = job.sector === "government" ? "government" : "private sector";
  const pay = parsePay(job.summary);
  const parts = [
    `${job.organization} is hiring for the ${sector} role of ${job.title}${job.location ? ` in ${job.location}` : ""}.`,
    "This opening is listed as suitable for freshers and entry-level candidates.",
    pay ? formatPay(pay).replace(/^Pay:/, "Pay as published by the employer or job board:") : "",
    stripPay(job.summary) ?? "",
    job.last_date ? `Last date to apply: ${job.last_date.slice(0, 10)}.` : "",
    AGGREGATOR_SOURCES.has(job.source) ? `Read the full details and apply through ${job.source}.` : "Read the full details and apply on the official website.",
  ];
  return parts.filter(Boolean).join(" ");
}

// Region for the cities most listings name, so Google gets locality + region + country.
const CITY_REGIONS: [RegExp, string, string][] = [
  [/\b(bengaluru|bangalore)\b/i, "Bengaluru", "Karnataka"],
  [/\bhyderabad\b/i, "Hyderabad", "Telangana"],
  [/\bpune\b/i, "Pune", "Maharashtra"],
  [/\bnavi mumbai\b/i, "Navi Mumbai", "Maharashtra"],
  [/\bthane\b/i, "Thane", "Maharashtra"],
  [/\bmumbai\b/i, "Mumbai", "Maharashtra"],
  [/\bchennai\b/i, "Chennai", "Tamil Nadu"],
  [/\b(gurugram|gurgaon)\b/i, "Gurugram", "Haryana"],
  [/\bnoida\b/i, "Noida", "Uttar Pradesh"],
  [/\bnew delhi\b|\bdelhi\b/i, "New Delhi", "Delhi"],
  [/\bkolkata\b/i, "Kolkata", "West Bengal"],
  [/\bahmedabad\b/i, "Ahmedabad", "Gujarat"],
  [/\bjaipur\b/i, "Jaipur", "Rajasthan"],
  [/\b(kochi|cochin)\b/i, "Kochi", "Kerala"],
  [/\b(thiruvananthapuram|trivandrum)\b/i, "Thiruvananthapuram", "Kerala"],
  [/\bcoimbatore\b/i, "Coimbatore", "Tamil Nadu"],
  [/\bchandigarh\b/i, "Chandigarh", "Chandigarh"],
  [/\bindore\b/i, "Indore", "Madhya Pradesh"],
  [/\bbhopal\b/i, "Bhopal", "Madhya Pradesh"],
  [/\bnagpur\b/i, "Nagpur", "Maharashtra"],
  [/\bnashik\b/i, "Nashik", "Maharashtra"],
  [/\b(vadodara|baroda)\b/i, "Vadodara", "Gujarat"],
  [/\bsurat\b/i, "Surat", "Gujarat"],
  [/\bgandhinagar\b/i, "Gandhinagar", "Gujarat"],
  [/\blucknow\b/i, "Lucknow", "Uttar Pradesh"],
  [/\b(mysuru|mysore)\b/i, "Mysuru", "Karnataka"],
  [/\b(mangaluru|mangalore)\b/i, "Mangaluru", "Karnataka"],
  [/\bmadurai\b/i, "Madurai", "Tamil Nadu"],
  [/\b(visakhapatnam|vizag)\b/i, "Visakhapatnam", "Andhra Pradesh"],
  [/\bvijayawada\b/i, "Vijayawada", "Andhra Pradesh"],
  [/\bbhubaneswar\b/i, "Bhubaneswar", "Odisha"],
  [/\bguwahati\b/i, "Guwahati", "Assam"],
  [/\bpatna\b/i, "Patna", "Bihar"],
  [/\branchi\b/i, "Ranchi", "Jharkhand"],
  [/\bdehradun\b/i, "Dehradun", "Uttarakhand"],
  [/\bmohali\b/i, "Mohali", "Punjab"],
  [/\b(puducherry|pondicherry)\b/i, "Puducherry", "Puducherry"],
];

// States and union territories, for locations that name only a state ("Maharashtra, India"). Those go in
// addressRegion with no addressLocality, since no city is named. Places that are a city as well as a
// territory (Delhi, Chandigarh, Puducherry) are matched as cities above first. Goa is a state, not a city.
const STATES: [RegExp, string][] = [
  [/^andhra pradesh$/i, "Andhra Pradesh"],
  [/^arunachal pradesh$/i, "Arunachal Pradesh"],
  [/^assam$/i, "Assam"],
  [/^bihar$/i, "Bihar"],
  [/^chhattisgarh$/i, "Chhattisgarh"],
  [/^goa$/i, "Goa"],
  [/^gujarat$/i, "Gujarat"],
  [/^haryana$/i, "Haryana"],
  [/^himachal pradesh$/i, "Himachal Pradesh"],
  [/^jharkhand$/i, "Jharkhand"],
  [/^karnataka$/i, "Karnataka"],
  [/^kerala$/i, "Kerala"],
  [/^madhya pradesh$/i, "Madhya Pradesh"],
  [/^maharashtra$/i, "Maharashtra"],
  [/^manipur$/i, "Manipur"],
  [/^meghalaya$/i, "Meghalaya"],
  [/^mizoram$/i, "Mizoram"],
  [/^nagaland$/i, "Nagaland"],
  [/^(odisha|orissa)$/i, "Odisha"],
  [/^punjab$/i, "Punjab"],
  [/^rajasthan$/i, "Rajasthan"],
  [/^sikkim$/i, "Sikkim"],
  [/^tamil ?nadu$/i, "Tamil Nadu"],
  [/^telangana$/i, "Telangana"],
  [/^tripura$/i, "Tripura"],
  [/^uttar pradesh$/i, "Uttar Pradesh"],
  [/^(uttarakhand|uttaranchal)$/i, "Uttarakhand"],
  [/^west bengal$/i, "West Bengal"],
  [/^andaman (?:and|&) nicobar(?: islands)?$/i, "Andaman and Nicobar Islands"],
  [/^dadra (?:and|&) nagar haveli(?: (?:and|&) daman (?:and|&) diu)?$/i, "Dadra and Nagar Haveli and Daman and Diu"],
  [/^jammu (?:and|&) kashmir$/i, "Jammu and Kashmir"],
  [/^ladakh$/i, "Ladakh"],
  [/^lakshadweep$/i, "Lakshadweep"],
];

const stateNamed = (text: string) => STATES.find(([re]) => re.test(text.trim()))?.[1];

type PostalAddress = {
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  addressCountry: string;
};

/**
 * Postal addresses for a listing's location text ("Bengaluru, Karnataka, India", "Pune / Hyderabad").
 * Remote parts are left to jobLocationType; a state alone becomes the region; other unknown text is kept
 * as the locality, as before.
 */
export function jobAddresses(location: string | null): PostalAddress[] {
  const parts = (location ?? "")
    // Keep state names that contain "and" in one piece ("Jammu and Kashmir").
    .replace(/\b(jammu|andaman|dadra|nagar haveli|daman)\s+(?:and|&)\s+/gi, "$1_AND_")
    .split(/\s*(?:[;/|•]|\bor\b|\band\b|&)\s*/i)
    .map((p) => p.replace(/_AND_/g, " and "))
    .map((p) =>
      p
        .replace(/\([^)]*\)/g, " ")
        .replace(/\b(?:remote|hybrid|on-?site|work from home|wfh)\b/gi, " ")
        .replace(/^[\s,\-–]+|[\s,\-–]+$/g, "")
        .trim(),
    )
    .filter((p) => p && !/^(india|in)$/i.test(p));
  const seen = new Set<string>();
  const out: PostalAddress[] = [];
  for (const part of parts) {
    const known = CITY_REGIONS.find(([re]) => re.test(part));
    const [first, second] = part.split(",").map((x) => x.trim());
    const stateOnly = known ? undefined : stateNamed(first);
    if (stateOnly) {
      if (seen.has(`state:${stateOnly.toLowerCase()}`)) continue;
      seen.add(`state:${stateOnly.toLowerCase()}`);
      out.push({ addressRegion: stateOnly, addressCountry: "IN" });
      if (out.length === 5) break;
      continue;
    }
    const locality = known ? known[1] : first;
    const region = known ? known[2] : second && !/^india$/i.test(second) ? (stateNamed(second) ?? second) : undefined;
    if (!locality || /^india$/i.test(locality) || seen.has(locality.toLowerCase())) continue;
    seen.add(locality.toLowerCase());
    out.push({ addressLocality: locality, ...(region ? { addressRegion: region } : {}), addressCountry: "IN" });
    if (out.length === 5) break;
  }
  // "Pune / Maharashtra" names the state twice: the city's entry already carries it.
  return out.filter((a) => a.addressLocality || !out.some((b) => b.addressLocality && b.addressRegion === a.addressRegion));
}

/** schema.org JobPosting for Google for Jobs. Only used on the job's own detail page. */
export function jobPostingJsonLd(job: JobRow, baseUrl: string, options: { maxAgeDays: number }) {
  const location = job.location ?? "";
  const isRemote = /\bremote\b|work from home|\bwfh\b/i.test(`${location} ${job.title}`);
  const addresses = jobAddresses(job.location);
  // The board's street address and PIN code belong to its one office location, so they are only added
  // when the listing names a single place. Listings without them keep Google's "missing" suggestion:
  // nothing is filled in that the employer didn't publish.
  if (addresses.length === 1) {
    if (job.street_address) addresses[0] = { streetAddress: job.street_address, ...addresses[0] };
    if (job.postal_code) addresses[0] = { ...addresses[0], postalCode: job.postal_code };
  }
  const validThrough = jobValidThrough(job, options.maxAgeDays);
  const pay = parsePay(job.summary);
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: `<p>${escapeHtml(jobDescription(job))}</p>`,
    datePosted: job.posted_at ?? job.first_seen_at,
    ...(validThrough ? { validThrough } : {}),
    employmentType: schemaEmploymentType(job),
    // No employer logos or websites are collected, so only the name is given.
    hiringOrganization: { "@type": "Organization", name: job.organization },
    identifier: { "@type": "PropertyValue", name: "SecureCV", value: job.id },
    url: `${baseUrl}${jobDetailPath(job.id)}`,
    directApply: false,
    // Only pay that the source itself published (see pay.ts); nothing is estimated.
    ...(pay
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: pay.currency,
            value: {
              "@type": "QuantitativeValue",
              ...(pay.min === pay.max ? { value: pay.min } : { minValue: pay.min, maxValue: pay.max }),
              unitText: pay.unit,
            },
          },
        }
      : {}),
    // Only claim "no experience needed" when the listing itself says so. Some kept roles ask for up to
    // two years, which Google would otherwise show under no-experience searches. Google's job posting
    // guide asks for the text value "no requirements" here; monthsOfExperience must be positive.
    ...(saysNoExperience(job) ? { experienceRequirements: "no requirements" } : {}),
    ...(isRemote
      ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "India" } }
      : {}),
    ...(addresses.length > 0 || !isRemote
      ? {
          jobLocation: (addresses.length > 0 ? addresses : [{ addressCountry: "IN" }]).map((address) => ({
            "@type": "Place",
            address: { "@type": "PostalAddress", ...address },
          })),
        }
      : {}),
  };
}

const NO_EXPERIENCE_SIGNAL =
  /\b(?:freshers?|intern(?:ship)?s?|trainees?|apprentices?(?:hip)?|new grads?|graduate (?:engineer|trainee)s?|campus hir(?:e|ing)|no (?:prior )?experience|0\s*(?:-|–|to)\s*\d{1,2}\s*(?:years?|yrs?))\b/i;

/** True when the title, type, tags or summary say the role needs no prior experience. */
export function saysNoExperience(job: Pick<JobRow, "title" | "employment_type" | "summary" | "tags">): boolean {
  return NO_EXPERIENCE_SIGNAL.test([job.title, job.employment_type ?? "", opening(job), ...job.tags].join(" "));
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Safe JSON for inline <script type="application/ld+json"> (prevents </script> breakout). */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
