import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useApiGenerator } from '../src/hooks/useApiGenerator';
import { SAMPLE_LEGACY_DATA } from '../src/sampleData';
import type { FieldMapping } from '../src/types';

describe('useApiGenerator', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('auto-loads sample data on first visit when no localStorage exists', () => {
    const { result } = renderHook(() => useApiGenerator());

    // After mount effect runs
    expect(result.current.rawInput).toBe(SAMPLE_LEGACY_DATA);
    expect(result.current.schema).not.toBeNull();
    expect(result.current.mappings.length).toBeGreaterThan(0);
    expect(result.current.normalizedData.length).toBeGreaterThan(0);
    // Should flag that this was an auto-demo (first visit)
    expect(result.current.autoDemo).toBe(true);
  });

  it('does not flag autoDemo when restoring from localStorage', () => {
    const persistedState = {
      rawInput: SAMPLE_LEGACY_DATA,
      resourceName: 'customers',
      mappings: [
        { source: 'CUST_NM', target: 'customer_name', type: 'string' as const, defaultValue: '' },
      ],
    };
    localStorage.setItem('conduit-api-config', JSON.stringify(persistedState));

    const { result } = renderHook(() => useApiGenerator());
    expect(result.current.autoDemo).toBe(false);
  });

  it('generates normalized dataset from legacy data + field mappings', () => {
    const { result } = renderHook(() => useApiGenerator());

    expect(result.current.normalizedData.length).toBe(3);
    // Check that normalized data has snake_case keys
    const firstRecord = result.current.normalizedData[0];
    expect(firstRecord).toHaveProperty('cust_nm');
    expect(firstRecord).toHaveProperty('account_number');
  });

  it('applies type casting (string → number, string → date) correctly', () => {
    const { result } = renderHook(() => useApiGenerator());

    const firstRecord = result.current.normalizedData[0];
    // accountNumber should be cast to number
    expect(typeof firstRecord.account_number).toBe('number');
    // CreatedDt should be cast to date (ISO string)
    expect(firstRecord.created_dt).toMatch(/^\d{4}-\d{2}-\d{2}/);
  });

  it('persists configuration to localStorage on changes', () => {
    renderHook(() => useApiGenerator());

    // The hook auto-loads sample data which triggers persistence
    const stored = localStorage.getItem('conduit-api-config');
    expect(stored).not.toBeNull();
  });

  it('restores configuration from localStorage on hook initialization', () => {
    // Pre-populate localStorage
    const persistedState = {
      rawInput: SAMPLE_LEGACY_DATA,
      resourceName: 'customers',
      mappings: [
        { source: 'CUST_NM', target: 'customer_name', type: 'string' as const, defaultValue: '' },
      ],
    };
    localStorage.setItem('conduit-api-config', JSON.stringify(persistedState));

    const { result } = renderHook(() => useApiGenerator());

    expect(result.current.resourceName).toBe('customers');
    expect(result.current.rawInput).toBe(SAMPLE_LEGACY_DATA);
    // The restored mapping should override the auto-generated ones
    expect(result.current.mappings.some((m: FieldMapping) => m.target === 'customer_name')).toBe(true);
  });
});
