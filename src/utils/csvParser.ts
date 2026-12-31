import type { Company, DatasetSummary } from '../types/company.ts';
import {
  extractCoreCompanyName,
  normalizeCin,
  normalizeCompanyName,
} from './normalization.ts';

/**
 * Parses RFC 4180 CSV text into rows of string cells.
 * Handles quoted fields, escaped quotes, embedded commas/newlines, BOM, and CRLF/LF.
 */
export function parseCsvRows(csvText: string): string[][] {
  const text = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  // Push trailing field/row if non-empty
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim().length > 0));
}

export interface ParsedDataset {
  companies: Company[];
  summary: DatasetSummary;
}

/**
 * Parses the actual FileSure companies CSV into normalized typed records
 * and computes dynamic dataset summary statistics.
 */
export function parseCompaniesCsv(csvText: string): ParsedDataset {
  if (!csvText || !csvText.trim()) {
    throw new Error('The company dataset CSV file is empty.');
  }

  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error('The company dataset CSV does not contain any records.');
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const requiredHeaders = ['company_number', 'name', 'state', 'status'];

  const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h));
  if (missingHeaders.length > 0) {
    throw new Error(
      `CSV dataset is missing required column(s): ${missingHeaders.join(', ')}.`
    );
  }

  const colIndex = (col: string) => headers.indexOf(col);
  const idxCin = colIndex('company_number');
  const idxName = colIndex('name');
  const idxOldName = colIndex('old_name');
  const idxState = colIndex('state');
  const idxIncorporated = colIndex('incorporated');
  const idxStatus = colIndex('status');
  const idxCapital = colIndex('paid_up_capital_inr');

  const companies: Company[] = [];
  const stateMap = new Map<string, number>();
  const statusMap = new Map<string, number>();
  const nameFrequency = new Map<string, number>();

  let malformedRowsSkipped = 0;
  let withPreviousNameCount = 0;
  let earliestIncorporation: string | null = null;
  let latestIncorporation: string | null = null;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const companyNumber = (row[idxCin] ?? '').trim();
    const name = (row[idxName] ?? '').trim();

    if (!companyNumber || !name) {
      malformedRowsSkipped++;
      continue;
    }

    const rawOldName = idxOldName >= 0 ? (row[idxOldName] ?? '').trim() : '';
    const oldName = rawOldName.length > 0 ? rawOldName : null;

    const rawState = (row[idxState] ?? '').trim();
    const state = rawState.length > 0 ? rawState : 'Unspecified';

    const rawIncorporated = idxIncorporated >= 0 ? (row[idxIncorporated] ?? '').trim() : '';
    const incorporated = rawIncorporated.length > 0 ? rawIncorporated : null;

    const rawStatus = (row[idxStatus] ?? '').trim();
    const status = rawStatus.length > 0 ? rawStatus : 'Unknown';

    const rawCapital = idxCapital >= 0 ? (row[idxCapital] ?? '').trim() : '';
    const parsedCapital =
      rawCapital.length > 0 && Number.isFinite(Number(rawCapital))
        ? Number(rawCapital)
        : null;

    const normalizedName = normalizeCompanyName(name);
    const normalizedOldName = oldName ? normalizeCompanyName(oldName) : '';
    const normalizedCin = normalizeCin(companyNumber);

    companies.push({
      companyNumber,
      name,
      oldName,
      state,
      incorporated,
      status,
      paidUpCapitalInr: parsedCapital,
      normalizedName,
      normalizedOldName,
      normalizedCin,
      coreName: extractCoreCompanyName(normalizedName),
      coreOldName: extractCoreCompanyName(normalizedOldName),
    });

    if (oldName) withPreviousNameCount++;
    stateMap.set(state, (stateMap.get(state) ?? 0) + 1);
    statusMap.set(status, (statusMap.get(status) ?? 0) + 1);
    nameFrequency.set(normalizedName, (nameFrequency.get(normalizedName) ?? 0) + 1);

    if (incorporated && /^\d{4}-\d{2}-\d{2}$/.test(incorporated)) {
      if (!earliestIncorporation || incorporated < earliestIncorporation) {
        earliestIncorporation = incorporated;
      }
      if (!latestIncorporation || incorporated > latestIncorporation) {
        latestIncorporation = incorporated;
      }
    }
  }

  const states = Array.from(stateMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));

  // Put Active first, then alphabetical for a clear domain-first ordering
  const statuses = Array.from(statusMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => {
      if (a.name === 'Active') return -1;
      if (b.name === 'Active') return 1;
      return a.name.localeCompare(b.name);
    });

  let duplicateNameCount = 0;
  for (const count of nameFrequency.values()) {
    if (count > 1) duplicateNameCount++;
  }

  return {
    companies,
    summary: {
      totalCompanies: companies.length,
      states,
      statuses,
      withPreviousNameCount,
      duplicateNameCount,
      earliestIncorporation,
      latestIncorporation,
      malformedRowsSkipped,
    },
  };
}
