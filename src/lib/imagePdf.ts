export type PdfPage = { jpeg: Uint8Array; width: number; height: number };

// A4, in the points a PDF measures with
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;

// Text inside a PDF's own details, as UTF-16 so that letters like ɛ and ɔ survive
function pdfText(text: string): string {
  let hex = "FEFF";
  for (let i = 0; i < text.length; i++) hex += text.charCodeAt(i).toString(16).padStart(4, "0");
  return `<${hex}>`;
}

// A PDF with one full-page picture on each page
export function makeImagePdf(pages: PdfPage[], { title, author }: { title: string; author: string }): Blob {
  const encoder = new TextEncoder();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  const offsets: number[] = [];
  let size = 0;
  const write = (part: string | Uint8Array) => {
    const bytes = typeof part === "string" ? encoder.encode(part) : new Uint8Array(part);
    parts.push(bytes);
    size += bytes.length;
  };
  const writeObject = (number: number, ...body: (string | Uint8Array)[]) => {
    offsets[number] = size;
    write(`${number} 0 obj\n`);
    body.forEach(write);
    write("\nendobj\n");
  };

  // Objects 1 to 3 describe the file; each page then takes three: the page, its drawing steps, its picture
  const pageObject = (i: number) => 4 + i * 3;
  write("%PDF-1.4\n");
  write(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  writeObject(1, "<< /Type /Catalog /Pages 2 0 R >>");
  writeObject(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${pageObject(i)} 0 R`).join(" ")}] >>`);
  writeObject(3, `<< /Title ${pdfText(title)} /Author ${pdfText(author)} >>`);
  pages.forEach(({ jpeg, width, height }, i) => {
    const page = pageObject(i);
    const steps = `q ${PAGE_WIDTH} 0 0 ${PAGE_HEIGHT} 0 0 cm /Picture Do Q`;
    writeObject(
      page,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Contents ${page + 1} 0 R /Resources << /XObject << /Picture ${page + 2} 0 R >> >> >>`
    );
    writeObject(page + 1, `<< /Length ${steps.length} >>\nstream\n${steps}\nendstream`);
    writeObject(
      page + 2,
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
      jpeg,
      "\nendstream"
    );
  });

  const start = size;
  const entries = offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`);
  write(`xref\n0 ${offsets.length}\n0000000000 65535 f \n${entries.join("")}`);
  write(`trailer\n<< /Size ${offsets.length} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${start}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}
