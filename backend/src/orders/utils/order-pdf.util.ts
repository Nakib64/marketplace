function escapePdf(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

export interface OrderPdfData {
  docTitle: string;
  docNumber: string;
  poNumber: string;
  buyerName: string;
  buyerBin?: string | null;
  supplierName: string;
  supplierBin?: string | null;
  incoterms: string;
  deliveryAddress: string;
  subtotal: number;
  shippingCost: number;
  vatAmount: number;
  totalAmount: number;
  status: string;
  lines: Array<{
    itemName: string;
    quantity: number;
    unitOfMeasure: string;
    unitPrice: number;
    lineTotal: number;
  }>;
}

export function buildOrderDocumentPdf(data: OrderPdfData): Buffer {
  const rows = [
    `${data.docTitle}: ${data.docNumber}`,
    `PO Reference: ${data.poNumber} | Status: ${data.status} | Incoterms: ${data.incoterms}`,
    `Buyer: ${data.buyerName}${data.buyerBin ? ` (BIN/VAT: ${data.buyerBin})` : ''}`,
    `Supplier: ${data.supplierName}${data.supplierBin ? ` (BIN/VAT: ${data.supplierBin})` : ''}`,
    `Ship To: ${data.deliveryAddress.slice(0, 62)}`,
    '------------------------------------------------------------------------',
    ...data.lines.slice(0, 20).map(
      (l, idx) =>
        `${idx + 1}. ${l.itemName.slice(0, 32)} | ${l.quantity} ${l.unitOfMeasure} x USD $${l.unitPrice.toFixed(2)} = USD $${l.lineTotal.toFixed(2)}`,
    ),
    '------------------------------------------------------------------------',
    `Subtotal: USD $${data.subtotal.toFixed(2)}`,
    `Shipping / Freight: USD $${data.shippingCost.toFixed(2)}`,
    `VAT / Tax: USD $${data.vatAmount.toFixed(2)}`,
    `TOTAL ORDER VALUE: USD $${data.totalAmount.toFixed(2)}`,
  ];

  const stream = ['BT', '/F1 10 Tf', '44 760 Td', '15 TL', ...rows.map((r) => `(${escapePdf(r)}) Tj T*`), 'ET'].join('\n');
  const objs = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n',
    `4 0 obj << /Length ${Buffer.byteLength(stream, 'utf8')} >> stream\n${stream}\nendstream endobj\n`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objs) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xref = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objs.length; i++) pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}
