import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ApiPreview from '../src/components/ApiPreview';
import type { FieldMapping, NormalizedRecord } from '../src/types';

const mappings: FieldMapping[] = [
  { source: 'CUST_NM', target: 'customer_name', type: 'string', defaultValue: '' },
  { source: 'acct_num', target: 'account_number', type: 'number', defaultValue: '0' },
];

const normalizedData: NormalizedRecord[] = [
  { customer_name: 'Acme', account_number: 123 },
  { customer_name: 'Globex', account_number: 456 },
];

describe('ApiPreview', () => {
  it('renders without crash', () => {
    render(
      <ApiPreview
        resourceName="customers"
        mappings={mappings}
        normalizedData={normalizedData}
        onResourceNameChange={vi.fn()}
      />,
    );
  });

  it('displays generated REST endpoint URL', () => {
    render(
      <ApiPreview
        resourceName="customers"
        mappings={mappings}
        normalizedData={normalizedData}
        onResourceNameChange={vi.fn()}
      />,
    );
    expect(screen.getByText(/\/api\/v1\/customers/)).toBeInTheDocument();
  });

  it('displays endpoint resource name input (editable, derived from data)', () => {
    const onResourceNameChange = vi.fn();
    render(
      <ApiPreview
        resourceName="customers"
        mappings={mappings}
        normalizedData={normalizedData}
        onResourceNameChange={onResourceNameChange}
      />,
    );
    const input = screen.getByDisplayValue('customers') as HTMLInputElement;
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'clients' } });
    expect(onResourceNameChange).toHaveBeenCalledWith('clients');
  });

  it('shows JSON response preview with normalized field names', () => {
    render(
      <ApiPreview
        resourceName="customers"
        mappings={mappings}
        normalizedData={normalizedData}
        onResourceNameChange={vi.fn()}
      />,
    );
    // The JSON preview should contain the normalized field names
    const previewText = document.body.textContent || '';
    expect(previewText).toContain('customer_name');
    expect(previewText).toContain('account_number');
  });

  it('shows HTTP method badge (GET)', () => {
    render(
      <ApiPreview
        resourceName="customers"
        mappings={mappings}
        normalizedData={normalizedData}
        onResourceNameChange={vi.fn()}
      />,
    );
    expect(screen.getByText('GET')).toBeInTheDocument();
  });

  it('updates response preview when field mappings change', () => {
    const { rerender } = render(
      <ApiPreview
        resourceName="customers"
        mappings={mappings}
        normalizedData={normalizedData}
        onResourceNameChange={vi.fn()}
      />,
    );
    // Initial preview has customer_name
    expect(screen.getByText(/customer_name/)).toBeInTheDocument();

    // Update with new mappings
    const newMappings: FieldMapping[] = [
      { source: 'CUST_NM', target: 'client_name', type: 'string', defaultValue: '' },
    ];
    const newNormalized: NormalizedRecord[] = [
      { client_name: 'Acme' },
    ];
    rerender(
      <ApiPreview
        resourceName="customers"
        mappings={newMappings}
        normalizedData={newNormalized}
        onResourceNameChange={vi.fn()}
      />,
    );
    expect(screen.getByText(/client_name/)).toBeInTheDocument();
  });
});
