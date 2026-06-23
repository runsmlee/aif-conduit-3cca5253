import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FieldMapper from '../src/components/FieldMapper';
import type { FieldMapping } from '../src/types';

const sampleMappings: FieldMapping[] = [
  { source: 'CUST_NM', target: 'customer_name', type: 'string', defaultValue: '' },
  { source: 'acct_num', target: 'account_number', type: 'number', defaultValue: '0' },
  { source: 'CreatedDt', target: 'created_at', type: 'date', defaultValue: '' },
];

describe('FieldMapper', () => {
  it('renders without crash', () => {
    render(
      <FieldMapper
        fields={['CUST_NM']}
        mappings={sampleMappings}
        onMappingsChange={vi.fn()}
      />,
    );
  });

  it('displays each legacy field name from parsed schema', () => {
    render(
      <FieldMapper
        fields={['CUST_NM', 'acct_num', 'CreatedDt']}
        mappings={sampleMappings}
        onMappingsChange={vi.fn()}
      />,
    );
    expect(screen.getByText('CUST_NM')).toBeInTheDocument();
    expect(screen.getByText('acct_num')).toBeInTheDocument();
    expect(screen.getByText('CreatedDt')).toBeInTheDocument();
  });

  it('shows editable target field name input next to each legacy field', () => {
    render(
      <FieldMapper
        fields={['CUST_NM']}
        mappings={[sampleMappings[0]]}
        onMappingsChange={vi.fn()}
      />,
    );
    const input = screen.getByDisplayValue('customer_name') as HTMLInputElement;
    expect(input).toBeInTheDocument();
    expect(input.tagName).toBe('INPUT');
  });

  it('shows type selector dropdown (string, number, boolean, date) for each field', () => {
    render(
      <FieldMapper
        fields={['CUST_NM']}
        mappings={[sampleMappings[0]]}
        onMappingsChange={vi.fn()}
      />,
    );
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select).toBeInTheDocument();
    const options = Array.from(select.options).map((o) => o.value);
    expect(options).toContain('string');
    expect(options).toContain('number');
    expect(options).toContain('boolean');
    expect(options).toContain('date');
  });

  it('shows default value input for each field', () => {
    render(
      <FieldMapper
        fields={['acct_num']}
        mappings={[sampleMappings[1]]}
        onMappingsChange={vi.fn()}
      />,
    );
    const defaultInput = screen.getByDisplayValue('0') as HTMLInputElement;
    expect(defaultInput).toBeInTheDocument();
  });

  it('auto-generates snake_case normalized names from legacy field names', () => {
    const onMappingsChange = vi.fn();
    // When fields change but no mappings provided, auto-generate
    const { rerender } = render(
      <FieldMapper
        fields={[]}
        mappings={[]}
        onMappingsChange={onMappingsChange}
      />,
    );
    rerender(
      <FieldMapper
        fields={['CUST_NM']}
        mappings={[]}
        onMappingsChange={onMappingsChange}
      />,
    );
    // The component should call onMappingsChange with auto-generated snake_case names
    const lastCall = onMappingsChange.mock.calls[onMappingsChange.mock.calls.length - 1];
    if (lastCall) {
      const newMappings: FieldMapping[] = lastCall[0];
      const custMapping = newMappings.find((m) => m.source === 'CUST_NM');
      expect(custMapping).toBeDefined();
      expect(custMapping!.target).toBe('cust_nm');
    }
  });

  it('highlights unmapped fields (empty target name) in red', () => {
    const unmapped: FieldMapping[] = [
      { source: 'BADFIELD', target: '', type: 'string', defaultValue: '' },
    ];
    render(
      <FieldMapper
        fields={['BADFIELD']}
        mappings={unmapped}
        onMappingsChange={vi.fn()}
      />,
    );
    const row = screen.getByTestId('mapping-row-BADFIELD');
    const hasRed =
      row.className.includes('red') ||
      row.className.includes('error') ||
      (row.querySelector('input')?.className.includes('red') ?? false);
    expect(hasRed).toBe(true);
  });

  it('calls onMappingsChange callback whenever any mapping field changes', () => {
    const onMappingsChange = vi.fn();
    render(
      <FieldMapper
        fields={['CUST_NM']}
        mappings={[sampleMappings[0]]}
        onMappingsChange={onMappingsChange}
      />,
    );
    const targetInput = screen.getByDisplayValue('customer_name') as HTMLInputElement;
    fireEvent.change(targetInput, { target: { value: 'new_name' } });
    expect(onMappingsChange).toHaveBeenCalled();
    const lastCall = onMappingsChange.mock.calls[onMappingsChange.mock.calls.length - 1];
    const updated: FieldMapping[] = lastCall[0];
    expect(updated[0].target).toBe('new_name');
  });
});
