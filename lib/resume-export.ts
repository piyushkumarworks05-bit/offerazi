import "server-only";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { AlignmentType, BorderStyle, Document, Packer, Paragraph, TextRun } from "docx";
import type { Section } from "@/lib/resume-core";

/**
 * Clean, single-column, ATS-friendly resume files (deliberately NOT the filmi look):
 * standard fonts, real text, no tables, no columns, no images.
 */

/** The PDF's built-in fonts only cover Western characters; swap or drop the rest. */
function pdfSafe(s: string) {
  return s
    .replace(/₹\s?/g, "Rs. ")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\x20-\x7E•]/g, "");
}

function wrap(text: string, font: PDFFont, size: number, width: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) <= width || !line) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function resumePdf(sections: Section[], title: string) {
  const doc = await PDFDocument.create();
  doc.setTitle(pdfSafe(title));
  doc.setCreator("Offerazi");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const [W, H, M] = [595.28, 841.89, 50];
  const contentW = W - 2 * M;
  let page: PDFPage = doc.addPage([W, H]);
  let y = H - M;

  const ensure = (h: number) => {
    if (y - h < M) {
      page = doc.addPage([W, H]);
      y = H - M;
    }
  };
  const write = (text: string, opts: { font?: PDFFont; size?: number; indent?: number; gap?: number; center?: boolean } = {}) => {
    const font = opts.font ?? regular;
    const size = opts.size ?? 10.5;
    const indent = opts.indent ?? 0;
    const lh = size * 1.35;
    for (const l of wrap(pdfSafe(text), font, size, contentW - indent)) {
      ensure(lh);
      const x = opts.center ? (W - font.widthOfTextAtSize(l, size)) / 2 : M + indent;
      page.drawText(l, { x, y: y - size, size, font, color: rgb(0.1, 0.1, 0.1) });
      y -= lh;
    }
    y -= opts.gap ?? 2;
  };

  for (const s of sections) {
    if (s.heading === null) {
      s.blocks.forEach((b, i) => write(b.text, i === 0 ? { font: bold, size: 18, center: true, gap: 4 } : { size: 10, center: true }));
      y -= 6;
      continue;
    }
    ensure(30);
    y -= 8;
    write(s.heading.toUpperCase(), { font: bold, size: 11.5, gap: 0 });
    page.drawLine({ start: { x: M, y: y + 1 }, end: { x: W - M, y: y + 1 }, thickness: 0.7, color: rgb(0.55, 0.55, 0.55) });
    y -= 6;
    for (const b of s.blocks) {
      if (b.bullet) {
        ensure(14);
        page.drawText("•", { x: M + 2, y: y - 10.5, size: 10.5, font: regular, color: rgb(0.1, 0.1, 0.1) });
        write(b.text, { indent: 14 });
      } else write(b.text);
    }
  }
  return doc.save();
}

export async function resumeDocx(sections: Section[], title: string) {
  const children: Paragraph[] = [];
  for (const s of sections) {
    if (s.heading === null) {
      s.blocks.forEach((b, i) =>
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: i === 0 ? 80 : 40 },
            children: [new TextRun({ text: b.text, bold: i === 0, size: i === 0 ? 34 : 20 })],
          }),
        ),
      );
      continue;
    }
    children.push(
      new Paragraph({
        spacing: { before: 240, after: 100 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "888888", space: 2 } },
        children: [new TextRun({ text: s.heading.toUpperCase(), bold: true, size: 23 })],
      }),
    );
    for (const b of s.blocks) {
      children.push(
        new Paragraph({
          bullet: b.bullet ? { level: 0 } : undefined,
          spacing: { after: 60 },
          children: [new TextRun({ text: b.text, size: 21 })],
        }),
      );
    }
  }
  const doc = new Document({
    title,
    creator: "Offerazi",
    styles: { default: { document: { run: { font: "Calibri" } } } },
    sections: [{ properties: { page: { margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 } } }, children }],
  });
  return Packer.toBuffer(doc);
}
