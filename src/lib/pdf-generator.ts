import type { Course, Lesson } from "@/types/lms";

function escapePdfText(value: string): string {
  return value
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxChars) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a valid single-page PDF Blob containing a structured lesson handout.
 * Zero external dependencies — opens natively in browser/desktop PDF viewers.
 */
export function generateLessonPdfBlob(course: Course, lesson: Lesson): Blob {
  const commands: string[] = [];
  let y = 760;

  const pushText = (
    text: string,
    size: number,
    font: "F1" | "F2",
    x = 52
  ): void => {
    if (y < 60) return;
    commands.push("BT");
    commands.push(`/${font} ${size} Tf`);
    commands.push(`${x} ${y} Td`);
    commands.push(`(${escapePdfText(text)}) Tj`);
    commands.push("ET");
    y -= Math.round(size * 1.48);
  };

  pushText("KELASMAJU AKADEMI - MODUL BELAJAR RESMI", 10, "F2");
  y -= 6;
  commands.push(
    "0.01 0.41 0.63 RG 1.5 w 52 " + (y + 10) + " m 560 " + (y + 10) + " l S"
  );
  y -= 10;

  for (const line of wrapText(course.title, 58)) {
    pushText(line, 16, "F2");
  }
  pushText(
    `Kategori: ${course.categoryLabel}  |  Level: ${course.level}`,
    10,
    "F1"
  );
  y -= 10;

  for (const line of wrapText(lesson.pdfTitle, 64)) {
    pushText(line, 13, "F2");
  }
  pushText(
    `Materi: ${lesson.title} (${lesson.durationMinutes} menit)`,
    10,
    "F1"
  );
  y -= 12;

  pushText("Ringkasan Materi", 12, "F2");
  for (const line of wrapText(lesson.summary, 84)) {
    pushText(line, 10, "F1");
  }
  y -= 8;

  pushText("Poin Kunci", 12, "F2");
  for (const point of lesson.keyPoints) {
    for (const line of wrapText(`- ${point}`, 82)) {
      pushText(line, 10, "F1");
    }
  }
  y -= 8;

  pushText("Pembahasan Lengkap", 12, "F2");
  for (const paragraph of lesson.readingBody) {
    for (const line of wrapText(paragraph, 84)) {
      pushText(line, 10, "F1");
    }
    y -= 6;
  }

  if (lesson.codeSnippet) {
    y -= 4;
    pushText("Contoh Kode / Rumus", 12, "F2");
    for (const codeLine of lesson.codeSnippet.split("\n")) {
      pushText(codeLine, 9, "F1", 64);
    }
  }

  commands.push(
    "BT /F1 8 Tf 52 36 Td (Dokumen pembelajaran mandiri - KelasMaju Akademi) Tj ET"
  );

  const stream = commands.join("\n");
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj",
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj",
    `6 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj + "\n";
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}
