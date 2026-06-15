export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_start',
  main() {
    window.addEventListener('message', (event) => {
      if (event.source !== window || !event.data?.__DSR) return;
      const { type, entry } = event.data;
      browser.runtime.sendMessage({ type, entry }).catch(() => {});
    });
  },
});
