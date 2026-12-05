import { BadRequestException } from '@nestjs/common';

export interface ParsedBoqRow {
  itemName: string;
  skuOrPartNo?: string;
  specifications?: string;
  quantity: number;
  unitOfMeasure: string;
  targetUnitPrice?: number;
}

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

function sanitizeCsvText(val: string | undefined): string {
  const trimmed = (val || '').trim();
  if (!trimmed) return '';
  return FORMULA_PREFIX.test(trimmed) ? trimmed.replace(FORMULA_PREFIX, '') : trimmed;
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

/**
 * Parses a sanitized BOQ CSV buffer into structured RFQ line items.
 * Expected columns: itemName,skuOrPartNo,specifications,quantity,unitOfMeasure,targetUnitPrice
 */
export function parseBoqCsv(rawCsv: string): ParsedBoqRow[] {
  const lines = rawCsv
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new BadRequestException('CSV must contain a header row and at least one BOQ item.');
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const itemIdx = headers.findIndex((h) => ['itemname', 'item', 'name', 'title'].includes(h));
  const qtyIdx = headers.findIndex((h) => ['quantity', 'qty'].includes(h));
  if (itemIdx === -1 || qtyIdx === -1) {
    throw new BadRequestException('CSV header requires at least itemName and quantity columns.');
  }

  const skuIdx = headers.findIndex((h) => ['sku', 'skuorpartno', 'partno'].includes(h));
  const specIdx = headers.findIndex((h) => ['specifications', 'spec', 'specs'].includes(h));
  const uomIdx = headers.findIndex((h) => ['unitofmeasure', 'uom', 'unit'].includes(h));
  const priceIdx = headers.findIndex((h) => ['targetunitprice', 'targetprice', 'price'].includes(h));

  return lines.slice(1, 51).map((line, idx) => {
    const cols = splitCsvLine(line);
    const itemName = sanitizeCsvText(cols[itemIdx]);
    const quantity = Number.parseInt(sanitizeCsvText(cols[qtyIdx]), 10);
    if (!itemName || !Number.isFinite(quantity) || quantity < 1) {
      throw new BadRequestException(`Invalid BOQ row at line ${idx + 2}.`);
    }
    const rawTarget = priceIdx >= 0 ? Number.parseFloat(sanitizeCsvText(cols[priceIdx])) : NaN;
    return {
      itemName,
      skuOrPartNo: skuIdx >= 0 ? sanitizeCsvText(cols[skuIdx]) || undefined : undefined,
      specifications: specIdx >= 0 ? sanitizeCsvText(cols[specIdx]) || undefined : undefined,
      quantity,
      unitOfMeasure: uomIdx >= 0 ? sanitizeCsvText(cols[uomIdx]) || 'pcs' : 'pcs',
      targetUnitPrice: Number.isFinite(rawTarget) && rawTarget > 0 ? Math.round(rawTarget * 100) / 100 : undefined,
    };
  });
}
