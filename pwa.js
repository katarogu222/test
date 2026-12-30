// Service Workerを登録し、初回表示で読み込んだ素材もオフライン用に保存させる
if ('serviceWorker' in navigator) {
  const start = async () => {
    try {
      await navigator.serviceWorker.register('sw.js');
      const reg = await navigator.serviceWorker.ready;
      const urls = performance.getEntriesByType('resource')
        .filter(e => ['script', 'link', 'css', 'img'].includes(e.initiatorType))
        .map(e => e.name);
      reg.active.postMessage({ type: 'cache-urls', urls });
    } catch (e) {
      console.warn('オフライン機能を有効にできませんでした', e);
    }
  };
  if (document.readyState === 'complete') start();
  else addEventListener('load', start);
}
