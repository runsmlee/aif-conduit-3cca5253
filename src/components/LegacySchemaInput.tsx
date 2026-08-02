import { useState, useCallback, useRef, useEffect } from 'react';
import type { ParsedSchema } from '../types';
import { parseInput } from '../utils/normalize';
import { SAMPLE_LEGACY_DATA } from '../sampleData';

interface LegacySchemaInputProps {
  onSchemaParsed: (schema: ParsedSchema) => void;
  initialValue?: string;
  isScanning?: boolean;
}

export default function LegacySchemaInput({
  onSchemaParsed,
  initialValue = '',
  isScanning = false,
}: LegacySchemaInputProps) {
  const [value, setValue] = useState(initialValue);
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

  // Fire onSchemaParsed once on mount if initialValue contains data
  useEffect(() => {
    if (initialValue.trim()) {
      handleParse(initialValue);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      setValue(newValue);
      handleParse(newValue);
    },
    [handleParse],
  );

  const handleLoadSample = useCallback(() => {
    setValue(SAMPLE_LEGACY_DATA);
    handleParse(SAMPLE_LEGACY_DATA);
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

  const isSampleData = value === SAMPLE_LEGACY_DATA;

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
        {isSampleData && (
          <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary backdrop-blur-sm">
            <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M2.695 14.763l-1.262 3.155a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.501a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" />
            </svg>
            Replace with your own data
          </div>
        )}
        {isScanning && (
          <div className="scan-overlay animate-scan-line" aria-hidden="true" />
        )}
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
