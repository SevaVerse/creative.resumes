import { dateRange, filledDetails, hasExperience, toLines } from "@/components/templates/shared";
import type { ResumeData } from "@/types/resume";
import { zipStored } from "./zip";

// Builds the Word copy of a resume in the browser: nothing is sent to the server. It uses one plain,
// single-column layout whichever template is chosen, so it stays easy to edit and safe for ATS software.

export const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const OFFICE_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PACKAGE = "http://schemas.openxmlformats.org/package/2006";
const XML_HEAD = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n`;

// A4 with 2 cm side margins, in twentieths of a point.
const PAGE = { width: 11906, height: 16838, side: 1134, top: 964 };
const TEXT_WIDTH = PAGE.width - 2 * PAGE.side;

/** Escapes text for XML and drops the control characters XML 1.0 forbids (pasted text can hold them). */
function esc(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

type Run = { text: string; bold?: boolean } | "tab";

function paragraph(style: string | null, runs: Run[], props = ""): string {
  const pPr = `${style ? `<w:pStyle w:val="${style}"/>` : ""}${props}`;
  const body = runs
    .map((r) => (r === "tab" ? "<w:r><w:tab/></w:r>" : `<w:r>${r.bold ? "<w:rPr><w:b/></w:rPr>" : ""}<w:t xml:space="preserve">${esc(r.text)}</w:t></w:r>`))
    .join("");
  return `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ""}${body}</w:p>`;
}

const plain = (text: string) => paragraph(null, [{ text }]);
const heading = (text: string) => paragraph("Heading1", [{ text }]);
const bullets = (text?: string) => toLines(text).map((line) => paragraph("ListBullet", [{ text: line }]));

function documentXml(data: ResumeData, educationFirst: boolean): string {
  const contact = [data.phone, data.email, data.linkedin, data.website].map((c) => c.trim()).filter(Boolean);
  const skills = data.skills.map((s) => s.name.trim()).filter(Boolean);
  const details = filledDetails(data.personalDetails);

  const education = data.education.trim() ? [heading("Education"), ...toLines(data.education).map(plain)] : [];
  const skillLines = skills.length > 0 ? [heading("Skills"), plain(skills.join(" • "))] : [];
  const projects = data.projects?.trim() ? [heading("Projects"), ...bullets(data.projects)] : [];
  const experience = hasExperience(data.experiences)
    ? [
        heading(educationFirst ? "Internships and Experience" : "Experience"),
        ...data.experiences.filter((e) => e.title || e.company || e.details).flatMap((e) => {
          const dates = dateRange(e);
          const runs: Run[] = [];
          if (e.title) runs.push({ text: e.title, bold: true });
          if (e.company) runs.push({ text: `${e.title ? ", " : ""}${e.company}` });
          if (dates) runs.push("tab", { text: dates });
          return [
            paragraph(null, runs, `<w:keepNext/><w:tabs><w:tab w:val="right" w:pos="${TEXT_WIDTH}"/></w:tabs>`),
            ...bullets(e.details),
          ];
        }),
      ]
    : [];

  const body = [
    paragraph("Title", [{ text: data.name }]),
    ...(contact.length > 0 ? [paragraph("Contact", [{ text: contact.join("  |  ") }])] : []),
    ...(data.summary.trim() ? [heading(educationFirst ? "Career Objective" : "Summary"), ...toLines(data.summary).map(plain)] : []),
    ...(educationFirst ? [...education, ...skillLines, ...projects, ...experience] : [...skillLines, ...experience, ...projects, ...education]),
    ...(data.certifications?.trim() ? [heading("Certifications and Achievements"), ...bullets(data.certifications)] : []),
    ...(details.length > 0
      ? [
          heading("Personal Details"),
          ...details.map((d) => paragraph(null, [...(d.label.trim() ? [{ text: `${d.label.trim()}: `, bold: true }] : []), { text: d.value }])),
        ]
      : []),
    ...(data.declaration?.text.trim()
      ? [
          heading("Declaration"),
          ...toLines(data.declaration.text).map(plain),
          paragraph(null, [{ text: `Place: ${data.declaration.place}` }], `<w:keepNext/><w:spacing w:before="160" w:after="0"/>`),
          paragraph(null, [{ text: `Date: ${data.declaration.date}` }, "tab", { text: `(${data.name})` }], `<w:tabs><w:tab w:val="right" w:pos="${TEXT_WIDTH}"/></w:tabs>`),
        ]
      : []),
  ].join("");

  return `${XML_HEAD}<w:document xmlns:w="${W_NS}"><w:body>${body}<w:sectPr><w:pgSz w:w="${PAGE.width}" w:h="${PAGE.height}"/><w:pgMar w:top="${PAGE.top}" w:right="${PAGE.side}" w:bottom="${PAGE.top}" w:left="${PAGE.side}" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}

const STYLES = `${XML_HEAD}<w:styles xmlns:w="${W_NS}">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-IN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="40" w:line="259" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="20" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr><w:rPr><w:b/><w:sz w:val="38"/><w:szCs w:val="38"/></w:rPr></w:style>
<w:style w:type="paragraph" w:customStyle="1" w:styleId="Contact"><w:name w:val="Contact"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="60"/><w:jc w:val="center"/></w:pPr><w:rPr><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="666666"/></w:pBdr><w:spacing w:before="180" w:after="70"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:caps/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="ListBullet"><w:name w:val="List Bullet"/><w:basedOn w:val="Normal"/><w:pPr><w:numPr><w:numId w:val="1"/></w:numPr><w:ind w:left="340" w:hanging="227"/></w:pPr></w:style>
</w:styles>`;

const NUMBERING = `${XML_HEAD}<w:numbering xmlns:w="${W_NS}"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="340" w:hanging="227"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;

const CONTENT_TYPES = `${XML_HEAD}<Types xmlns="${PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${DOCX_MIME}.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;

const RELS = `${XML_HEAD}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${OFFICE_REL}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="${PACKAGE}/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`;

const DOCUMENT_RELS = `${XML_HEAD}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${OFFICE_REL}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${OFFICE_REL}/numbering" Target="numbering.xml"/></Relationships>`;

/** The .docx file's bytes. `educationFirst` follows the fresher order (Campus template). */
export function buildResumeDocx(data: ResumeData, educationFirst: boolean): Uint8Array<ArrayBuffer> {
  const title = esc(data.name.trim() ? `${data.name.trim()} - Resume` : "Resume");
  const core = `${XML_HEAD}<cp:coreProperties xmlns:cp="${PACKAGE}/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${title}</dc:title><dc:creator>${esc(data.name.trim())}</dc:creator></cp:coreProperties>`;
  return zipStored([
    { path: "[Content_Types].xml", text: CONTENT_TYPES },
    { path: "_rels/.rels", text: RELS },
    { path: "word/document.xml", text: documentXml(data, educationFirst) },
    { path: "word/_rels/document.xml.rels", text: DOCUMENT_RELS },
    { path: "word/styles.xml", text: STYLES },
    { path: "word/numbering.xml", text: NUMBERING },
    { path: "docProps/core.xml", text: core },
  ]);
}
