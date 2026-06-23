import { useState, useCallback, useRef } from 'react';
import type { ParsedSchema } from '../types';
import { parseInput } from '../utils/normalize';

const SAMPLE_DATA = JSON.stringify(
  [
    {
      CUST_NM: 'Acme Corporation',
      acct_num: '10045',
      CreatedDt: '2024-01-15',
      BAL_AMT: '15420.50',
      IS_ACTV: 'Y',
    },
    {
      CUST_NM: 'Globex Industries',
      acct_num: '10046',
      CreatedDt: '2024-02-20',
      BAL_AMT: '8900.00',
      IS_ACTV: 'N',
    },
    {
      CUST_NM: 'Initech LLC',
      acct_num: '10047',
      CreatedDt: '2024-03-10',
      BAL_AMT: '23100.75',
      IS_ACTV: 'Y',
    },
  ],
  null,
  2,
);

interface LegacySchemaInputProps {
  onSchemaParsed: (schema: ParsedSchema) => void;
}

export default function LegacySchemaInput({
  onSchemaParsed,
}: LegacySchemaInputProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleParse = useCallback(
    (input: string) => {
      if (!input.trim()) {
        setError(null);
        return;
      }
      try {
        const schema = parseInput(input);
        setError(null);
        onSchemaParsed(schema);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to parse input');
      }
    },
    [onSchemaParsed],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      setValue(newValue);
      handleParse(newValue);
    },
    [handleParse],
  );

  const handleLoadSample = useCallback(() => {
    setValue(SAMPLE_DATA);
    handleParse(SAMPLE_DATA);
  }, [handleParse]);

  const handleFileUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      setValue(text);
      handleParse(text);
    },
    [handleParse],
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor="legacy-input"
          className="text-sm font-semibold text-gray-900"
        >
          Legacy Data Input
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="btn-secondary !py-1 !text-xs"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
            </svg>
            Load Sample
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary !py-1 !text-xs"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M5.5 17a4.5 4.5 0 01-1.44-8.765 4.5 4.5 0 018.302-3.046 3.5 3.5 0 014.504 4.272A4 4 0 0115 17H5.5zm3.75-2.75a.75.75 0 001.5 0V9.66l2.95 2.95a.75.75 0 101.06-1.06l-4.25-4.25a.75.75 0 00-1.06 0l-4.25 4.25a.75.75 0 101.06 1.06l2.95-2.95v4.59z" />
            </svg>
            Upload File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv"
            onChange={handleFileUpload}
            className="hidden"
            aria-label="Upload JSON or CSV file"
          />
        </div>
      </div>
      <div className="group relative">
        <textarea
          id="legacy-input"
          value={value}
          onChange={handleChange}
          placeholder='Paste JSON array or CSV here...&#10;e.g. [{"CUST_NM": "Acme", "acct_num": "123"}]'
          className="h-52 w-full resize-none rounded-lg border border-gray-200 bg-gray-50/50 p-3 font-mono text-sm leading-relaxed text-gray-900 outline-none transition-all duration-200 placeholder:text-gray-400 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10"
          spellCheck={false}
          aria-label="Legacy data input"
        />
      </div>
      {error && (
        <p className="flex items-center gap-1.5 text-sm text-primary" role="alert">
          <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
