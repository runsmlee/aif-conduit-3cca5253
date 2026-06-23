import { useMemo } from 'react';
import type { FieldMapping, NormalizedRecord } from '../types';

interface ApiPreviewProps {
  resourceName: string;
  mappings: FieldMapping[];
  normalizedData: NormalizedRecord[];
  onResourceNameChange: (name: string) => void;
}

export default function ApiPreview({
  resourceName,
  normalizedData,
  onResourceNameChange,
}: ApiPreviewProps) {
  const endpointUrl = `/api/v1/${resourceName}`;

  const jsonPreview = useMemo(() => {
    if (normalizedData.length === 0) {
      return JSON.stringify(
        {
          data: [],
          meta: { total: 0, count: 0 },
        },
        null,
        2,
      );
    }
    return JSON.stringify(
      {
        data: normalizedData,
        meta: {
          total: normalizedData.length,
          count: normalizedData.length,
        },
      },
      null,
      2,
    );
  }, [normalizedData]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 rounded-lg border border-gray-100 bg-gray-50/50 px-3 py-2">
        <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold tracking-wide text-emerald-700 ring-1 ring-inset ring-emerald-200">
          GET
        </span>
        <code className="flex-1 truncate font-mono text-sm text-gray-600">
          {endpointUrl}
        </code>
      </div>

      <div className="flex items-center gap-2">
        <label
          htmlFor="resource-name"
          className="flex-shrink-0 text-xs font-medium text-gray-500"
        >
          Resource:
        </label>
        <input
          id="resource-name"
          type="text"
          value={resourceName}
          onChange={(e) => onResourceNameChange(e.target.value)}
          className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-mono text-sm text-gray-800 outline-none transition-all duration-200 focus:border-primary focus:ring-2 focus:ring-primary/10"
          aria-label="API resource name"
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-800 bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-800 px-4 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
            <span className="ml-2 text-xs font-medium text-gray-400">
              Response Preview
            </span>
          </div>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            normalizedData.length > 0
              ? 'bg-emerald-500/10 text-emerald-400'
              : 'bg-gray-700 text-gray-400'
          }`}>
            {normalizedData.length} {normalizedData.length === 1 ? 'record' : 'records'}
          </span>
        </div>
        <pre className="code-scroll max-h-64 overflow-auto p-4 font-mono text-xs leading-relaxed text-green-400">
          {jsonPreview}
        </pre>
      </div>
    </div>
  );
}
