function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

export interface ProformaPdfInput {
  proformaNumber: string;
  rfqNumber: string;
  rfqTitle: string;
  buyerName: string;
  supplierName: string;
  leadTimeDays: number;
  validUntil: Date;
  subtotal: number;
  shippingCost: number;
  vatPercent: number;
  vatAmount: number;
  totalAmount: number;
  lines: Array<{
    itemName: string;
    quantity: number;
    unitOfMeasure: string;
    unitPrice: number;
    lineTotal: number;
  }>;
}

export function buildProformaInvoicePdf(data: ProformaPdfInput): Buffer {
  const rows = [
    `PROFORMA INVOICE: ${data.proformaNumber}`,
    `RFQ Reference: ${data.rfqNumber} - ${data.rfqTitle.slice(0, 52)}`,
    `Supplier: ${data.supplierName} | Buyer: ${data.buyerName}`,
    `Lead Time: ${data.leadTimeDays} days | Valid Until: ${data.validUntil.toISOString().slice(0, 10)}`,
    '--------------------------------------------------------------------',
    ...data.lines.slice(0, 22).map(
      (l, i) =>
        `${i + 1}. ${l.itemName.slice(0, 34)} | ${l.quantity} ${l.unitOfMeasure} x USD $${l.unitPrice.toFixed(2)} = USD $${l.lineTotal.toFixed(2)}`,
    ),
    '--------------------------------------------------------------------',
    `Subtotal: USD $${data.subtotal.toFixed(2)}`,
    `Freight / Shipping: USD $${data.shippingCost.toFixed(2)}`,
    `VAT (${data.vatPercent.toFixed(1)}%): USD $${data.vatAmount.toFixed(2)}`,
    `GRAND TOTAL: USD $${data.totalAmount.toFixed(2)}`,
  ];

  const streamLines = ['BT', '/F1 10 Tf', '48 760 Td', '16 TL'];
  for (const line of rows) {
    streamLines.push(`(${escapePdfText(line)}) Tj T*`);
  }
  streamLines.push('ET');
  const stream = streamLines.join('\n');

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n',
    `4 0 obj << /Length ${Buffer.byteLength(stream, 'utf8')} >> stream\n${stream}\nendstream endobj\n`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}
