// Counts visits and clicks with Amplitude, using no cookies.
// ip: '$remote' lets Amplitude look up the visitor's city and country from the request's IP address.
// The only thing stored is Veronika's own opt-out: ?me=1 once marks this browser as hers, ?me=0 clears it.
// Leave KEY empty to switch tracking off. KEY is Amplitude's public browser key, never the Secret Key.
(() => {
  'use strict';
  const KEY = 'b41d8204dbbde3b4113e99908deac28e'; // same public browser key as the portfolio, Checkfirst and Oritain
  const HOST = 'veronikadergal.github.io';
  const PATH = '/amicable/';
  const url = 'https://api2.amplitude.com/2/httpapi';

  const params = new URLSearchParams(location.search);
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const optedOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const me = params.get('me');
  let mine = me === '1';
  try {
    if (me === '1') localStorage.setItem('veronika', '1');
    else if (me === '0') localStorage.removeItem('veronika');
    else mine = localStorage.getItem('veronika') === '1';
  } catch (e) { /* storage blocked: only the ?me=1 visit itself is skipped */ }
  const sending = !!KEY && location.hostname === HOST && location.pathname.startsWith(PATH) && !optedOut && !mine;
  const id = () => (crypto.randomUUID ? crypto.randomUUID() : `v-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const visit = id(); // lives only until this page is closed or reloaded
  const started = Date.now();
  // How they arrived: ?via=letter (cover-letter link) or ?via=qr (cover-letter QR code), else another site or direct.
  let ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  const via = params.get('via') || (ref && ref !== location.hostname ? ref : 'direct');

  const track = window.track = (name, props = {}) => {
    const all = { site: 'amicable', via, ...props };
    if (local) console.info('[track]', name, JSON.stringify(all));
    if (!sending) return;
    const body = JSON.stringify({ api_key: KEY, events: [{
      event_type: name, device_id: visit, session_id: started, time: Date.now(), insert_id: id(), platform: 'Web', ip: '$remote', event_properties: all,
    }] });
    try { fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => {}); } catch (e) { /* the page carries on */ }
  };

  // Screens: hello (1), bring (2), need (3), agreement (4). Time spent is sent when they move on or leave.
  const names = ['hello', 'bring', 'need', 'agreement'];
  const current = () => { const s = location.hash.slice(1); return names.includes(s) ? s : 'hello'; };
  let screen = null, since = Date.now();
  const leave = () => { if (screen) track('screen_time', { screen, seconds: Math.round((Date.now() - since) / 1000) }); };
  const arrive = () => {
    leave();
    screen = current(); since = Date.now();
    track('page_viewed', { screen, number: names.indexOf(screen) + 1, width: innerWidth });
  };
  addEventListener('hashchange', arrive);
  addEventListener('pagehide', leave);
  arrive();

  // Clicks: Read more on a story, Email me, CV, portfolio, Back and the next-screen buttons.
  addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('a, button');
    if (!el) return;
    const label = el.textContent.trim();
    if (el.matches('.readmore')) {
      if (label === 'Read more') track('story_opened', { story: el.closest('article').querySelector('h3').textContent.trim() });
    } else if (el.id === 'email') track('email_clicked', { screen: current() });
    else if (el.matches('a.textlink')) track('link_clicked', { link: label, screen: current() });
    else track('button_clicked', { button: label, screen: current() });
  }, true); // capture: log the screen before Back changes it
})();
