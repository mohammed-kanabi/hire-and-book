/**
 * Small client-side export helpers for admin reports.
 * CSV is built by hand (no deps). PDF uses jsPDF + autotable, imported lazily.
 */

function csvEscape(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function downloadCSV(filename: string, headers: string[], rows: (string | number | null | undefined)[][]) {
  const lines = [headers.map(csvEscape).join(",")];
  for (const row of rows) lines.push(row.map(csvEscape).join(","));
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, filename);
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type PdfSection =
  | { type: "heading"; text: string }
  | { type: "kv"; pairs: [string, string][] }
  | { type: "table"; head: string[]; body: (string | number)[][] };

export async function downloadPDFReport(
  filename: string,
  title: string,
  subtitle: string | null,
  sections: PdfSection[],
) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;
  let y = margin;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(title, margin, y);
  y += 22;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(110);
  const stamp = `Generated ${new Date().toLocaleString()}`;
  doc.text(subtitle ? `${subtitle} · ${stamp}` : stamp, margin, y);
  y += 18;
  doc.setTextColor(0);

  for (const section of sections) {
    if (y > 760) {
      doc.addPage();
      y = margin;
    }
    if (section.type === "heading") {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text(section.text, margin, y);
      y += 16;
      continue;
    }
    if (section.type === "kv") {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const colW = (pageWidth - margin * 2) / 2;
      let col = 0;
      let rowY = y;
      for (const [k, v] of section.pairs) {
        const x = margin + col * colW;
        doc.setTextColor(110);
        doc.text(k, x, rowY);
        doc.setTextColor(0);
        doc.setFont("helvetica", "bold");
        doc.text(v, x, rowY + 12);
        doc.setFont("helvetica", "normal");
        col++;
        if (col === 2) {
          col = 0;
          rowY += 30;
        }
      }
      y = rowY + (col === 0 ? 0 : 30) + 6;
      continue;
    }
    if (section.type === "table") {
      autoTable(doc, {
        startY: y,
        head: [section.head],
        body: section.body.map((r) => r.map((c) => String(c))),
        styles: { font: "helvetica", fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [217, 119, 87], textColor: 255 },
        alternateRowStyles: { fillColor: [251, 249, 246] },
        margin: { left: margin, right: margin },
      });
      const after = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
      y = (after?.finalY ?? y) + 16;
    }
  }

  doc.save(filename);
}
