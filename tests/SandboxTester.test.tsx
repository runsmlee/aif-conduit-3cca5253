import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SandboxTester from '../src/components/SandboxTester';
import type { NormalizedRecord } from '../src/types';

const normalizedData: NormalizedRecord[] = [
  { customer_name: 'Acme', account_number: 123, created_at: '2024-01-15T00:00:00.000Z' },
  { customer_name: 'Globex', account_number: 456, created_at: '2024-02-20T00:00:00.000Z' },
];

describe('SandboxTester', () => {
  it('renders without crash', () => {
    render(<SandboxTester resourceName="customers" normalizedData={normalizedData} />);
  });

  it('displays a "Send Request" button', () => {
    render(<SandboxTester resourceName="customers" normalizedData={normalizedData} />);
    expect(screen.getByRole('button', { name: /send request/i })).toBeInTheDocument();
  });

  it('on click, executes a simulated GET request against the normalized data', async () => {
    render(<SandboxTester resourceName="customers" normalizedData={normalizedData} />);
    const button = screen.getByRole('button', { name: /send request/i });
    fireEvent.click(button);
    await waitFor(() => {
      expect(screen.getByText(/200/)).toBeInTheDocument();
    });
  });

  it('displays HTTP 200 status code on successful request', async () => {
    render(<SandboxTester resourceName="customers" normalizedData={normalizedData} />);
    fireEvent.click(screen.getByRole('button', { name: /send request/i }));
    await waitFor(() => {
      expect(screen.getByText(/200/)).toBeInTheDocument();
    });
  });

  it('displays response body as formatted JSON with mapped field names', async () => {
    render(<SandboxTester resourceName="customers" normalizedData={normalizedData} />);
    fireEvent.click(screen.getByRole('button', { name: /send request/i }));
    await waitFor(() => {
      const body = document.body.textContent || '';
      expect(body).toContain('customer_name');
      expect(body).toContain('Acme');
    });
  });

  it('displays response time in milliseconds', async () => {
    render(<SandboxTester resourceName="customers" normalizedData={normalizedData} />);
    fireEvent.click(screen.getByRole('button', { name: /send request/i }));
    await waitFor(() => {
      expect(screen.getByText(/ms/i)).toBeInTheDocument();
    });
  });

  it('shows error state if no data is loaded', () => {
    render(<SandboxTester resourceName="customers" normalizedData={[]} />);
    expect(screen.getByText(/no data/i)).toBeInTheDocument();
  });
});
