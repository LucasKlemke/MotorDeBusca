import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { ALGORITHMS, runSearch } from '../algorithms/index.js';
import { normalizeForSearch } from '../utils/textNormalizer.js';
import { parsePDF } from '../services/pdfParser.js';
import { instrumentFileLoad, instrumentSearch } from '../telemetry/instrumentation.js';

export function useSearch() {
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [pattern, setPattern] = useState('');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('bruteForce');
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [result, setResult] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);

  const handleFileLoad = useCallback(async (file) => {
    setError(null);
    setResult(null);
    try {
      const content = await instrumentFileLoad(file.name, async () => {
        if (file.type === 'application/pdf') {
          const parsed = await parsePDF(file);
          if (!parsed) throw new Error('Não foi possível extrair texto do PDF. Verifique se é um PDF baseado em texto (não escaneado).');
          return parsed;
        }
        return file.text();
      });
      setText(content);
      setFileName(file.name);
    } catch (err) {
      setError(err.message.startsWith('Não foi possível')
        ? err.message
        : `Erro ao carregar arquivo: ${err.message}`);
    }
  }, []);

  const handleClearFile = useCallback(() => {
    setText('');
    setFileName('');
    setResult(null);
    setError(null);
    setPattern('');
  }, []);

  const handleSearch = useCallback(() => {
    if (!text || !pattern.trim()) return;
    setIsSearching(true);
    setError(null);
    queueMicrotask(() => {
      try {
        const { normalizedText, normalizedPattern } = normalizeForSearch(text, pattern, caseSensitive);
        const searchResult = instrumentSearch(
          selectedAlgorithm,
          normalizedText,
          normalizedPattern,
          (t, p) => runSearch(selectedAlgorithm, t, p),
        );
        setResult(searchResult);

        const label = ALGORITHMS[selectedAlgorithm]?.label ?? selectedAlgorithm;
        const time = searchResult.executionTime.toFixed(2);
        if (searchResult.found) {
          toast.success(`${searchResult.occurrences} ocorrência(s) encontrada(s)`, {
            description: `${label} · ${time} ms`,
          });
        } else {
          toast.error('Nenhuma ocorrência encontrada', {
            description: `${label} · ${time} ms`,
          });
        }
      } catch (err) {
        setError(`Erro durante a busca: ${err.message}`);
        toast.error('Erro durante a busca', { description: err.message });
      } finally {
        setIsSearching(false);
      }
    });
  }, [text, pattern, selectedAlgorithm, caseSensitive]);

  return {
    text,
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
    algorithms: ALGORITHMS,
    handleFileLoad,
    handleClearFile,
    handleSearch,
  };
}
