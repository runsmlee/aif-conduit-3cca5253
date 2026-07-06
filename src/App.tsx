import { useEffect, useCallback } from 'react';
import LegacySchemaInput from './components/LegacySchemaInput';
import FieldMapper from './components/FieldMapper';
import ApiPreview from './components/ApiPreview';
import SandboxTester from './components/SandboxTester';
import { useApiGenerator } from './hooks/useApiGenerator';
import type { ParsedSchema, FieldMapping } from './types';

function trackEvent(event: string, props?: Record<string, unknown>): void {
  if (typeof window !== 'undefined' && window.aif?.track) {
    window.aif.track(event, props);
  }
}

export default function App() {
  const apiGen = useApiGenerator();

  // Track page view on mount
  useEffect(() => {
    trackEvent('page_view', { path: window.location.pathname });
  }, []);

  const handleSchemaParsed = useCallback(
    (schema: ParsedSchema) => {
      apiGen.setSchema(schema);
      trackEvent('data_pasted', {
        format: schema.format,
        field_count: schema.fields.length,
        record_count: schema.records.length,
      });
    },
    [apiGen],
  );

  const handleMappingsChange = useCallback(
    (mappings: FieldMapping[]) => {
      apiGen.setMappings(mappings);
      const mappedCount = mappings.filter((m) => m.target).length;
      if (mappedCount > 0) {
        trackEvent('field_mapped', { mapped: mappedCount, total: mappings.length });
      }
    },
    [apiGen],
  );

  const handleResourceNameChange = useCallback(
    (name: string) => {
      apiGen.setResourceName(name);
      trackEvent('api_generated', { resource: name });
    },
    [apiGen],
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary-600 text-white shadow-sm">
              <span className="text-base font-bold">C</span>
            </div>
            <div className="flex items-baseline gap-2">
              <h1 className="text-lg font-bold tracking-tight text-gray-900">Conduit</h1>
              <span className="hidden text-sm text-gray-400 sm:inline">
                Paste legacy data. Get a modern API. Instantly.
              </span>
            </div>
          </div>
          {apiGen.rawInput && (
            <button
              type="button"
              onClick={apiGen.reset}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-500 transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-primary active:scale-95"
            >
              Reset
            </button>
          )}
        </div>
      </header>

      {/* Main workflow */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left column: Input + Field Mapper */}
          <div className="flex flex-col gap-6">
            <section
              className="card animate-fade-in"
              aria-label="Legacy data input"
            >
              <LegacySchemaInput
                onSchemaParsed={handleSchemaParsed}
                initialValue={apiGen.rawInput}
              />
            </section>

            <section
              className="card animate-fade-in"
              aria-label="Field mapping"
            >
              <h2 className="section-label">
                <span className="h-1 w-1 rounded-full bg-primary" />
                Field Mapping
              </h2>
              <FieldMapper
                fields={apiGen.schema?.fields ?? []}
                mappings={apiGen.mappings}
                onMappingsChange={handleMappingsChange}
              />
            </section>
          </div>

          {/* Right column: API Preview + Sandbox */}
          <div className="flex flex-col gap-6">
            <section
              className="card animate-fade-in"
              aria-label="API preview"
            >
              <h2 className="section-label">
                <span className="h-1 w-1 rounded-full bg-primary" />
                API Preview
              </h2>
              <ApiPreview
                resourceName={apiGen.resourceName}
                mappings={apiGen.mappings}
                normalizedData={apiGen.normalizedData}
                onResourceNameChange={handleResourceNameChange}
              />
            </section>

            <section
              className="card animate-fade-in"
              aria-label="Sandbox tester"
            >
              <h2 className="section-label">
                <span className="h-1 w-1 rounded-full bg-primary" />
                Sandbox
              </h2>
              <SandboxTester
                resourceName={apiGen.resourceName}
                normalizedData={apiGen.normalizedData}
              />
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-xs text-gray-400">
          <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
          </svg>
          <span>All data transformation runs client-side. Your data never leaves the browser.</span>
        </div>
      </footer>
    </div>
  );
}
