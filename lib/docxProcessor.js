/**
 * docxProcessor.js — Mammoth.js (.docx → HTML) & LocalStorage Sync
 */
import mammoth from "mammoth";
import {
    Document,
    Packer,
    Paragraph,
    TextRun,
    HeadingLevel,
    AlignmentType,
} from "docx";
import { saveAs } from "file-saver";

// ─── Storage Keys ──────────────────────────────────────────────────
const DOC_KEY = "lexiflow_doc";
const CHAT_KEY = "lexiflow_chat";

// ─── Parse .docx → HTML ───────────────────────────────────────────
export async function parseDocx(file) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.convertToHtml({ arrayBuffer });
    return result.value; // HTML string
}

// ─── LocalStorage: Document ────────────────────────────────────────
export function saveDocToLocal(html) {
    if (typeof window !== "undefined") {
        localStorage.setItem(DOC_KEY, html);
    }
}

export function loadDocFromLocal() {
    if (typeof window !== "undefined") {
        return localStorage.getItem(DOC_KEY) || "";
    }
    return "";
}

// ─── LocalStorage: Chat ────────────────────────────────────────────
export function saveChatToLocal(messages) {
    if (typeof window !== "undefined") {
        localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
    }
}

export function loadChatFromLocal() {
    if (typeof window !== "undefined") {
        try {
            return JSON.parse(localStorage.getItem(CHAT_KEY)) || [];
        } catch {
            return [];
        }
    }
    return [];
}

// ─── Export HTML → .docx ───────────────────────────────────────────
// Simplified HTML→docx converter: parses headings, paragraphs, and
// inline bold/italic from the contentEditable HTML.
export async function exportDocx(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const children = [];

    const walkNodes = (parentEl) => {
        for (const node of parentEl.childNodes) {
            if (node.nodeType === Node.TEXT_NODE) {
                const text = node.textContent.trim();
                if (text) {
                    children.push(new Paragraph({ children: [new TextRun(text)] }));
                }
                continue;
            }
            if (node.nodeType !== Node.ELEMENT_NODE) continue;

            const tag = node.tagName.toLowerCase();

            if (tag === "h1") {
                children.push(
                    new Paragraph({
                        heading: HeadingLevel.HEADING_1,
                        children: [new TextRun({ text: node.textContent, bold: true })],
                    })
                );
            } else if (tag === "h2") {
                children.push(
                    new Paragraph({
                        heading: HeadingLevel.HEADING_2,
                        children: [new TextRun({ text: node.textContent, bold: true })],
                    })
                );
            } else if (tag === "h3") {
                children.push(
                    new Paragraph({
                        heading: HeadingLevel.HEADING_3,
                        children: [new TextRun({ text: node.textContent, bold: true })],
                    })
                );
            } else if (tag === "p" || tag === "div") {
                const runs = [];
                for (const child of node.childNodes) {
                    if (child.nodeType === Node.TEXT_NODE) {
                        runs.push(new TextRun(child.textContent));
                    } else if (child.nodeType === Node.ELEMENT_NODE) {
                        const ct = child.tagName.toLowerCase();
                        runs.push(
                            new TextRun({
                                text: child.textContent,
                                bold: ct === "strong" || ct === "b",
                                italics: ct === "em" || ct === "i",
                                underline: ct === "u" ? {} : undefined,
                            })
                        );
                    }
                }
                if (runs.length) {
                    children.push(new Paragraph({ children: runs }));
                }
            } else if (tag === "ul" || tag === "ol") {
                for (const li of node.querySelectorAll("li")) {
                    children.push(
                        new Paragraph({
                            children: [new TextRun(`• ${li.textContent}`)],
                            indent: { left: 720 },
                        })
                    );
                }
            } else {
                // Recurse for unknown wrappers
                walkNodes(node);
            }
        }
    };

    walkNodes(doc.body);

    if (children.length === 0) {
        children.push(new Paragraph({ children: [new TextRun("")] }));
    }

    const docxDoc = new Document({
        sections: [{ children }],
    });

    const blob = await Packer.toBlob(docxDoc);
    saveAs(blob, "DocFlow_AI_Document.docx");
}

// ─── Export HTML → PDF (via Print-to-PDF) ─────────────────────────
export function exportPdf(html, title = "DocFlow AI Document") {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
        alert("Please allow popups to export PDF.");
        return;
    }
    printWindow.document.write(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    @page {
      size: A4;
      margin: 20mm 18mm 20mm 18mm;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Georgia', 'Times New Roman', serif;
      font-size: 11pt;
      line-height: 1.7;
      color: #1a1a1a;
      background: #fff;
    }
    h1 { font-size: 18pt; font-weight: 700; margin: 0 0 12pt; color: #111; }
    h2 { font-size: 14pt; font-weight: 700; margin: 16pt 0 8pt; color: #222; }
    h3 { font-size: 12pt; font-weight: 700; margin: 14pt 0 6pt; color: #333; }
    p { margin: 0 0 8pt; text-align: justify; }
    ul, ol { margin: 0 0 8pt 18pt; }
    li { margin-bottom: 4pt; }
    strong, b { font-weight: 700; }
    em, i { font-style: italic; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 10pt 0;
    }
    th, td {
      border: 0.5pt solid #999;
      padding: 6pt 8pt;
      font-size: 10pt;
    }
    th { background: #f5f5f5; font-weight: 700; }
    blockquote {
      margin: 8pt 0 8pt 16pt;
      padding: 4pt 12pt;
      border-left: 3pt solid #ccc;
      color: #555;
    }
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 8pt;
      border-bottom: 1.5pt solid #333;
      margin-bottom: 16pt;
    }
    .doc-title { font-size: 9pt; font-weight: 600; color: #666; }
    .doc-date { font-size: 8pt; color: #999; }
    .footer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      text-align: center;
      font-size: 7pt;
      color: #aaa;
      padding: 4pt 0;
      border-top: 0.5pt solid #ddd;
    }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="header-bar">
    <span class="doc-title">${title} — Generated by DocFlow AI</span>
    <span class="doc-date">${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</span>
  </div>
  ${html}
  <div class="footer">Generated by DocFlow AI • Confidential</div>
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 300);
    };
  </script>
</body>
</html>
    `);
    printWindow.document.close();
}
