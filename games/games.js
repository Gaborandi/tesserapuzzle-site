(() => {
  'use strict';
  const sources = new URLSearchParams(location.search).getAll('src');
  const allowed = ['instagram', 'tiktok', 'youtube', 'facebook', 'share', 'whatsapp', 'instagram_story'];
  if (sources.length !== 1 || !allowed.includes(sources[0])) return;
  const src = sources[0];
  const apps = ['6773765192', '6772494283', '6820984386', '6820236077', '6833091334'];
  const playTags = new URLSearchParams({
    utm_source: src, utm_medium: 'social', utm_campaign: 'studio_nov26'
  });
  for (const link of document.querySelectorAll('a[href]')) {
    const url = new URL(link.href);
    const id = url.pathname.match(/^\/app\/id(\d+)$/)?.[1];
    if (url.origin === 'https://apps.apple.com' && apps.includes(id)) {
      url.pathname = '/app/apple-store/id' + id;
      url.search = new URLSearchParams({pt: '120202877', ct: src, mt: '8'});
    } else if (link.hasAttribute('data-tessera-play')) {
      playTags.forEach((value, key) => url.searchParams.set(key, value));
      url.searchParams.set('referrer', playTags.toString());
    } else if (url.origin === location.origin && !link.getAttribute('href').startsWith('#')) {
      if (/\/games\/(?:catch-fire\/|neon-eye\/|lapsewood\/|tintsmith\/)?$/.test(url.pathname)) {
        url.searchParams.set('src', src);
      } else if (url.pathname.endsWith('/daily/')) {
        url.searchParams.set('s', src);
      } else if (url.pathname.endsWith('/play/01/') && ['instagram','youtube','tiktok'].includes(src)) {
        url.searchParams.set('src', src);
      } else continue;
    } else continue;
    link.href = url.href;
  }
})();
