(() => {
  // Email me opens the mail app if there is one, and also copies the address,
  // because on devices without a mail app the link does nothing visible.
  const toast = document.getElementById('toast');
  document.getElementById('email').addEventListener('click', () => {
    const addr = 'dergalv@gmail.com';
    const show = text => {
      toast.textContent = text;
      toast.classList.add('on');
      clearTimeout(toast.hide);
      toast.hide = setTimeout(() => toast.classList.remove('on'), 3000);
    };
    try { navigator.clipboard.writeText(addr).then(() => show('Email copied: ' + addr), () => show('My email: ' + addr)); }
    catch { show('My email: ' + addr); }
  });

  // On phones each story opens on request, so all five headlines fit in a short scroll.
  document.querySelectorAll('.stories article').forEach((card, n) => {
    const story = card.querySelector('.story');
    story.id = 'story' + n;
    const b = document.createElement('button');
    Object.assign(b, { type: 'button', className: 'readmore', textContent: 'Read more' });
    b.setAttribute('aria-controls', story.id);
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', () => {
      const open = card.classList.toggle('open');
      b.setAttribute('aria-expanded', open);
      b.textContent = open ? 'Show less' : 'Read more';
    });
    story.after(b);
  });

  // The top bar can wrap on narrow phones, so each screen starts below its real height.
  const bar = document.querySelector('.bar');
  const fit = () => document.documentElement.style.setProperty('--bar', bar.offsetHeight + 'px');
  addEventListener('resize', fit);

  // One screen at a time. Each has its own address, so the browser's back button works.
  const steps = [...document.querySelectorAll('.step')];
  const progress = document.getElementById('progress');
  function go(focus) {
    const i = Math.max(0, steps.findIndex(s => '#' + s.id === location.hash));
    steps.forEach((s, n) => s.classList.toggle('now', n === i));
    progress.hidden = i === 0;
    document.getElementById('count').textContent = `${i + 1} of ${steps.length}`;
    document.getElementById('back').onclick = () => { location.hash = steps[i - 1].id; };
    fit();
    scrollTo(0, 0);
    if (focus) steps[i].querySelector('h1,h2').focus({ preventScroll: true });
  }
  document.documentElement.classList.add('js');
  addEventListener('hashchange', () => go(true));
  go(false);

  const hello = document.querySelector('figure.hello');
  if (hello.dataset.video) {
    const v = document.createElement('video');
    Object.assign(v, { src: hello.dataset.video, controls: true, playsInline: true, preload: 'metadata', poster: 'veronika.jpg' });
    v.setAttribute('aria-label', 'Video message from Veronika');
    hello.classList.add('has-video');
    hello.replaceChildren(v);
  }
})();
