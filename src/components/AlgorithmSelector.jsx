export function AlgorithmSelector({ algorithms, selected, onChange }) {
  const current = algorithms[selected];

  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-slate-700 mb-2">
        2. Algoritmo de Busca
      </label>
      <select
        value={selected}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-800
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
      >
        {Object.values(algorithms).map((algo) => (
          <option key={algo.key} value={algo.key}>
            {algo.label} — {algo.complexity}
          </option>
        ))}
      </select>
      {current && (
        <p className="mt-1.5 text-xs text-slate-500">
          Complexidade: <span className="font-mono font-medium text-slate-700">{current.complexity}</span>
        </p>
      )}
    </div>
  );
}
