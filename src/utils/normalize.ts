import type { FieldMapping, NormalizedRecord, ParsedSchema, FieldType } from '../types';

/**
 * Parse raw input string as JSON array or CSV into a schema.
 * Throws Error with a message if parsing fails.
 */
export function parseInput(rawInput: string): ParsedSchema {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Input is empty');
  }

  // Try JSON first
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const records: Record<string, unknown>[] = Array.isArray(parsed)
        ? parsed
        : [parsed];
      if (records.length === 0) {
        throw new Error('JSON array is empty');
      }
      const fields = extractFields(records);
      return { fields, records, rawInput, format: 'json' };
    } catch (e) {
      if (e instanceof SyntaxError) {
        throw new Error(`Invalid JSON: ${e.message}`);
      }
      throw e;
    }
  }

  // Try CSV
  const csvResult = parseCsv(trimmed);
  if (csvResult) {
    return {
      fields: csvResult.fields,
      records: csvResult.records,
      rawInput,
      format: 'csv',
    };
  }

  throw new Error('Input is not valid JSON or CSV');
}

function extractFields(records: Record<string, unknown>[]): string[] {
  const fieldSet = new Set<string>();
  for (const record of records) {
    if (record && typeof record === 'object') {
      for (const key of Object.keys(record)) {
        fieldSet.add(key);
      }
    }
  }
  return Array.from(fieldSet);
}

/**
 * Simple CSV parser that handles quoted fields with commas.
 */
function parseCsv(
  input: string,
): { fields: string[]; records: Record<string, unknown>[] } | null {
  const lines = input.split('\n').filter((l) => l.trim().length > 0);
  if (lines.length < 1) return null;

  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    return result;
  };

  const headerFields = parseLine(lines[0]);
  if (headerFields.length === 0) return null;

  const records: Record<string, unknown>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseLine(lines[i]);
    const record: Record<string, unknown> = {};
    for (let j = 0; j < headerFields.length; j++) {
      record[headerFields[j]] = values[j] ?? '';
    }
    records.push(record);
  }

  return { fields: headerFields, records };
}

/**
 * Convert a legacy field name to snake_case.
 * e.g., "CUST_NM" → "cust_nm", "CreatedDt" → "created_dt"
 */
export function toSnakeCase(name: string): string {
  return name
    // Insert underscore between lowercase and uppercase: "fooBar" → "foo_Bar"
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    // Insert underscore between consecutive uppercase then lowercase: "HTTPRequest" → "HTTP_Request"
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .toLowerCase()
    // Replace spaces and dashes with underscores
    .replace(/\s+/g, '_')
    .replace(/-+/g, '_')
    // Collapse multiple underscores
    .replace(/_+/g, '_')
    // Remove non-alphanumeric-underscore chars
    .replace(/[^a-z0-9_]/g, '')
    // Trim leading/trailing underscores
    .replace(/^_|_$/g, '');
}

/**
 * Derive a resource name from field names or data.
 */
export function deriveResourceName(fields: string[]): string {
  // Check common patterns in field names
  const allFields = fields.join(' ').toLowerCase();
  if (allFields.includes('cust') || allFields.includes('customer')) return 'customers';
  if (allFields.includes('order')) return 'orders';
  if (allFields.includes('product')) return 'products';
  if (allFields.includes('user')) return 'users';
  if (allFields.includes('invoice')) return 'invoices';
  return 'resources';
}

/**
 * Auto-generate initial field mappings from parsed schema fields.
 */
export function autoGenerateMappings(fields: string[]): FieldMapping[] {
  return fields.map((field) => ({
    source: field,
    target: toSnakeCase(field),
    type: inferType(field) as FieldType,
    defaultValue: '',
  }));
}

function inferType(fieldName: string): FieldType {
  const lower = fieldName.toLowerCase();
  if (lower.includes('date') || lower.includes('_dt') || lower.includes('time')) {
    return 'date';
  }
  if (lower.includes('num') || lower.includes('count') || lower.includes('amt') || lower.includes('id')) {
    return 'number';
  }
  if (lower.includes('flag') || lower.includes('active') || lower.includes('is_') || lower.includes('bool')) {
    return 'boolean';
  }
  return 'string';
}

/**
 * Cast a value to the specified type.
 */
export function castValue(
  value: unknown,
  type: FieldType,
  defaultValue: string,
): string | number | boolean | null {
  // Handle null/undefined
  if (value === null || value === undefined || value === '') {
    if (defaultValue !== '') {
      return castValue(defaultValue, type, '');
    }
    return null;
  }

  switch (type) {
    case 'string':
      return String(value);
    case 'number': {
      if (typeof value === 'number') return value;
      const num = Number(value);
      return isNaN(num) ? (defaultValue ? Number(defaultValue) || 0 : 0) : num;
    }
    case 'boolean': {
      if (typeof value === 'boolean') return value;
      const str = String(value).toLowerCase().trim();
      return str === 'true' || str === '1' || str === 'yes' || str === 'y';
    }
    case 'date': {
      if (value instanceof Date) return value.toISOString();
      const date = new Date(String(value));
      if (isNaN(date.getTime())) {
        return defaultValue ? String(defaultValue) : String(value);
      }
      return date.toISOString();
    }
    default:
      return String(value);
  }
}

/**
 * Apply field mappings to transform raw records into normalized records.
 */
export function normalizeRecords(
  records: Record<string, unknown>[],
  mappings: FieldMapping[],
): NormalizedRecord[] {
  return records.map((record) => {
    const normalized: NormalizedRecord = {};
    for (const mapping of mappings) {
      if (!mapping.target) continue;
      const rawValue = record[mapping.source];
      normalized[mapping.target] = castValue(
        rawValue,
        mapping.type,
        mapping.defaultValue,
      );
    }
    return normalized;
  });
}
