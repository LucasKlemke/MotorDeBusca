import { PositionsList } from './PositionsList.jsx';

function StatCard({ label, value, accent }) {
  return (
    <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
      <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
      <p className={`text-lg font-bold font-mono ${accent || 'text-slate-800'}`}>{value}</p>
    </div>
  );
}

export function ResultsPanel({ result, error, isSearching }) {
  if (error) {
    return (
      <div className="h-full flex items-start">
        <div className="w-full p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-red-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (isSearching) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <svg className="animate-spin w-10 h-10 text-blue-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm text-slate-500 font-medium">Executando busca...</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center max-w-xs">
          <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p className="text-slate-500 font-medium">Nenhuma busca realizada</p>
          <p className="text-slate-400 text-sm mt-1">
            Carregue um arquivo, escolha um algoritmo e pesquise um termo.
          </p>
        </div>
      </div>
    );
  }

  const { found, occurrences, executionTime, textLength, patternLength, positions } = result;

  return (
    <div>
      <div className={`flex items-center gap-3 p-4 rounded-lg mb-5 border ${
        found
          ? 'bg-green-50 border-green-200'
          : 'bg-red-50 border-red-200'
      }`}>
        {found ? (
          <svg className="w-7 h-7 text-green-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ) : (
          <svg className="w-7 h-7 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )}
        <div>
          <p className={`font-bold text-lg ${found ? 'text-green-800' : 'text-red-800'}`}>
            {found ? 'Encontrado' : 'Não encontrado'}
          </p>
          <p className={`text-sm ${found ? 'text-green-700' : 'text-red-700'}`}>
            {found
              ? `${occurrences} ocorrência${occurrences !== 1 ? 's' : ''} no documento`
              : 'O termo não foi encontrado no documento'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
        <StatCard
          label="Ocorrências"
          value={occurrences.toLocaleString('pt-BR')}
          accent={found ? 'text-green-700' : 'text-slate-800'}
        />
        <StatCard
          label="Tempo de execução"
          value={`${executionTime.toFixed(3)} ms`}
          accent="text-blue-700"
        />
        <StatCard
          label="Tamanho do texto (N)"
          value={textLength.toLocaleString('pt-BR')}
        />
        <StatCard
          label="Tamanho do padrão (M)"
          value={patternLength.toLocaleString('pt-BR')}
        />
      </div>

      <PositionsList positions={positions} />
    </div>
  );
}
