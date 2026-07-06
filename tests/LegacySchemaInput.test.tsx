import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LegacySchemaInput from '../src/components/LegacySchemaInput';

describe('LegacySchemaInput', () => {
  it('renders without crash', () => {
    render(<LegacySchemaInput onSchemaParsed={vi.fn()} />);
  });

  it('renders a textarea for pasting JSON or CSV data', () => {
    render(<LegacySchemaInput onSchemaParsed={vi.fn()} />);
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(textarea).toBeInTheDocument();
  });

  it('shows a file upload button that accepts .json and .csv files', () => {
    render(<LegacySchemaInput onSchemaParsed={vi.fn()} />);
    const fileInput = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    expect(fileInput).toBeInTheDocument();
    expect(fileInput.accept).toContain('.json');
    expect(fileInput.accept).toContain('.csv');
  });

  it('displays a validation error when input is malformed JSON', () => {
    render(<LegacySchemaInput onSchemaParsed={vi.fn()} />);
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: '{invalid json}}}' } });
    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert.textContent).toMatch(/invalid json/i);
  });

  it('calls onSchemaParsed callback with parsed field list when valid JSON array is pasted', () => {
    const onSchemaParsed = vi.fn();
    render(<LegacySchemaInput onSchemaParsed={onSchemaParsed} />);
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    const validJson = JSON.stringify([
      { CUST_NM: 'Acme', acct_num: '123' },
      { CUST_NM: 'Globex', acct_num: '456' },
    ]);
    fireEvent.change(textarea, { target: { value: validJson } });
    expect(onSchemaParsed).toHaveBeenCalled();
    const result = onSchemaParsed.mock.calls[onSchemaParsed.mock.calls.length - 1][0];
    expect(result.fields).toContain('CUST_NM');
    expect(result.fields).toContain('acct_num');
  });

  it('calls onSchemaParsed callback with parsed field list when valid CSV is pasted', () => {
    const onSchemaParsed = vi.fn();
    render(<LegacySchemaInput onSchemaParsed={onSchemaParsed} />);
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    const csv = 'CUST_NM,acct_num\nAcme,123\nGlobex,456';
    fireEvent.change(textarea, { target: { value: csv } });
    expect(onSchemaParsed).toHaveBeenCalled();
    const result = onSchemaParsed.mock.calls[onSchemaParsed.mock.calls.length - 1][0];
    expect(result.fields).toContain('CUST_NM');
    expect(result.fields).toContain('acct_num');
  });

  it('auto-fills sample legacy data when "Load Sample" button is clicked', () => {
    const onSchemaParsed = vi.fn();
    render(<LegacySchemaInput onSchemaParsed={onSchemaParsed} />);
    const loadSampleButton = screen.getByRole('button', { name: /load sample/i });
    fireEvent.click(loadSampleButton);
    expect(onSchemaParsed).toHaveBeenCalled();
    const result = onSchemaParsed.mock.calls[onSchemaParsed.mock.calls.length - 1][0];
    expect(result.fields.length).toBeGreaterThanOrEqual(3);
  });

  it('pre-populates textarea with initialValue and fires onSchemaParsed on mount', () => {
    const onSchemaParsed = vi.fn();
    const sampleJson = JSON.stringify([
      { CUST_NM: 'Acme', acct_num: '10045' },
    ]);
    render(<LegacySchemaInput onSchemaParsed={onSchemaParsed} initialValue={sampleJson} />);
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(textarea.value).toContain('CUST_NM');
    expect(onSchemaParsed).toHaveBeenCalledWith(
      expect.objectContaining({
        fields: expect.arrayContaining(['CUST_NM', 'acct_num']),
      }),
    );
  });

  it('shows "Replace with your own data" prompt when sample data is loaded', () => {
    render(<LegacySchemaInput onSchemaParsed={vi.fn()} />);
    const loadSampleButton = screen.getByRole('button', { name: /load sample/i });
    fireEvent.click(loadSampleButton);
    expect(screen.getByText(/replace with your own data/i)).toBeInTheDocument();
  });
});
