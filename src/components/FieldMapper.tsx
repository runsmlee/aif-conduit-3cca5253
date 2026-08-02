import { useEffect, useRef } from 'react';
import type { FieldMapping, FieldType } from '../types';
import { autoGenerateMappings, toSnakeCase } from '../utils/normalize';

interface FieldMapperProps {
  fields: string[];
  mappings: FieldMapping[];
  onMappingsChange: (mappings: FieldMapping[]) => void;
  animateRows?: boolean;
}

const FIELD_TYPES: FieldType[] = ['string', 'number', 'boolean', 'date'];

export default function FieldMapper({
  fields,
  mappings,
  onMappingsChange,
  animateRows = false,
}: FieldMapperProps) {
  const prevFieldsKey = useRef<string>('');

  // Auto-generate mappings when fields change and current mappings don't match
  useEffect(() => {
    const fieldsKey = fields.join(',');
    if (fieldsKey === prevFieldsKey.current) return;
    prevFieldsKey.current = fieldsKey;

    if (fields.length === 0) return;

    // Check if current mappings match the fields
    const currentSources = mappings.map((m) => m.source).join(',');
    if (currentSources === fieldsKey) return;

    // Auto-generate new mappings
    onMappingsChange(autoGenerateMappings(fields));
  }, [fields, mappings, onMappingsChange]);

  const updateMapping = (index: number, updates: Partial<FieldMapping>) => {
    const newMappings = mappings.map((m, i) =>
      i === index ? { ...m, ...updates } : m,
    );
    onMappingsChange(newMappings);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-[1fr_1fr_100px_1fr] gap-2 border-b border-gray-100 pb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
        <div>Legacy Field</div>
        <div>Target Name</div>
        <div>Type</div>
        <div>Default</div>
      </div>
      <div className="flex flex-col gap-2">
        {mappings.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
            <svg className="h-8 w-8 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 00-1.883 2.542l.857 6a2.25 2.25 0 002.227 1.932H19.05a2.25 2.25 0 002.227-1.932l.857-6a2.25 2.25 0 00-1.883-2.542m-16.5 0V6A2.25 2.25 0 016 3.75h3.879a1.5 1.5 0 011.06.44l2.122 2.12a1.5 1.5 0 001.06.44H18A2.25 2.25 0 0120.25 9v.776" />
            </svg>
            <p className="text-sm text-gray-400">
              Paste legacy data above to begin mapping fields
            </p>
          </div>
        )}
        {mappings.map((mapping, index) => {
          const isUnmapped = !mapping.target.trim();
          return (
            <div
              key={mapping.source}
              data-testid={`mapping-row-${mapping.source}`}
              className={`grid grid-cols-[1fr_1fr_100px_1fr] gap-2 rounded-lg border px-3 py-2 transition-all duration-200 ${
                animateRows ? `animate-mapping-pop stagger-${Math.min(index, 5)}` : ''
              } ${
                isUnmapped
                  ? 'border-red-200 bg-red-50/50'
                  : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm'
              }`}
            >
              <div className="flex items-center overflow-hidden">
                <code className="truncate font-mono text-sm font-medium text-gray-600" title={mapping.source}>
                  {mapping.source}
                </code>
              </div>
              <input
                type="text"
                value={mapping.target}
                onChange={(e) =>
                  updateMapping(index, {
                    target: toSnakeCase(e.target.value) || e.target.value,
                  })
                }
                placeholder="normalized_name"
                className={`rounded-md border px-2 py-1 font-mono text-sm outline-none transition-all duration-200 ${
                  isUnmapped
                    ? 'border-red-200 bg-white text-red-600 placeholder:text-red-300'
                    : 'border-gray-200 bg-white text-gray-800 placeholder:text-gray-400'
                } focus:border-primary focus:ring-2 focus:ring-primary/10`}
                aria-label={`Target name for ${mapping.source}`}
              />
              <select
                value={mapping.type}
                onChange={(e) =>
                  updateMapping(index, {
                    type: e.target.value as FieldType,
                  })
                }
                className="cursor-pointer rounded-md border border-gray-200 bg-white px-1 py-1 text-sm text-gray-700 outline-none transition-all duration-200 hover:border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/10"
                aria-label={`Type for ${mapping.source}`}
              >
                {FIELD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={mapping.defaultValue}
                onChange={(e) =>
                  updateMapping(index, { defaultValue: e.target.value })
                }
                placeholder="(none)"
                className="rounded-md border border-gray-200 bg-white px-2 py-1 font-mono text-sm text-gray-500 outline-none transition-all duration-200 placeholder:text-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/10"
                aria-label={`Default value for ${mapping.source}`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
