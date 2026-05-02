// Normaliza texto e padrão sem modificar a string original
export function normalizeForSearch(text, pattern, caseSensitive) {
  if (caseSensitive) {
    return { normalizedText: text, normalizedPattern: pattern };
  }
  return {
    normalizedText: text.toLowerCase(),
    normalizedPattern: pattern.toLowerCase(),
  };
}
