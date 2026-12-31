import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseCompaniesCsv } from '../src/utils/csvParser.ts';
import { CompanySearchEngine, filterAndSortResults } from '../src/utils/searchEngine.ts';
import { extractCinMetadata } from '../src/utils/normalization.ts';

const csvPath = resolve(process.cwd(), 'src/data/companies.csv');
const csvRaw = readFileSync(csvPath, 'utf8');
const { companies, summary } = parseCompaniesCsv(csvRaw);
const engine = new CompanySearchEngine(companies);

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string, details?: string) {
  if (condition) {
    console.log(`  PASS: ${label}`);
    passed++;
  } else {
    console.error(`  FAIL: ${label}${details ? ` -> ${details}` : ''}`);
    failed++;
  }
}

console.log('=== FileSure Dataset & Search Verification ===\n');

// 1. Dataset integrity
console.log('1. Dataset integrity');
assert(summary.totalCompanies === 600, 'Loads all 600 company records', `Got ${summary.totalCompanies}`);
assert(summary.malformedRowsSkipped === 0, 'Zero malformed rows skipped', `Got ${summary.malformedRowsSkipped}`);
assert(summary.states.length === 10, 'Extracts 10 distinct states', `Got ${summary.states.length}`);
assert(summary.statuses.length === 4, 'Extracts 4 distinct statuses', `Got ${summary.statuses.length}`);
assert(summary.withPreviousNameCount === 90, 'Counts 90 records with previous names', `Got ${summary.withPreviousNameCount}`);

// 2. Exact CIN search
console.log('\n2. Exact CIN search');
const exactCin = engine.search('U63241UP2023PTC100000');
assert(exactCin.length === 1, 'Exact CIN returns exactly 1 result', `Got ${exactCin.length}`);
assert(exactCin[0]?.company.name === 'Chandika Textiles Private Limited', 'Exact CIN matches right company');
assert(exactCin[0]?.matchLabel === 'Exact Match' && exactCin[0]?.tier === 1, 'Exact CIN has Tier 1 Exact Match label');

const lowerCin = engine.search('  u63241up2023ptc100000  ');
assert(lowerCin.length === 1 && lowerCin[0].company.companyNumber === 'U63241UP2023PTC100000', 'Case-insensitive & trimmed CIN works');

// Non-existent full CIN must return 0 results (no junk filler)
const missingFullCin = engine.search('U99999MH2020PTC999999');
assert(missingFullCin.length === 0, 'Non-existent valid 21-char CIN returns 0 results', `Got ${missingFullCin.length}`);

// Partial CIN fragment
const partialCin = engine.search('PTC100000');
assert(partialCin.length >= 1 && partialCin[0].company.companyNumber === 'U63241UP2023PTC100000', 'Partial CIN fragment matches');

// 3. Exact current company name (including duplicates)
console.log('\n3. Exact current name & homonym differentiation');
const exactName = engine.search('Manthan Logistics Private Limited');
assert(exactName.length >= 5, 'Returns all duplicate entities for Manthan Logistics Private Limited', `Got ${exactName.length}`);
assert(exactName.slice(0, 5).every((r) => r.matchLabel === 'Exact Match'), 'All exact duplicates labeled Exact Match');
assert(new Set(exactName.map((r) => r.company.companyNumber)).size === exactName.length, 'No duplicate CINs in results');

// Normalized abbreviation & punctuation
const abbrMatch = engine.search('Chandika Textiles Pvt Ltd');
assert(abbrMatch.some((r) => r.company.name === 'Chandika Textiles Private Limited' && r.tier === 2), 'Pvt Ltd normalizes to Private Limited');

const parenMatch = engine.search('Girnar Infra India Limited');
assert(parenMatch.some((r) => r.company.name === 'Girnar Infra (India) Limited' && r.tier === 2), 'Punctuation/parentheses normalized for (India)');

// 4. Previous company name search
console.log('\n4. Previous company name search');
const oldNameExact = engine.search('Everline Foods Pvt Ltd');
assert(oldNameExact.length >= 1 && oldNameExact[0].company.companyNumber === 'U91543WB1991PTC100411', 'Exact previous name matches Quillon Agro India Private Limited');
assert(oldNameExact[0]?.matchLabel === 'Previous Name Match', 'Previous name labeled Previous Name Match');

const oldNameExpanded = engine.search('Everline Foods Private Limited');
assert(oldNameExpanded.some((r) => r.company.companyNumber === 'U91543WB1991PTC100411' && r.tier === 3), 'Private Limited normalizes to match Pvt Ltd previous name');

// 5. Partial & incomplete search
console.log('\n5. Partial & incomplete company-name search');
const partial = engine.search('Bluepeak');
assert(partial.length >= 10, 'Partial brand query "Bluepeak" finds matching companies', `Got ${partial.length}`);
assert(partial.every((r) => r.company.normalizedName.includes('bluepeak') || r.company.normalizedOldName.includes('bluepeak')), 'No unrelated noise in "Bluepeak" results');

// 6. Typo-tolerant fuzzy search
console.log('\n6. Typo-tolerant fuzzy search');
const typo = engine.search('Chandika Textils');
assert(typo.length >= 1 && typo.some((r) => r.company.name.toLowerCase().includes('chandika')), 'Typo "Chandika Textils" recovers Chandika Textiles companies', `Got ${typo.length}`);

const typo2 = engine.search('Bluepek');
assert(typo2.length >= 1 && typo2.some((r) => r.company.name.toLowerCase().includes('bluepeak')), 'Typo "Bluepek" recovers Bluepeak companies', `Got ${typo2.length}`);

// 7. No-results & edge cases
console.log('\n7. Edge cases & no-results');
assert(engine.search('').length === 0, 'Empty string returns 0 results');
assert(engine.search('   ').length === 0, 'Whitespace-only returns 0 results');
assert(engine.search('---???').length === 0, 'Symbols-only returns 0 results');
assert(engine.search('xyznonexistentcorp12345').length === 0, 'Gibberish query returns 0 results (no filler)');

// 8. Combined filtering and sorting
console.log('\n8. Combined filtering & sorting');
const bluepeakAll = engine.search('Bluepeak');
const activeMaharashtra = filterAndSortResults(bluepeakAll, {
  states: ['Maharashtra'],
  statuses: ['Active'],
  hasPreviousName: false,
  sort: 'name_asc',
});
assert(
  activeMaharashtra.every((r) => r.company.state === 'Maharashtra' && r.company.status === 'Active'),
  'Combined Search + State + Status filter works'
);
assert(activeMaharashtra.length > 0 && activeMaharashtra.length < bluepeakAll.length, 'Filter narrows Bluepeak results properly');

const sortedDesc = filterAndSortResults(bluepeakAll, {
  states: [],
  statuses: [],
  hasPreviousName: false,
  sort: 'name_desc',
});
assert(
  sortedDesc.length >= 2 && sortedDesc[0].company.name.localeCompare(sortedDesc[1].company.name) >= 0,
  'Descending name sort works'
);

const onlyWithOld = filterAndSortResults(
  companies.map((company) => ({
    company,
    matchLabel: 'Exact Match' as const,
    matchedField: 'name' as const,
    matchReason: 'all',
    relevanceScore: 1,
    tier: 1 as const,
  })),
  {
    states: [],
    statuses: [],
    hasPreviousName: true,
    sort: 'name_asc',
  }
);
assert(onlyWithOld.length === 90, 'Has Previous Name filter returns exact 90 records', `Got ${onlyWithOld.length}`);

// 9. CIN metadata decoder
console.log('\n9. CIN structural metadata');
const meta = extractCinMetadata('U63241UP2023PTC100000');
assert(meta.isValidFormat && meta.listingStatus === 'Unlisted' && meta.stateCode === 'UP' && meta.companyClass === 'Private Limited', 'Decodes PTC CIN structure accurately');
const plcMeta = extractCinMetadata('U26441RJ1988PLC100137');
assert(plcMeta.isValidFormat && plcMeta.companyClass === 'Public Limited' && plcMeta.stateCode === 'RJ', 'Decodes PLC CIN structure accurately');

console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===`);
if (failed > 0) {
  process.exit(1);
}
