export function SearchBar({ value, onChange, onSearch, disabled, caseSensitive, onCaseSensitiveChange, isSearching }) {
  function handleKeyDown(e) {
    if (e.key === 'Enter' && !disabled && !isSearching) {
      onSearch();
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          3. Termo ou Trecho
        </label>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={disabled ? 'Carregue um arquivo primeiro...' : 'Digite o termo a pesquisar...'}
          className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm
            placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500
            focus:border-blue-500 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
        />
      </div>

      <label className="flex items-center gap-2 cursor-pointer select-none w-fit">
        <input
          type="checkbox"
          checked={caseSensitive}
          onChange={(e) => onCaseSensitiveChange(e.target.checked)}
          className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
        />
        <span className="text-sm text-slate-600">Diferenciar maiúsculas/minúsculas</span>
      </label>

      <button
        onClick={onSearch}
        disabled={disabled || !value.trim() || isSearching}
        className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800
          disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed
          text-white font-semibold text-sm rounded-lg transition-colors duration-150
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        {isSearching ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Pesquisando...
          </span>
        ) : (
          '4. Pesquisar'
        )}
      </button>
    </div>
  );
}
