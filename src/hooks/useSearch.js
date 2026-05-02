import { useState, useCallback } from 'react';
import { ALGORITHMS, runSearch } from '../algorithms/index.js';
import { normalizeForSearch } from '../utils/textNormalizer.js';
import { parsePDF } from '../services/pdfParser.js';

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
      let content;
      if (file.type === 'application/pdf') {
        content = await parsePDF(file);
        if (!content) {
          setError('Não foi possível extrair texto do PDF. Verifique se é um PDF baseado em texto (não escaneado).');
          return;
        }
      } else {
        content = await file.text();
      }
      setText(content);
      setFileName(file.name);
    } catch (err) {
      setError(`Erro ao carregar arquivo: ${err.message}`);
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

    // queueMicrotask garante que o estado "Pesquisando..." seja renderizado
    // antes do algoritmo síncrono bloquear a thread
    queueMicrotask(() => {
      try {
        const { normalizedText, normalizedPattern } = normalizeForSearch(text, pattern, caseSensitive);
        const searchResult = runSearch(selectedAlgorithm, normalizedText, normalizedPattern);
        setResult(searchResult);
      } catch (err) {
        setError(`Erro durante a busca: ${err.message}`);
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
