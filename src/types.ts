export type FieldType = 'string' | 'number' | 'boolean' | 'date';

export interface FieldMapping {
  /** Original field name from the legacy data */
  source: string;
  /** Normalized target field name (snake_case) */
  target: string;
  /** Type to cast the value to */
  type: FieldType;
  /** Default value to use if the field is missing/null */
  defaultValue: string;
}

export interface ParsedSchema {
  /** Field names detected from the input data */
  fields: string[];
  /** Raw parsed records (array of objects) */
  records: Record<string, unknown>[];
  /** The raw input string */
  rawInput: string;
  /** The format detected */
  format: 'json' | 'csv';
}

export interface ApiConfig {
  resourceName: string;
  mappings: FieldMapping[];
}

export interface ApiResponse {
  status: number;
  body: unknown;
  responseTimeMs: number;
}

export interface NormalizedRecord {
  [key: string]: string | number | boolean | null;
}
