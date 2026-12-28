import type { TemplateId } from "@/types/resume";

// Content for /resume-format/<slug>/: India-specific resume format guides. Each page has its own
// section order, sample, mistakes and FAQ so the pages answer different searches.

export type ResumeFormat = {
  slug: string;
  /** <title> (the site template appends "| SecureCV"). */
  title: string;
  h1: string;
  description: string;
  intro: string;
  /** Recommended section order with what to write in each. */
  sections: { name: string; what: string }[];
  /** Short plain-text sample of the key part of the resume. */
  sample: string;
  mistakes: string[];
  template: TemplateId;
  faq: { q: string; a: string }[];
  keywords: string[];
  /** Heading for `sample` (defaults to "Sample"). */
  sampleTitle?: string;
  /** A line shown with the page's editable samples (src/data/editableSamples.ts). */
  samplesNote?: string;
  /** More complete filled-in samples, shown after `sample`. All people and places in them are fictional. */
  samples?: { title: string; text: string }[];
  /** Fuller guidance, shown after the samples. */
  guide?: { heading: string; paragraphs?: string[]; bullets?: string[] }[];
  /** Files served from /public/downloads/. */
  downloads?: { href: string; label: string; note: string }[];
  /** An extra button under the intro. */
  headerLink?: { href: string; label: string };
  /** Related pages on this site. */
  related?: { href: string; label: string; text: string }[];
  /** Last content change (YYYY-MM-DD), for the sitemap. */
  updated?: string;
};

export const RESUME_FORMATS: ResumeFormat[] = [
  {
    slug: "fresher",
    title: "Resume Format for Freshers (2026) — Free Template & Example",
    h1: "Resume format for freshers",
    description: "The resume format Indian recruiters expect from freshers: section order, what to write in each, a sample and common mistakes. Free template, PDF download, no sign-up.",
    intro: "As a fresher, your resume has one job: prove you can learn and deliver without years of experience. That means education and projects go first, every line shows something you did, and the whole thing fits on one page.",
    sections: [
      { name: "Header", what: "Name, phone, a professional email, city, and LinkedIn or GitHub. No photo unless the job asks for one." },
      { name: "Career objective (2 lines)", what: "The role you want and what you bring — e.g. “Final-year B.Com student seeking an accounts trainee role; strong in Tally and GST filing.”" },
      { name: "Education", what: "Degree, college, years and CGPA/percentage; then Class XII and Class X with board, year and marks." },
      { name: "Projects", what: "Two or three projects, each with what you built, the tools used and one number (users, accuracy, time saved)." },
      { name: "Internships / training", what: "Organisation, dates and two bullets on what you did. Industrial training and NSS/NCC leadership count." },
      { name: "Skills", what: "Only skills you can be interviewed on, grouped (e.g. Languages, Tools). Add typing speed for clerical roles." },
      { name: "Certifications & achievements", what: "Online courses, hackathons, ranks and scholarships, with the year." },
    ],
    sample: `EDUCATION
B.Tech, Computer Science — ABC Institute of Technology, 2022–2026 · CGPA 8.4/10
Class XII (CBSE) — 92% · 2022   |   Class X (CBSE) — 94% · 2020

PROJECTS
Campus Placement Portal — Next.js, PostgreSQL
• Built a drive-registration portal used by 500+ students in two placement seasons
• Cut manual spreadsheet work for the placement cell by about 10 hours a week`,
    mistakes: [
      "Writing an objective that says nothing (“seeking a challenging position in a reputed organisation”).",
      "Listing every subject studied instead of two or three real projects.",
      "Two pages for a fresher — keep it to one.",
      "Including father's name, date of birth and religion when the job did not ask for them.",
      "Using a heavily designed template for an online portal; ATS software may misread columns and icons.",
    ],
    template: "campus",
    faq: [
      { q: "Which resume format is best for freshers?", a: "Reverse-chronological, one page, with education and projects at the top. Recruiters scan for your degree, marks and what you have built." },
      { q: "Should a fresher write a career objective or a summary?", a: "A two-line objective naming the role and your strongest skill works well. Skip it if it would be generic." },
      { q: "How do I make a resume with no experience?", a: "Replace experience with projects, internships, industrial training, college societies and certifications. Each still gets bullets with results." },
    ],
    keywords: ["resume format for freshers", "fresher resume format", "resume for freshers", "fresher resume pdf", "first job resume"],
  },
  {
    slug: "engineering-fresher",
    title: "B.Tech / B.E. Fresher Resume Format — Engineering Template & Example",
    h1: "Resume format for B.Tech and B.E. freshers",
    description: "Engineering fresher resume format for B.Tech and B.E. students: technical skills, projects, internships and placement tips, with a sample. Free ATS-friendly template.",
    intro: "Campus placements and off-campus drives for engineers are filtered first by CGPA and skills, then by projects. An engineering fresher resume should make your branch, tech stack and two strongest projects visible in the top half of the page.",
    sections: [
      { name: "Header", what: "Name, phone, email, GitHub and LinkedIn. A portfolio or deployed project link is a strong signal." },
      { name: "Technical skills", what: "Grouped: Languages (Java, Python), Web/Frameworks, Databases, Tools (Git, Docker). Keep only what you can code in an interview." },
      { name: "Education", what: "B.Tech/B.E. branch, college, years, CGPA; Class XII and X marks. Add JEE or GATE rank only if it is strong." },
      { name: "Projects", what: "Two or three, each with the stack, your role in a team project, and a measurable result or scale." },
      { name: "Internships", what: "Company, role, dates, and what you shipped. Research internships and summer training count." },
      { name: "Achievements", what: "Hackathons, competitive programming ratings (Codeforces, LeetCode), papers and certifications." },
    ],
    sample: `TECHNICAL SKILLS
Languages: Java, Python, C++  ·  Web: React, Node.js, Spring Boot  ·  Data: SQL, MongoDB  ·  Tools: Git, Docker, AWS

PROJECTS
Smart Attendance System — Python, OpenCV, Flask
• Face-recognition attendance for 3 classrooms; 96% accuracy on 120 students
• Reduced roll-call time from 10 minutes to under 1 minute per lecture`,
    mistakes: [
      "Listing 20 technologies after one tutorial each — interviewers will ask about all of them.",
      "Describing projects by the syllabus topic rather than what you built and how well it worked.",
      "Leaving out GitHub links for code you are proud of.",
      "Hiding a good CGPA at the bottom or a weak one in a big font at the top — keep education in its standard place.",
    ],
    template: "developer",
    faq: [
      { q: "Should I mention my CGPA if it is low?", a: "Most campus drives have a cut-off and ask anyway, so include it. Put projects and skills first so they carry the page." },
      { q: "How many projects should an engineering fresher list?", a: "Two or three good ones beat six thin ones. Pick projects with a clear result or real users." },
      { q: "Is the same resume fine for service and product companies?", a: "Mostly, but reorder: service companies value CGPA and breadth; product companies look harder at projects, DSA and GitHub." },
    ],
    keywords: ["B.Tech fresher resume", "engineering fresher resume format", "BE fresher resume", "computer science fresher resume", "resume for campus placement"],
  },
  {
    slug: "bcom-fresher",
    title: "B.Com Fresher Resume Format (2026) — Free Template & Sample",
    h1: "Resume format for B.Com freshers",
    description: "B.Com fresher resume format with a sample for accounts, finance, banking and audit roles. Open a filled-in sample, make it yours and download it in Word or PDF. Free, no sign-up.",
    intro: "Accounts and finance recruiters look for accuracy and practical tools: Tally, GST returns, Excel and, increasingly, basic data skills. A B.Com resume should show you have used them, not just studied them.",
    sections: [
      { name: "Header", what: "Name, phone, email, city. LinkedIn is useful for finance roles." },
      { name: "Career objective", what: "Target role (accounts executive, audit assistant, banking) and your strongest tool or certification." },
      { name: "Education", what: "B.Com (specialisation), college, year and percentage; Class XII (Commerce) and Class X. CA/CMA/CS levels cleared, if any." },
      { name: "Skills", what: "Tally Prime, GST filing, TDS basics, MS Excel (VLOOKUP, pivot tables), bank reconciliation, typing speed." },
      { name: "Project", what: "One or two lines on a final-year project or a practice file, such as a GST reconciliation workbook. Skip it if you have enough internship work." },
      { name: "Internships / articleship", what: "Firm, dates and the work you handled: vouchers, reconciliations, GST returns filed, audits assisted." },
      { name: "Certifications", what: "Tally, NISM, GST practitioner or Excel courses, with the year." },
      { name: "Personal details and declaration (only if asked)", what: "Languages known, date of birth or a signed declaration, when the job notice or employer asks for them. Leave them out otherwise." },
    ],
    sampleTitle: "The two sections recruiters read first",
    sample: `SKILLS
Tally Prime · GST returns (GSTR-1, GSTR-3B) · Bank reconciliation · TDS basics · MS Excel (pivot tables, VLOOKUP) · Typing, 40 wpm

INTERNSHIP
Accounts Intern — Sample & Co., Chartered Accountants, Pune, May–Jul 2025
• Entered 600+ sales, purchase and expense vouchers in Tally Prime
• Reconciled bank accounts for 3 clients every month and listed unmatched entries
• Prepared GSTR-1 sales data for 8 small businesses ahead of filing dates`,
    mistakes: [
      "Writing “knowledge of accounting” instead of naming the tools and returns you have actually handled.",
      "Skipping Excel — almost every finance role tests it.",
      "Leaving out articleship or internship work because it felt routine; volume and accuracy are achievements here.",
    ],
    template: "campus",
    faq: [
      { q: "What skills should a B.Com fresher put on a resume?", a: "Tally, GST and TDS basics, Excel, bank reconciliation and communication. Add certifications that prove them." },
      { q: "Should I mention CA Inter or CMA levels?", a: "Yes — list levels cleared with the attempt year. They signal discipline even for non-CA roles." },
      { q: "Which template suits finance roles?", a: "A plain, single-column layout such as Campus or ATS Classic. Campus puts education first, which suits freshers. Finance recruiters prefer conservative formatting." },
      { q: "Should I add date of birth, father's name or a declaration?", a: "Only when the job notice or the employer asks. Most private companies don't need them. Some banks, colleges and government offices do, so the builder has both as optional sections." },
      { q: "Can I download the sample in Word?", a: "Yes. Open a sample, change it to your details, then download a Word or PDF copy. It's free and needs no sign-up. The Word copy uses one plain layout that is easy to edit." },
    ],
    keywords: ["B.Com fresher resume", "BCom fresher resume format", "accounts fresher resume", "commerce fresher resume", "Tally resume"],
    updated: "2026-12-28",
  },
  {
    slug: "government-job",
    title: "Resume Format for Government Jobs in India — Template & Tips",
    h1: "Resume format for government jobs",
    description: "Resume format for government jobs in India: when you need one, what to include, a document checklist, and office, research and teaching samples to edit. Free Word and PDF.",
    intro: "Most permanent government jobs are filled through an exam and an online form, with no resume. You are more likely to need one for contract, project and teaching posts, often along with the office's own form. The people reading it check your eligibility line by line, so clear facts beat design.",
    samplesNote: "These are our own samples, not official formats, and SecureCV is not linked to any government office. If the notice gives a form or a format, use that one.",
    sections: [
      { name: "Header", what: "Full name exactly as in your Class X certificate, a phone number you answer and a plain email address." },
      { name: "Career objective", what: "The exact post in the notice, then the qualification that makes you eligible for it. Two lines are enough." },
      { name: "Education", what: "Highest qualification first: subjects, board or university, year, and marks as printed on the marksheet. Give marks obtained and maximum marks if the form asks for them." },
      { name: "Skills", what: "What the notice asks for: typing speed in English or Hindi, MS Office, lab methods, or the classes and languages you can teach in." },
      { name: "Project or dissertation (research posts)", what: "The topic, the methods you used and what you found. Leave it out for office and teaching posts." },
      { name: "Experience", what: "Post, organisation, and exact start and end dates, then your duties. Eligibility can depend on the dates, so they must match your certificates." },
      { name: "Certificates", what: "CCC or another computer certificate, CTET or a state TET, GATE or NET, with the year." },
      { name: "Personal details (if asked)", what: "Date of birth, father's or mother's name, nationality, languages and address are the usual ones. Add your category only if the notice asks. Never print Aadhaar, PAN or bank account numbers." },
      { name: "Declaration (if asked)", what: "One line saying the information is true. Fill in the place and date, and sign it by hand after you have checked every line." },
    ],
    sampleTitle: "How to write education and experience",
    sample: `EDUCATION
B.A. (Economics, Political Science) — ABC Government College, Bhopal, 2022–2025 · 68.4% (1231/1800)
Class XII, Humanities (CBSE) — 2022 · 81.2% (406/500)
Class X (CBSE) — 2020 · 79.6% (398/500)

EXPERIENCE
Data Entry Assistant (contract) — Sample Public Library, Bhopal, 03/11/2025 – 30/06/2026
• Entered 9,000+ book and member records in Excel and checked each page against the paper register
• Scanned 1,200 old files and indexed them by year and subject`,
    guide: [
      {
        heading: "Do you need a resume at all?",
        bullets: [
          "Exam and commission recruitments, such as SSC and UPSC: apply through the online form. They don't ask for a resume.",
          "Contract office and data entry posts: some ask for a CV and their own form together, and some walk-in interviews ask you to bring a CV or a short bio-data.",
          "Project posts in research institutes: some take a CV by email. Others, including several CSIR and ICMR labs, have their own application form.",
          "Contract teaching posts: many Kendriya Vidyalayas give their own bio-data form for the walk-in interview. Use the sample to get your details ready, then copy them into that form.",
          "Public sector companies: this changes from one notice to the next, so go by the one you are answering.",
        ],
      },
      {
        heading: "Papers to keep ready",
        paragraphs: ["The notice has the final list. These come up again and again:"],
        bullets: [
          "Class X certificate, as proof of your date of birth",
          "Marksheets and certificates for every qualification you list",
          "Experience certificates that show your post and exact dates",
          "Category, EWS or disability certificate, if you are claiming one",
          "A no objection certificate, if you already have a job and the notice asks for it",
          "A photo ID and recent passport-size photos",
          "The originals, plus one set of photocopies that you have signed (self-attested)",
        ],
      },
      {
        heading: "What we checked",
        paragraphs: [
          "We read these recruitment notices in December 2026: National Testing Agency (office assistant), Ministry of Ayush and Karnataka's veterinary university (data entry operators), Department of Justice (scheme staff), ACTREC in Navi Mumbai (office assistant), IISER Kolkata and IIT Kanpur (project staff), CSIR-IICT and ICMR's Jodhpur institute (project staff), Kendriya Vidyalayas in Kharagpur, Kanchrapara and Warangal (contract teachers), and UPSC. Their rules can change, so always read the notice for your own post.",
        ],
      },
    ],
    mistakes: [
      "Sending only a resume when the notice has its own form. Applications in the wrong format can be rejected.",
      "Name spelt differently from the certificates, which causes trouble at document verification.",
      "Rounded or missing dates for experience when the post has an experience cut-off.",
      "Sidebars, icons and skill bars. A plain page prints and photocopies cleanly.",
      "Printing Aadhaar, PAN or bank account numbers on a page that many people will handle.",
      "Paying an agent to “prepare” an application. Pay only the official fee, on the official portal.",
    ],
    template: "campus",
    faq: [
      { q: "Do government jobs need a resume?", a: "Exam-based recruitments use an online form and don't ask for one. Contract, project and consultant posts often ask for a CV or bio-data, sometimes along with their own form. The notice tells you which." },
      { q: "Is this an official government resume format?", a: "No. There is no single official format, and SecureCV is not linked to any government office. If the notice gives a format, use that one." },
      { q: "Should I add a photo?", a: "Only if the notice asks for one. Many forms have a box for it, and walk-in interviews often ask you to bring a passport-size photo." },
      { q: "Is a declaration necessary?", a: "Only when the notice or form asks for one, and many government forms do. Two of our samples end with one, with the place, date and signature left blank for you." },
      { q: "Should I write my Aadhaar or PAN number?", a: "No. Keep ID numbers off your resume. If the notice asks for photo ID, attach a copy or show the card itself." },
      { q: "Can I download the sample in Word?", a: "Yes. Open a sample, change it to your details, then download a Word or PDF copy. It's free and needs no sign-up. The Word copy uses one plain layout that is easy to edit." },
    ],
    keywords: ["resume format for government job", "government job resume", "resume for govt job India", "PSU resume format", "sarkari naukri resume"],
    related: [
      { href: "/resume-format/biodata/", label: "Biodata format for a job", text: "For posts that ask for a bio-data and don't give a form." },
      { href: "/resume-format/fresher/", label: "Resume format for freshers", text: "For company jobs." },
    ],
    updated: "2026-12-29",
  },
  {
    slug: "biodata",
    title: "Biodata Format for Job (Word & PDF) — Free Download with Sample",
    h1: "Biodata format for a job",
    description: "Free biodata format for job applications: download it in Word or PDF, see a filled-in sample, and learn what to write in each section and when to send a resume instead.",
    intro: "In India “biodata” usually means a short document focused on personal details, still requested by some small businesses, schools, local offices, walk-in interviews and government contractual posts. Corporate jobs expect a resume instead. Download the free format below, fill it in with your own details, and use it only when an employer asks for a biodata.",
    sections: [
      { name: "Photo (optional)", what: "A recent passport-size photo in the top-right corner, only if the employer asks for one or the format has a box for it." },
      { name: "Post applied for", what: "The exact post name from the advertisement, at the top, so the office can file your biodata correctly." },
      { name: "Personal details", what: "Name, date of birth (DD/MM/YYYY), gender, nationality and languages known. Father's name and marital status only if requested." },
      { name: "Contact details", what: "Full postal address with PIN code, a mobile number you answer, and a simple email address based on your name." },
      { name: "Career objective (optional)", what: "One line naming the post and what you bring, e.g. “To work as a junior technician using my diploma training in machining.”" },
      { name: "Educational qualifications", what: "A small table: qualification, board or university, year of passing and marks (% or CGPA), highest first." },
      { name: "Work experience or training", what: "Organisation, designation and dates, most recent first, with one or two lines on your duties. Apprenticeships and industrial training count." },
      { name: "Skills", what: "Computer skills, typing speed, machines or tools you can operate, driving licence, whatever the post needs." },
      { name: "Hobbies (optional)", what: "Two or three, only if the format asks. Keep them genuine; interviewers sometimes ask about them." },
      { name: "Declaration", what: "One line confirming the details are true, with place, date and your signature (sign by hand after printing)." },
    ],
    sampleTitle: "Filled-in biodata sample (fictional details)",
    sample: `BIODATA

Post applied for:  Junior Technician (Mechanical)

PERSONAL DETAILS
Name:              Ravi Kumar
Date of birth:     14/08/2003
Gender:            Male
Nationality:       Indian
Languages known:   Telugu, Hindi, English (read, write, speak)

CONTACT DETAILS
Address:           House No. 12-3, Sample Colony, Warangal, Telangana 506002
Mobile:            +91 90000 00000
Email:             ravi.kumar@example.com

CAREER OBJECTIVE
To work as a junior technician in a manufacturing unit, using my diploma training in machining and maintenance.

EDUCATIONAL QUALIFICATIONS
Qualification                 Board / University    Year   Marks
Diploma, Mechanical Engg.     SBTET Telangana       2024   78%
SSC (Class X)                 BSE Telangana         2021   9.2 GPA

TRAINING AND EXPERIENCE
Apprentice (Machine Shop), Sample Engineering Works, Warangal · Jul 2024 to Jun 2025
• Operated lathe and drilling machines and kept the daily production log
• Assisted with preventive maintenance of six machines

SKILLS
Lathe and drilling operation, AutoCAD (basic), MS Word and Excel, two-wheeler driving licence

HOBBIES
Cricket, repairing small electronic gadgets

DECLARATION
I hereby declare that the information given above is true to the best of my knowledge and belief.

Place: Warangal                                        (Ravi Kumar)
Date:  __/__/____                                       Signature`,
    downloads: [
      { href: "/downloads/biodata-format-blank.docx", label: "Blank biodata format (Word)", note: "Editable .docx file. Fill it in on your computer or phone, then print or save as PDF." },
      { href: "/downloads/biodata-format-blank.pdf", label: "Blank biodata format (PDF)", note: "Print it and fill it in by hand in blue or black ink." },
      { href: "/downloads/biodata-format-sample.pdf", label: "Filled-in sample (PDF)", note: "The sample above as a one-page PDF. All details are fictional." },
    ],
    guide: [
      {
        heading: "Biodata, resume or CV: which one to send",
        bullets: [
          "Biodata: personal details first, then education and experience. Used mainly in India for small businesses, schools, local offices, walk-in interviews and some contractual government posts.",
          "Resume: one or two pages about your skills, projects and experience. Expected by companies, IT and corporate jobs, and online job portals.",
          "CV: a longer, complete record of education, research and publications. Used for academic, research and some international roles.",
          "If the advertisement says “resume” or “CV”, or you apply through a company website, send a resume. Use a biodata only when it is asked for.",
        ],
      },
      {
        heading: "How to fill in the biodata format",
        bullets: [
          "Copy the post name exactly as it appears in the advertisement or notice.",
          "Write dates as DD/MM/YYYY and give marks the way your marksheet shows them (percentage or CGPA).",
          "List qualifications from the highest to the lowest, and experience from the latest to the oldest.",
          "Check your mobile number and email twice; this is how the office will call you for the interview.",
          "Leave out religion, caste, height, weight and family income unless the form specifically asks for them.",
          "Print on plain white A4 paper, sign the declaration by hand, and keep a copy for yourself.",
        ],
      },
      {
        heading: "When a biodata is the right choice",
        paragraphs: [
          "A biodata works when the employer wants your personal and contact details on one page: a school hiring a teacher, a shop or factory hiring staff, a local office hiring on contract, or a walk-in interview that asks you to bring a biodata. For any job that asks for a resume, use the resume builder instead; it takes the same details and lays them out the way recruiters and applicant tracking systems expect.",
        ],
      },
    ],
    mistakes: [
      "Sending a biodata for a corporate or IT job — use a resume there.",
      "Sending a marriage biodata (family background, horoscope) for a job.",
      "Adding religion, caste, height or other sensitive details nobody asked for.",
      "Leaving the post applied for blank, so the office cannot tell which vacancy you mean.",
      "Out-of-date contact details or a casual email address.",
      "Forgetting to sign and date the declaration.",
    ],
    template: "minimalist",
    faq: [
      { q: "Where can I download a biodata format for a job?", a: "On this page: a blank format in Word (.docx) and PDF, plus a filled-in sample PDF. They are free and need no sign-up." },
      { q: "What is the difference between a biodata, resume and CV?", a: "A biodata focuses on personal details and is used mainly in India for some local and government posts. A resume is a one-to-two page summary of skills and experience for most jobs. A CV is a longer, complete academic and professional record, used for research and academia." },
      { q: "Is a job biodata the same as a marriage biodata?", a: "No. A marriage biodata covers family and personal background. A job biodata covers the post you are applying for, your qualifications, experience and skills. Never send a marriage biodata for a job." },
      { q: "What should I write in the declaration?", a: "One sentence such as “I hereby declare that the information given above is true to the best of my knowledge and belief”, followed by the place, the date and your signature." },
      { q: "Should a biodata include a photo?", a: "Only if requested. Many biodata formats include a passport-size photo box, so leave space in the top-right corner if the employer asks for one." },
      { q: "Can I make a biodata with SecureCV?", a: "Yes. Download the Word format on this page, or pick the Minimalist or ATS Classic template in the builder, put personal details in the summary section and education and experience in their sections, then download the PDF." },
    ],
    keywords: ["biodata format for job", "biodata for job", "job biodata format", "biodata format download", "biodata format pdf", "biodata vs resume"],
    related: [
      { href: "/resume-format/fresher/", label: "Resume format for freshers", text: "For company and IT jobs that ask for a resume." },
      { href: "/resume-format/government-job/", label: "Resume format for government jobs", text: "For government posts that accept a resume." },
      { href: "/jobs/", label: "Fresher jobs", text: "Open fresher jobs across India, refreshed daily." },
    ],
    updated: "2026-12-20",
  },
  {
    slug: "internship",
    title: "Resume Format for Internship — BTech 2nd & 3rd Year Samples",
    h1: "Resume format for an internship",
    description: "Internship resume format for students, with full samples for 2nd and 3rd year BTech: what to include with no work experience, mistakes to avoid and a free one-page template.",
    intro: "Internship recruiters know you are still studying. They are looking for curiosity, coursework applied to real problems and the ability to finish what you start. A one-page resume with projects, relevant courses and activities does that. Below are complete samples for a 2nd-year and a 3rd-year BTech student, and a link to internships that are open right now.",
    sections: [
      { name: "Header", what: "Name, phone, college email or personal email, LinkedIn/GitHub/portfolio." },
      { name: "Objective", what: "The internship you want and the dates you are available — recruiters filter on availability." },
      { name: "Education", what: "Current degree, year of study, semesters completed and CGPA; relevant coursework in one line; Class XII marks." },
      { name: "Experience (if any)", what: "A previous internship, research project with a professor, or freelance work, with two bullets each." },
      { name: "Projects", what: "Course, personal or hackathon projects with tools and an outcome." },
      { name: "Activities & leadership", what: "Clubs, fests, NSS/NCC, volunteering — with what you organised or led, and scale." },
      { name: "Skills", what: "Tools and languages you have used in those projects and activities." },
    ],
    sampleTitle: "Short sample (non-engineering student)",
    sample: `OBJECTIVE
Second-year BBA student seeking a 2-month marketing internship (May–June 2027).

ACTIVITIES
Marketing Head — Annual College Fest, 2026
• Ran Instagram campaign that grew followers from 1.2k to 4.8k in six weeks
• Secured ₹1.5 lakh in sponsorship from 6 local businesses`,
    samples: [
      {
        title: "Sample: 2nd-year BTech (Computer Science), first internship",
        text: `ANANYA REDDY
B.Tech Computer Science and Engineering, 2nd year · Sample Institute of Technology, Hyderabad
ananya.reddy@example.com · +91 90000 00000 · github.com/your-username · linkedin.com/in/your-name

OBJECTIVE
Second-year CSE student seeking a 6–8 week summer internship (May–July 2027) in web development.

EDUCATION
B.Tech, Computer Science and Engineering — Sample Institute of Technology, 2025–2029
CGPA 8.6/10 (3 semesters) · Relevant coursework: Data Structures, OOP in Java, Database Systems
Class XII (State Board) — 95% · 2025

PROJECTS
Hostel Mess Feedback App — React, Firebase
• Built a web app for students to rate daily meals; 120+ hostel residents used it in the first month
• Added a weekly summary chart that the mess committee used to change two menu items
Expense Splitter — Java
• Command-line tool that splits shared bills among friends, with unit tests for the split logic

ACTIVITIES
Core member, Coding Club — organised two beginner workshops with about 80 attendees each
Volunteer, NSS — taught basic computer skills at a local school on weekends (2025–26)

SKILLS
Languages: Java, JavaScript, Python (basic) · Web: HTML, CSS, React · Tools: Git, Firebase, VS Code`,
      },
      {
        title: "Sample: 3rd-year BTech (Electronics), with a previous internship",
        text: `ROHAN VERMA
B.Tech Electronics and Communication Engineering, 3rd year · Sample College of Engineering, Pune
rohan.verma@example.com · +91 90000 00000 · github.com/your-username

OBJECTIVE
Third-year ECE student seeking a 2-month summer internship (May–June 2027) in embedded systems or IoT.

EDUCATION
B.Tech, Electronics and Communication — Sample College of Engineering, 2024–2028
CGPA 8.1/10 (5 semesters) · Relevant coursework: Microprocessors, DSP, Embedded Systems, Computer Networks

EXPERIENCE
Summer Intern — Sample Automation Pvt. Ltd., Pune · May–June 2026
• Wrote C firmware for an STM32 board that logs readings from 8 temperature sensors to an SD card
• Cut data-logging errors from about 5% to under 1% by adding checksum validation

PROJECTS
Smart Irrigation Controller — ESP32, MQTT, Python
• Soil-moisture based watering for the college garden; used about 30% less water over six weeks
Line-Following Robot — Arduino, PID control
• Placed 2nd of 24 teams in the college robotics competition, 2025

SKILLS
Languages: C, C++, Python · Hardware: Arduino, ESP32, STM32, oscilloscope · Tools: KiCad, MATLAB, Git

ACHIEVEMENTS
Finalist, inter-college hackathon (2025) · Online certificate in Internet of Things (2025)`,
      },
    ],
    guide: [
      {
        heading: "What changes between 2nd and 3rd year",
        bullets: [
          "2nd year: you may have no internship yet. Lead with education and relevant coursework, then one or two projects and your clubs or fests. Recruiters look for basics done well and the ability to finish a project.",
          "3rd year: put a previous internship or research project above projects, if you have one. Show two or three projects with numbers, and narrow your skills to the role (web, data, embedded, core).",
          "Both years: state the internship dates you are free, keep it to one page, and send a PDF.",
        ],
      },
      {
        heading: "Where BTech students find internships",
        paragraphs: [
          "Your college placement or training cell, company career pages, and government programmes all post internships; many summer roles are filled months before the break, so start applying early. Our internships page lists open internships in India from company career pages and job boards, refreshed every day.",
        ],
      },
    ],
    mistakes: [
      "Not stating availability dates.",
      "Leaving out college activities, which are often the best evidence of initiative at this stage.",
      "Listing every subject instead of three or four courses that match the internship.",
      "Sending the same resume for a coding and a marketing internship — reorder projects and skills for each.",
    ],
    template: "nordic",
    faq: [
      { q: "What should I put on an internship resume with no experience?", a: "Projects, relevant coursework, college activities, volunteering and certifications. Each gets one or two bullets about what you did." },
      { q: "How long should an internship resume be?", a: "One page." },
      { q: "Can a 2nd-year BTech student get an internship?", a: "Yes. Many companies, startups, research labs and college programmes take 2nd-year students for summer internships. One finished project and clear availability dates make a big difference." },
      { q: "Should I mention my CGPA on an internship resume?", a: "Yes, with the number of semesters it covers (e.g. “8.1/10, 5 semesters”). Many internship filters ask for it." },
      { q: "Do I need a cover letter for an internship?", a: "Not always, but a short message on why that company and that role noticeably improves response rates." },
    ],
    keywords: ["resume format for internship", "internship resume", "internship resume for btech students", "2nd year btech internship resume", "3rd year engineering internship resume", "student resume for internship"],
    headerLink: { href: "/jobs/internships/", label: "See open internships" },
    related: [
      { href: "/jobs/internships/", label: "Internships for BTech students", text: "Open internships in India, refreshed daily." },
      { href: "/resume-format/engineering-fresher/", label: "B.Tech fresher resume format", text: "For final-year students applying for full-time jobs." },
    ],
    updated: "2026-12-20",
  },
];

export function getResumeFormat(slug: string): ResumeFormat | undefined {
  return RESUME_FORMATS.find((f) => f.slug === slug);
}
