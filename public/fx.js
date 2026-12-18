(() => {
  document.documentElement.classList.add('js');
  const els = [...document.querySelectorAll('.reveal')];
  els.forEach((el) => {
    const sib = [...el.parentElement.children].filter((x) => x.classList.contains('reveal'));
    el.style.setProperty('--d', sib.indexOf(el) * 110 + 'ms');
  });
  const start = () => {
    const io = new IntersectionObserver((list) => list.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach((el) => io.observe(el));
  };
  if ('IntersectionObserver' in window) setTimeout(start, 2500);
  else els.forEach((el) => el.classList.add('in'));
  setTimeout(() => document.getElementById('splash')?.remove(), 3200);

  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.gbtn,.item,.buy,.chat');
    if (!b) return;
    const r = b.getBoundingClientRect();
    const s = document.createElement('span');
    s.className = 'ripple';
    const size = Math.max(r.width, r.height) * 1.6;
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    b.appendChild(s);
    setTimeout(() => s.remove(), 650);
  });
})();
