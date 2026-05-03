import { SpanStatusCode } from '@opentelemetry/api';
import { SeverityNumber } from '@opentelemetry/api-logs';
import { tracer, meter, logger } from './index.js';

const searchDurationHistogram = meter.createHistogram('search_duration_ms', {
  description: 'Duração das operações de busca em milissegundos',
  unit: 'ms',
});

const searchRequestsCounter = meter.createCounter('search_requests', {
  description: 'Total de requisições de busca',
});

const documentSizeHistogram = meter.createHistogram('document_size_chars', {
  description: 'Tamanho dos documentos em caracteres',
  unit: 'chars',
});

export async function instrumentFileLoad(fileName, loadFn) {
  const span = tracer.startSpan('file.load', {
    attributes: { 'file.name': fileName },
  });

  try {
    const content = await loadFn();
    span.setAttributes({ 'file.size_chars': content.length });
    span.setStatus({ code: SpanStatusCode.OK });
    return content;
  } catch (err) {
    span.recordException(err);
    span.setStatus({ code: SpanStatusCode.ERROR, message: err.message });
    throw err;
  } finally {
    span.end();
  }
}

export function instrumentSearch(algorithmKey, text, pattern, searchFn) {
  const n = text.length;
  const m = pattern.length;

  const span = tracer.startSpan('search.execute', {
    attributes: {
      'search.algorithm': algorithmKey,
      'search.text_length': n,
      'search.pattern_length': m,
    },
  });

  logger.emit({
    severityNumber: SeverityNumber.INFO,
    body: `Iniciando busca: algoritmo=${algorithmKey} N=${n} M=${m}`,
    attributes: {
      'search.algorithm': algorithmKey,
      'search.text_length': n,
      'search.pattern_length': m,
    },
  });

  try {
    const normalizeSpan = tracer.startSpan('search.normalize');
    normalizeSpan.end();

    const execSpan = tracer.startSpan('search.algorithm', {
      attributes: { 'search.algorithm': algorithmKey },
    });

    let result;
    try {
      result = searchFn(text, pattern);
    } finally {
      execSpan.end();
    }

    const formatSpan = tracer.startSpan('search.format_result');
    const attributes = {
      algorithm: algorithmKey,
      found: String(result.found),
    };
    searchDurationHistogram.record(result.executionTime, attributes);
    searchRequestsCounter.add(1, attributes);
    documentSizeHistogram.record(n, { algorithm: algorithmKey });
    formatSpan.end();

    span.setAttributes({
      'search.found': result.found,
      'search.occurrences': result.occurrences,
      'search.execution_time_ms': result.executionTime,
    });
    span.setStatus({ code: SpanStatusCode.OK });

    logger.emit({
      severityNumber: SeverityNumber.INFO,
      body: `Busca finalizada: ${result.occurrences} ocorrências em ${result.executionTime.toFixed(2)}ms`,
      attributes: {
        'search.algorithm': algorithmKey,
        'search.found': result.found,
        'search.occurrences': result.occurrences,
        'search.execution_time_ms': result.executionTime,
      },
    });

    return result;
  } catch (err) {
    span.recordException(err);
    span.setStatus({ code: SpanStatusCode.ERROR, message: err.message });

    logger.emit({
      severityNumber: SeverityNumber.ERROR,
      body: `Erro na busca: ${err.message}`,
      attributes: { 'search.algorithm': algorithmKey, 'error.message': err.message },
    });

    throw err;
  } finally {
    span.end();
  }
}
