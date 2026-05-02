import { useSearch } from './hooks/useSearch.js';
import { FileUploader } from './components/FileUploader.jsx';
import { AlgorithmSelector } from './components/AlgorithmSelector.jsx';
import { SearchBar } from './components/SearchBar.jsx';
import { ResultsPanel } from './components/ResultsPanel.jsx';

export default function App() {
  const {
    fileName,
    pattern,
    setPattern,
    selectedAlgorithm,
    setSelectedAlgorithm,
    caseSensitive,
    setCaseSensitive,
    result,
    isSearching,
    error,
    algorithms,
    handleFileLoad,
    handleClearFile,
    handleSearch,
    text,
  } = useSearch();

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-none">Motor de Busca em Documentos</h1>
            <p className="text-xs text-slate-500 mt-0.5">Pesquisa de palavras e trechos com algoritmos de substring search</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6">

          {/* Painel de controles */}
          <aside>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
              <FileUploader
                onFileLoad={handleFileLoad}
                onClear={handleClearFile}
                fileName={fileName}
              />

              <div className="border-t border-slate-100 pt-4">
                <AlgorithmSelector
                  algorithms={algorithms}
                  selected={selectedAlgorithm}
                  onChange={setSelectedAlgorithm}
                />
              </div>

              <div className="border-t border-slate-100 pt-4">
                <SearchBar
                  value={pattern}
                  onChange={setPattern}
                  onSearch={handleSearch}
                  disabled={!text}
                  caseSensitive={caseSensitive}
                  onCaseSensitiveChange={setCaseSensitive}
                  isSearching={isSearching}
                />
              </div>
            </div>

            {/* Info sobre o Strategy Pattern */}
            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <p className="text-xs font-semibold text-amber-800 mb-1">Arquitetura: Strategy Pattern</p>
              <p className="text-xs text-amber-700">
                Cada algoritmo é uma estratégia independente com a mesma interface{' '}
                <code className="font-mono bg-amber-100 px-1 rounded">search(texto, padrão)</code>.
                A seleção ocorre em tempo de execução via dropdown.
              </p>
            </div>
          </aside>

          {/* Painel de resultados */}
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 min-h-80">
            <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
              <span className="flex items-center justify-center w-5 h-5 bg-slate-700 text-white text-xs rounded-full font-bold">5</span>
              Área de Resultados
            </h2>
            <ResultsPanel
              result={result}
              error={error}
              isSearching={isSearching}
            />
          </section>

        </div>
      </main>
    </div>
  );
}
