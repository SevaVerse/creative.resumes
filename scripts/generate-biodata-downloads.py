"""Builds the biodata downloads in public/downloads/ (linked from /resume-format/biodata/).

    python3 scripts/generate-biodata-downloads.py        # needs python-docx
    soffice --headless --convert-to pdf --outdir public/downloads public/downloads/*.docx
    rm public/downloads/biodata-format-sample.docx   # only the sample PDF is linked

Writes a blank format and a filled-in sample. Every detail in the sample is fictional.
"""
import sys
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "public/downloads")
BLANK = "______________________________"

SAMPLE = {
    "Post applied for": "Junior Technician (Mechanical)",
    "Name": "Ravi Kumar",
    "Date of birth": "14/08/2003",
    "Gender": "Male",
    "Nationality": "Indian",
    "Languages known": "Telugu, Hindi, English (read, write, speak)",
    "Address": "House No. 12-3, Sample Colony, Warangal, Telangana 506002",
    "Mobile": "+91 90000 00000",
    "Email": "ravi.kumar@example.com",
    "objective": "To work as a junior technician in a manufacturing unit, using my diploma training in machining and maintenance.",
    "education": [
        ("Diploma, Mechanical Engineering", "SBTET Telangana", "2024", "78%"),
        ("SSC (Class X)", "BSE Telangana", "2021", "9.2 GPA"),
    ],
    "experience": [
        ("Sample Engineering Works, Warangal", "Apprentice (Machine Shop)", "Jul 2024 to Jun 2025",
         "Operated lathe and drilling machines and kept the daily production log; assisted with preventive maintenance of six machines."),
    ],
    "skills": "Lathe and drilling operation, AutoCAD (basic), MS Word and Excel, two-wheeler driving licence",
    "hobbies": "Cricket, repairing small electronic gadgets",
    "place": "Warangal",
}

PERSONAL = ["Name", "Date of birth", "Gender", "Nationality", "Languages known"]
CONTACT = ["Address", "Mobile", "Email"]


def set_cell_border(cell, size=6):
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = OxmlElement("w:tcBorders")
    for edge in ("top", "left", "bottom", "right"):
        el = OxmlElement(f"w:{edge}")
        el.set(qn("w:val"), "single")
        el.set(qn("w:sz"), str(size))
        el.set(qn("w:color"), "444444")
        borders.append(el)
    tc_pr.append(borders)


def fix_widths(table, widths):
    """Column widths that both Word and LibreOffice respect (grid columns plus every cell)."""
    table.autofit = False
    grid_el = table._tbl.tblGrid
    for i, col in enumerate(grid_el.findall(qn("w:gridCol"))):
        col.set(qn("w:w"), str(int(widths[i].twips)))
    for row in table.rows:
        for i, cell in enumerate(row.cells):
            cell.width = widths[i]


def heading(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(3)
    run = p.add_run(text.upper())
    run.bold = True
    run.font.size = Pt(11)
    # Rule under the heading.
    p_pr = p._p.get_or_add_pPr()
    bdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "6")
    bottom.set(qn("w:color"), "888888")
    bdr.append(bottom)
    p_pr.append(bdr)


def label_rows(doc, labels, data):
    table = doc.add_table(rows=0, cols=2)
    for label in labels:
        row = table.add_row().cells
        row[0].width = Cm(4.2)
        row[1].width = Cm(12.3)
        row[0].paragraphs[0].add_run(f"{label}:").bold = True
        row[1].paragraphs[0].add_run(data.get(label, BLANK) if data else BLANK)
        if not data and label == "Address":
            row[1].add_paragraph(BLANK)
    fix_widths(table, [Cm(4.2), Cm(12.8)])
    return table


def grid(doc, headers, rows, widths):
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.width = widths[i]
        cell.paragraphs[0].add_run(h).bold = True
        set_cell_border(cell)
    for r in rows:
        cells = table.add_row().cells
        for i, v in enumerate(r):
            cells[i].width = widths[i]
            cells[i].paragraphs[0].add_run(v)
            set_cell_border(cells[i])
    fix_widths(table, widths)


def build(sample):
    data = SAMPLE if sample else None
    doc = Document()
    sec = doc.sections[0]
    sec.page_height, sec.page_width = Cm(29.7), Cm(21.0)
    sec.left_margin = sec.right_margin = Cm(2.0)
    sec.top_margin = sec.bottom_margin = Cm(1.6)
    style = doc.styles["Normal"]
    style.font.name = "Arial"
    style.font.size = Pt(10.5)
    style.paragraph_format.space_after = Pt(2)

    if sample:
        note = doc.add_paragraph()
        note.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = note.add_run("SAMPLE: all details below are fictional. Replace them with your own.")
        r.italic = True
        r.font.size = Pt(9)

    # Title, post applied for, and a photo box on the right.
    top = doc.add_table(rows=1, cols=2)
    left, right = top.rows[0].cells
    left.width, right.width = Cm(13.0), Cm(3.5)
    t = left.paragraphs[0]
    tr = t.add_run("BIODATA")
    tr.bold = True
    tr.font.size = Pt(20)
    p = left.add_paragraph()
    p.add_run("Post applied for: ").bold = True
    p.add_run(data["Post applied for"] if data else BLANK)
    right.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
    box = right.paragraphs[0].add_run("\n\nPhoto\n(passport size,\nif asked)\n\n")
    box.font.size = Pt(8)
    set_cell_border(right)
    fix_widths(top, [Cm(13.5), Cm(3.5)])

    heading(doc, "Personal details")
    label_rows(doc, PERSONAL, data)
    heading(doc, "Contact details")
    label_rows(doc, CONTACT, data)

    heading(doc, "Career objective")
    doc.add_paragraph(data["objective"] if data else BLANK * 2)

    heading(doc, "Educational qualifications")
    edu = data["education"] if data else [("", "", "", "")] * 4
    grid(doc, ["Qualification", "Board / University", "Year", "Marks (% / CGPA)"], edu, [Cm(6.0), Cm(5.0), Cm(2.0), Cm(4.0)])

    heading(doc, "Work experience / training")
    exp = [(o, d, dt) for o, d, dt, _ in data["experience"]] if data else [("", "", "")] * 3
    grid(doc, ["Organisation", "Designation", "Period"], exp, [Cm(6.5), Cm(5.5), Cm(5.0)])
    if data:
        doc.add_paragraph(data["experience"][0][3])

    heading(doc, "Skills")
    doc.add_paragraph(data["skills"] if data else BLANK * 2)
    heading(doc, "Hobbies (optional)")
    doc.add_paragraph(data["hobbies"] if data else BLANK * 2)

    heading(doc, "Declaration")
    doc.add_paragraph("I hereby declare that the information given above is true to the best of my knowledge and belief.")
    sig = doc.add_table(rows=2, cols=2)
    sig.rows[0].cells[0].paragraphs[0].add_run(f"Place: {data['place'] if data else '________________'}")
    sig.rows[1].cells[0].paragraphs[0].add_run("Date:  ____ / ____ / ________")
    name_cell = sig.rows[0].cells[1].paragraphs[0]
    name_cell.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    name_cell.add_run(f"({data['Name']})" if data else "(Your name)")
    s2 = sig.rows[1].cells[1].paragraphs[0]
    s2.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    s2.add_run("Signature")
    fix_widths(sig, [Cm(8.5), Cm(8.5)])
    return doc


OUT.mkdir(parents=True, exist_ok=True)
for name, sample in (("biodata-format-blank.docx", False), ("biodata-format-sample.docx", True)):
    doc = build(sample)
    props = doc.core_properties
    props.author = "SecureCV"
    props.title = "Biodata format for job" + (" (sample, fictional details)" if sample else "")
    props.comments = "Free biodata format from securecv.co.in"
    doc.save(OUT / name)
    print("wrote", OUT / name)
