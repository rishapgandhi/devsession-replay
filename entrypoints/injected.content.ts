export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_start',
  world: 'MAIN',
  main() {
    const genId = () => Math.random().toString(36).slice(2, 10);

    // Console interception
    const origConsole = { log: console.log, warn: console.warn, error: console.error, info: console.info, debug: console.debug };
    (['log', 'warn', 'error', 'info', 'debug'] as const).forEach((level) => {
      console[level] = (...args: unknown[]) => {
        window.postMessage({ __DSR: true, type: 'CONSOLE_ENTRY', entry: {
          id: genId(), level, args: args.map(String), timestamp: Date.now(), stack: level === 'error' ? new Error().stack : undefined,
        }}, '*');
        origConsole[level](...args);
      };
    });

    // Fetch interception
    const origFetch = window.fetch;
    window.fetch = async (input, init) => {
      const id = genId();
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      const method = init?.method || 'GET';
      const start = Date.now();
      try {
        const res = await origFetch(input, init);
        const body = await res.clone().text().catch(() => '');
        window.postMessage({ __DSR: true, type: 'NETWORK_ENTRY', entry: {
          id, method, url, requestHeaders: {}, requestBody: init?.body?.toString(),
          responseStatus: res.status, responseHeaders: Object.fromEntries(res.headers.entries()),
          responseBody: body.slice(0, 4096), startTime: start, duration: Date.now() - start,
        }}, '*');
        return res;
      } catch (err: any) {
        window.postMessage({ __DSR: true, type: 'NETWORK_ENTRY', entry: {
          id, method, url, requestHeaders: {}, responseStatus: 0, responseHeaders: {},
          startTime: start, duration: Date.now() - start, error: err.message,
        }}, '*');
        throw err;
      }
    };

    // Error capture
    window.addEventListener('error', (e) => {
      window.postMessage({ __DSR: true, type: 'ERROR_ENTRY', entry: {
        id: genId(), message: e.message, stack: e.error?.stack || '', filename: e.filename,
        lineno: e.lineno, colno: e.colno, timestamp: Date.now(), type: 'uncaught',
      }}, '*');
    });
    window.addEventListener('unhandledrejection', (e) => {
      window.postMessage({ __DSR: true, type: 'ERROR_ENTRY', entry: {
        id: genId(), message: String(e.reason), stack: e.reason?.stack || '',
        filename: '', lineno: 0, colno: 0, timestamp: Date.now(), type: 'unhandledrejection',
      }}, '*');
    });
  },
});
