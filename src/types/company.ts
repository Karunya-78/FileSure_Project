export type CompanyStatus =
  | 'Active'
  | 'Strike Off'
  | 'Amalgamated'
  | 'Under Liquidation'
  | string;

export interface Company {
  /** Unique 21-character Indian Corporate Identification Number (CIN) */
  companyNumber: string;
  /** Current registered company name */
  name: string;
  /** Previous registered company name, if any (null when absent in CSV) */
  oldName: string | null;
  /** State or Union Territory of registration */
  state: string;
  /** Date of incorporation in ISO YYYY-MM-DD format (null if missing) */
  incorporated: string | null;
  /** Legal status reported in CSV */
  status: CompanyStatus;
  /** Paid-up share capital in INR (null if missing or non-numeric) */
  paidUpCapitalInr: number | null;
  /** Normalized current name for high-accuracy matching */
  normalizedName: string;
  /** Normalized previous name for high-accuracy matching */
  normalizedOldName: string;
  /** Normalized alphanumeric CIN for flexible CIN lookup */
  normalizedCin: string;
  /** Compact brand/core name with legal suffixes removed (e.g. "chandika textiles") */
  coreName: string;
  /** Compact core previous name with legal suffixes removed */
  coreOldName: string;
}

export type SearchMatchLabel =
  | 'Exact Match'
  | 'Previous Name Match'
  | 'Similar Name'
  | 'Possible Match';

export type MatchedField = 'cin' | 'name' | 'oldName';

export interface SearchResult {
  company: Company;
  /** Label communicating match quality and type to the user */
  matchLabel: SearchMatchLabel;
  /** Primary field that produced this match */
  matchedField: MatchedField;
  /** Human-readable explanation of why this company matched */
  matchReason: string;
  /** Internal relevance score in [0, 1], higher is better */
  relevanceScore: number;
  /** Priority tier (1 = Exact CIN, 2 = Exact Name, 3 = Exact Previous Name, 4 = Strong Partial, 5 = Fuzzy) */
  tier: 1 | 2 | 3 | 4 | 5;
}

export type SortOption =
  | 'relevance'
  | 'name_asc'
  | 'name_desc'
  | 'date_desc'
  | 'date_asc'
  | 'capital_desc';

export interface FilterState {
  states: string[];
  statuses: string[];
  hasPreviousName: boolean;
  sort: SortOption;
}

export interface DatasetSummary {
  totalCompanies: number;
  states: { name: string; count: number }[];
  statuses: { name: string; count: number }[];
  withPreviousNameCount: number;
  duplicateNameCount: number;
  earliestIncorporation: string | null;
  latestIncorporation: string | null;
  malformedRowsSkipped: number;
}

export interface CinMetadata {
  listingStatus: 'Listed' | 'Unlisted' | 'Unknown';
  stateCode: string | null;
  incorporationYear: string | null;
  companyClass: 'Private Limited' | 'Public Limited' | 'Unknown';
  registrationNumber: string | null;
  isValidFormat: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}
