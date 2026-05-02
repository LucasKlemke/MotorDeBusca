import { useState, useMemo } from 'react';

const PAGE_SIZE = 100;

export function PositionsList({ positions }) {
  const [expanded, setExpanded] = useState(false);

  const displayed = useMemo(
    () => (expanded ? positions : positions.slice(0, PAGE_SIZE)),
    [positions, expanded]
  );

  if (positions.length === 0) return null;

  return (
    <div className="mt-4">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
        Posições (índices base 0)
      </p>
      <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto">
        {displayed.map((pos, idx) => (
          <span
            key={idx}
            className="inline-block px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-mono rounded"
          >
            {pos}
          </span>
        ))}
      </div>
      {positions.length > PAGE_SIZE && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          {expanded
            ? 'Mostrar menos'
            : `Mostrar todas (${positions.length - PAGE_SIZE} restantes)`}
        </button>
      )}
    </div>
  );
}
