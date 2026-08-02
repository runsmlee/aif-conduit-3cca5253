import { useEffect, useCallback, useState, useRef } from 'react';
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

/**
 * Demo transformation stages:
 * 0 — idle (not started or not a demo)
 * 1 — raw data visible, scanning input
 * 2 — analyzing fields (field mapper revealing)
 * 3 — API response generated (API preview revealing)
 * 4 — complete (sandbox revealed, animation done)
 */
const DEMO_STAGE = {
  IDLE: 0,
  DATA_SCANNING: 1,
  FIELDS_REVEALING: 2,
  API_REVEALING: 3,
  COMPLETE: 4,
} as const;

export default function App() {
  const apiGen = useApiGenerator();
  const [demoStage, setDemoStage] = useState<number>(DEMO_STAGE.IDLE);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Track page view on mount
  useEffect(() => {
    trackEvent('page_view', { path: window.location.pathname });
  }, []);

  // Run staged demo animation on first visit
  useEffect(() => {
    if (!apiGen.autoDemo) {
      setDemoStage(DEMO_STAGE.COMPLETE);
      return;
    }

    // Stage 1: Raw data visible, scanning starts
    setDemoStage(DEMO_STAGE.DATA_SCANNING);
    trackEvent('demo_started', { source: 'auto_load' });

    // Stage 2: Fields begin revealing (after ~800ms of scanning)
    timersRef.current.push(
      setTimeout(() => setDemoStage(DEMO_STAGE.FIELDS_REVEALING), 800),
    );

    // Stage 3: API response appears (after ~1600ms)
    timersRef.current.push(
      setTimeout(() => setDemoStage(DEMO_STAGE.API_REVEALING), 1600),
    );

    // Stage 4: Complete — sandbox revealed (after ~2400ms)
    timersRef.current.push(
      setTimeout(() => {
        setDemoStage(DEMO_STAGE.COMPLETE);
        trackEvent('demo_completed', { duration_ms: 2400 });
      }, 2400),
    );

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [apiGen.autoDemo]);

  const isDemoActive = demoStage > DEMO_STAGE.IDLE && demoStage < DEMO_STAGE.COMPLETE;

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

  // Visibility helpers — during demo, progressively reveal sections
  const showFieldMapper = !isDemoActive || demoStage >= DEMO_STAGE.FIELDS_REVEALING;
  const showApiPreview = !isDemoActive || demoStage >= DEMO_STAGE.API_REVEALING;
  const showSandbox = !isDemoActive || demoStage >= DEMO_STAGE.COMPLETE;
  const isScanning = demoStage === DEMO_STAGE.DATA_SCANNING;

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

      {/* Demo transformation progress banner */}
      {isDemoActive && (
        <div
          className="border-b border-primary/10 bg-gradient-to-r from-primary/5 via-amber-50/50 to-emerald-50/50"
          role="status"
          aria-live="polite"
          aria-label="Transformation in progress"
        >
          <div className="mx-auto max-w-7xl px-6 py-2.5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 animate-spin text-primary"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span className="text-sm font-medium demo-gradient-text">
                  {demoStage === DEMO_STAGE.DATA_SCANNING && 'Scanning legacy data structure…'}
                  {demoStage === DEMO_STAGE.FIELDS_REVEALING && 'Normalizing field names…'}
                  {demoStage === DEMO_STAGE.API_REVEALING && 'Generating REST API…'}
                </span>
              </div>
              {/* Progress bar */}
              <div className="ml-auto hidden h-1.5 w-40 overflow-hidden rounded-full bg-gray-100 sm:block">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary via-amber-400 to-emerald-500 transition-all duration-500 ease-out"
                  style={{
                    width: `${(demoStage / DEMO_STAGE.COMPLETE) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main workflow */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left column: Input + Field Mapper */}
          <div className="flex flex-col gap-6">
            <section
              className={`card ${isDemoActive ? 'ring-2 ring-primary/20' : 'animate-fade-in'}`}
              aria-label="Legacy data input"
            >
              <LegacySchemaInput
                onSchemaParsed={handleSchemaParsed}
                initialValue={apiGen.rawInput}
                isScanning={isScanning}
              />
            </section>

            {showFieldMapper && (
              <section
                className={`card ${demoStage === DEMO_STAGE.FIELDS_REVEALING ? 'animate-demo-reveal' : ''}`}
                aria-label="Field mapping"
              >
                <h2 className="section-label">
                  <span className="h-1 w-1 rounded-full bg-primary" />
                  Field Mapping
                  {demoStage === DEMO_STAGE.FIELDS_REVEALING && (
                    <span className="ml-auto text-[10px] font-normal normal-case tracking-normal text-primary">
                      mapping fields…
                    </span>
                  )}
                </h2>
                <FieldMapper
                  fields={apiGen.schema?.fields ?? []}
                  mappings={apiGen.mappings}
                  onMappingsChange={handleMappingsChange}
                  animateRows={demoStage === DEMO_STAGE.FIELDS_REVEALING}
                />
              </section>
            )}
          </div>

          {/* Right column: API Preview + Sandbox */}
          <div className="flex flex-col gap-6">
            {showApiPreview ? (
              <section
                className={`card ${demoStage === DEMO_STAGE.API_REVEALING ? 'animate-demo-reveal' : 'animate-fade-in'}`}
                aria-label="API preview"
              >
                <h2 className="section-label">
                  <span className="h-1 w-1 rounded-full bg-primary" />
                  API Preview
                  {demoStage === DEMO_STAGE.API_REVEALING && (
                    <span className="ml-auto flex items-center gap-1 text-[10px] font-normal normal-case tracking-normal text-emerald-600">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                      live
                    </span>
                  )}
                </h2>
                <ApiPreview
                  resourceName={apiGen.resourceName}
                  mappings={apiGen.mappings}
                  normalizedData={apiGen.normalizedData}
                  onResourceNameChange={handleResourceNameChange}
                />
              </section>
            ) : (
              /* Placeholder for API preview during demo */
              <section className="card flex min-h-[200px] items-center justify-center" aria-hidden="true">
                <div className="text-center">
                  <div className="mx-auto mb-3 h-8 w-8 animate-pulse rounded-lg bg-gray-100" />
                  <div className="mx-auto h-3 w-32 animate-pulse rounded bg-gray-100" />
                </div>
              </section>
            )}

            {showSandbox ? (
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
            ) : (
              /* Placeholder for sandbox during demo */
              <section className="card flex min-h-[120px] items-center justify-center" aria-hidden="true">
                <div className="text-center">
                  <div className="mx-auto mb-3 h-8 w-8 animate-pulse rounded-lg bg-gray-100" />
                  <div className="mx-auto h-3 w-24 animate-pulse rounded bg-gray-100" />
                </div>
              </section>
            )}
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
