/**
 * Realistic messy legacy data — the kind that haunts enterprise systems.
 * Mixed naming conventions (SCREAMING_SNAKE, camelCase, PascalCase, kebab-case),
 * inconsistent date formats, mixed value types, nested junk fields, and
 * sparse records with missing keys.
 */
export const SAMPLE_LEGACY_DATA = JSON.stringify(
  [
    {
      CUST_NM: 'Acme Corporation',
      accountNumber: '10045',
      CreatedDt: '2024-01-15',
      BAL_AMT: '15420.50',
      IS_ACTV: 'Y',
      _internalCache: { v: 1, ts: '2024-01-15T08:30:00Z' },
    },
    {
      CUST_NM: 'Globex Industries',
      accountNumber: '10046',
      CreatedDt: '02/20/2024',
      BAL_AMT: '8900',
      IS_ACTV: 'N',
      _internalCache: null,
    },
    {
      CUST_NM: 'Initech LLC',
      accountNumber: '10047',
      CreatedDt: '2024-03-10T00:00:00Z',
      BAL_AMT: 23100.75,
      IS_ACTV: true,
      _legacyRef: 'DO_NOT_USE',
    },
  ],
  null,
  2,
);
