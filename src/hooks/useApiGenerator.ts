import { useState, useCallback, useEffect, useMemo } from 'react';
import type { FieldMapping, ParsedSchema, NormalizedRecord } from '../types';
import {
  autoGenerateMappings,
  normalizeRecords,
  deriveResourceName,
  parseInput,
} from '../utils/normalize';
import { SAMPLE_LEGACY_DATA } from '../sampleData';

const STORAGE_KEY = 'conduit-api-config';

interface PersistedState {
  rawInput: string;
  resourceName: string;
  mappings: FieldMapping[];
}

function loadFromStorage(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    if (!parsed || !Array.isArray(parsed.mappings)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveToStorage(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage might be full or unavailable
  }
}

export interface UseApiGeneratorReturn {
  rawInput: string;
  schema: ParsedSchema | null;
  mappings: FieldMapping[];
  resourceName: string;
  normalizedData: NormalizedRecord[];
  error: string | null;
  autoDemo: boolean;
  setRawInput: (input: string) => void;
  setSchema: (schema: ParsedSchema) => void;
  setMappings: (mappings: FieldMapping[]) => void;
  setResourceName: (name: string) => void;
  reset: () => void;
}

export function useApiGenerator(): UseApiGeneratorReturn {
  const [rawInput, setRawInputState] = useState<string>('');
  const [schema, setSchemaState] = useState<ParsedSchema | null>(null);
  const [mappings, setMappingsState] = useState<FieldMapping[]>([]);
  const [resourceName, setResourceNameState] = useState<string>('resources');
  const [error, setError] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const [autoDemo, setAutoDemo] = useState(false);

  // Restore from localStorage on mount, or auto-load sample data on first visit
  useEffect(() => {
    const persisted = loadFromStorage();
    if (persisted) {
      setRawInputState(persisted.rawInput);
      setResourceNameState(persisted.resourceName);
      setMappingsState(persisted.mappings);
      // Try to restore schema by re-parsing
      if (persisted.rawInput) {
        try {
          const reparsed = parseInput(persisted.rawInput);
          setSchemaState(reparsed);
        } catch {
          // Schema parsing failed on restored data, leave it null
        }
      }
    } else {
      // First visit — auto-load sample data so the value is visible instantly
      try {
        const parsed = parseInput(SAMPLE_LEGACY_DATA);
        setRawInputState(SAMPLE_LEGACY_DATA);
        setSchemaState(parsed);
        setMappingsState(autoGenerateMappings(parsed.fields));
        setResourceNameState(deriveResourceName(parsed.fields));
        setAutoDemo(true);
      } catch {
        // Sample data failed to parse — leave empty
      }
    }
    setRestored(true);
  }, []);

  // Persist to localStorage on changes
  useEffect(() => {
    if (!restored) return;
    saveToStorage({
      rawInput,
      resourceName,
      mappings,
    });
  }, [rawInput, resourceName, mappings, restored]);

  const setRawInput = useCallback((input: string) => {
    setRawInputState(input);
  }, []);

  const setSchema = useCallback((newSchema: ParsedSchema) => {
    setSchemaState(newSchema);
    setRawInputState(newSchema.rawInput);
    const newMappings = autoGenerateMappings(newSchema.fields);
    setMappingsState(newMappings);
    setResourceNameState(deriveResourceName(newSchema.fields));
    setError(null);
  }, []);

  const setMappings = useCallback((newMappings: FieldMapping[]) => {
    setMappingsState(newMappings);
  }, []);

  const setResourceName = useCallback((name: string) => {
    setResourceNameState(name);
  }, []);

  const reset = useCallback(() => {
    setRawInputState('');
    setSchemaState(null);
    setMappingsState([]);
    setResourceNameState('resources');
    setError(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  // Compute normalized data from schema + mappings
  const normalizedData = useMemo<NormalizedRecord[]>(() => {
    if (!schema || mappings.length === 0) return [];
    return normalizeRecords(schema.records, mappings);
  }, [schema, mappings]);

  return {
    rawInput,
    schema,
    mappings,
    resourceName,
    normalizedData,
    error,
    autoDemo,
    setRawInput,
    setSchema,
    setMappings,
    setResourceName,
    reset,
  };
}
