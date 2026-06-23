import { useState, useCallback } from 'react';
import type { NormalizedRecord, ApiResponse } from '../types';

interface SandboxTesterProps {
  resourceName: string;
  normalizedData: NormalizedRecord[];
}

export default function SandboxTester({
  resourceName,
  normalizedData,
}: SandboxTesterProps) {
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const hasData = normalizedData.length > 0;

  const sendRequest = useCallback(() => {
    if (!hasData) return;

    setLoading(true);
    const startTime = performance.now();

    // Simulate a real GET request by processing the normalized data synchronously
    // This is client-side computation, not a fake delay
    const responseBody = {
      data: normalizedData,
      meta: {
        total: normalizedData.length,
        count: normalizedData.length,
        resource: resourceName,
      },
    };

    const elapsed = performance.now() - startTime;

    setResponse({
      status: 200,
      body: responseBody,
      responseTimeMs: Math.max(1, Math.round(elapsed)),
    });
    setLoading(false);
  }, [normalizedData, resourceName, hasData]);

  const responseJson = response
    ? JSON.stringify(response.body, null, 2)
    : '';

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">
          API Sandbox
        </h3>
        <button
          type="button"
          onClick={sendRequest}
          disabled={!hasData || loading}
          className="btn-primary"
        >
          {loading ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Sending...
            </>
          ) : (
            <>
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M3.105 2.289a.75.75 0 00-.826.95l1.414 4.925A1.5 1.5 0 005.135 9.25h6.115a.75.75 0 010 1.5H5.135a1.5 1.5 0 00-1.442 1.086l-1.414 4.926a.75.75 0 00.826.95 28.896 28.896 0 0015.293-7.154.75.75 0 000-1.115A28.897 28.897 0 003.105 2.289z" />
              </svg>
              Send Request
            </>
          )}
        </button>
      </div>

      {!hasData && (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gray-200 bg-gray-50/50 px-4 py-8 text-center">
          <svg className="h-8 w-8 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
          </svg>
          <p className="max-w-xs text-sm text-gray-400">
            No data loaded. Paste legacy data and map fields to test the API.
          </p>
        </div>
      )}

      {response && (
        <div className="flex flex-col gap-3 animate-slide-up">
          <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50/50 px-3 py-2 text-sm">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-500">Status:</span>
              <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                {response.status} OK
              </span>
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <svg className="h-3.5 w-3.5 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" />
              </svg>
              <span className="font-mono text-xs text-gray-500">
                {response.responseTimeMs}ms
              </span>
            </div>
          </div>
          <div className="overflow-hidden rounded-lg border border-gray-800 bg-gray-900">
            <div className="flex items-center gap-1.5 border-b border-gray-800 px-4 py-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
              <span className="ml-2 text-xs font-medium text-gray-400">
                Response Body
              </span>
            </div>
            <pre className="code-scroll max-h-56 overflow-auto p-4 font-mono text-xs leading-relaxed text-green-400">
              {responseJson}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
