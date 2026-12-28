// ====== EDIT HARGA / NOMOR DI SINI ======
const WA = '60138234901';
const GAMES = { ml: 'Mobile Legends', ff: 'Free Fire', rbx: 'Roblox' };
const PRICES = {
  ml: {
    MY: [['42 DM',3.10],['70 DM',5.20],['140 DM',10.10],['284 DM',20.50],['355 DM',23.23],['429 DM',28.00],['716 DM',49.35],['Weekly Diamond Pass',10.10,1],['Twilight Pass',49.56,1]],
    ID: [['28 DM',3.00],['44 DM',4.00],['59 DM',5.10],['85 DM',7.00],['170 DM',13.00],['240 DM',18.00],['296 DM',23.00],['Weekly Diamond Pass',9.50,1],['Twilight Pass',40.00,1]],
  },
  ff: {
    MY: [['100 DM',4.50],['310 DM',12.00],['520 DM',19.50],['1060 DM',37.50],['2180 DM',75.50],['5600 DM',190.00],['Weekly Lite',3.00,1],['Weekly Membership',7.10,1],['Monthly Membership',33.10,1]],
    ID: [['50 DM',3.00],['70 DM',5.00],['140 DM',6.00],['355 DM',11.50],['720 DM',23.00],['1450 DM',42.00],['2180 DM',63.00],['3640 DM',105.00]],
  },
  rbx: {
    ALL: [['100 Robux',3.80],['200 Robux',7.60],['300 Robux',10.60],['400 Robux',15.00],['500 Robux',18.80],['600 Robux',23.50],['700 Robux',26.50],['800 Robux',28.60],['900 Robux',30.00],['1000 Robux',35.00]],
  },
};
// =========================================

const $ = (s) => document.querySelector(s);
const form = $('#pesan');
const f = form.elements;
const rm = (n) => 'RM' + n.toFixed(2);
let proofFile = null, proofUrl = '', uploaded = '', shareText = '';

const gameKey = () => Object.keys(GAMES).find((k) => GAMES[k] === f.game.value) || '';
function renderPrices(g) {
  $(`#prices-${g}`).innerHTML = Object.entries(PRICES[g]).map(([region, items]) => `
  <section class="card list">
    <header>${region === 'ALL' ? '' : `<img class="flag" src="/img/flag-${region.toLowerCase()}.png" alt="">`}
      <h3>${GAMES[g]}${region === 'ALL' ? '' : `<small>(${region})</small>`}</h3></header>
    ${items.map(([name, price, pass], i) => `<button type="button" class="item${pass ? ' pass' : ''}" data-g="${g}" data-r="${region}" data-i="${i}"><svg><use href="#${pass ? 'crown' : 'gem'}"/></svg>${name}<b>${rm(price)}</b></button>`).join('')}
  </section>`).join('');
}

function fillProducts() {
  const list = (PRICES[gameKey()] || {})[f.region.value] || [];
  f.product.innerHTML = '<option value="">Pilih Produk</option>' +
    list.map(([name], i) => `<option value="${i}">${name}</option>`).join('');
  showPrice();
  updatePickerLabels();
}
function selected() { return f.product.value === '' || !gameKey() ? null : PRICES[gameKey()][f.region.value][+f.product.value]; }
function showPrice() {
  const item = selected();
  f.price.value = item ? rm(item[1]) : '';
  $('#total').textContent = item ? rm(item[1]) : '';
  updatePickerLabels();
  document.querySelectorAll('.item').forEach((b) =>
    b.classList.toggle('on', !!item && b.dataset.g === gameKey() && b.dataset.r === f.region.value && b.dataset.i === f.product.value));
}
function onGame() {
  const k = gameKey(), ml = k === 'ml', mm = k === 'rbx';
  f.server.closest('label').hidden = !ml;
  f.server.required = ml;
  f.uid.closest('label').hidden = mm;
  f.uid.required = !mm;
  f.region.closest('label').hidden = mm;
  if (mm) f.region.value = 'ALL'; else if (f.region.value === 'ALL') f.region.value = '';
  fillProducts();
}
f.game.addEventListener('change', onGame);
f.region.addEventListener('change', fillProducts);
f.product.addEventListener('change', showPrice);

$('#harga').addEventListener('click', (e) => {
  const b = e.target.closest('.item');
  if (!b) return;
  f.game.value = GAMES[b.dataset.g];
  onGame();
  f.region.value = b.dataset.r;
  fillProducts();
  f.product.value = b.dataset.i;
  showPrice();
  showPage('pesan-page');
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

document.querySelectorAll('[data-tab]').forEach((btn) => btn.addEventListener('click', () => {
  const g = btn.dataset.tab;
  const panel = $(`#prices-${g}`);
  const open = panel.hidden;
  document.querySelectorAll('.game').forEach((x) => {
    const on = x.dataset.game === g && open;
    x.querySelector('.panel').hidden = !on;
    x.querySelector('.gbtn').classList.toggle('on', on);
    x.querySelector('.gbtn').setAttribute('aria-expanded', on);
  });
  if (open) showPrice();
}));

$('#menuBtn').addEventListener('click', () => {
  const menu = $('#menu');
  menu.hidden = !menu.hidden;
  $('#menuBtn').setAttribute('aria-expanded', !menu.hidden);
});
$('#menu').addEventListener('click', () => { $('#menu').hidden = true; });

// Kompres gambar secara otomatis agar lebih ringan saat dibagikan.
async function loadImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return { image: bitmap, width: bitmap.width, height: bitmap.height, cleanup: () => bitmap.close?.() };
    } catch {}
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = 'async';
    image.src = url;
    if (image.decode) await image.decode();
    else await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('Format gambar tidak didukung browser.'));
    });
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('File gambar tidak valid.');
    return { image, width: image.naturalWidth, height: image.naturalHeight, cleanup: () => URL.revokeObjectURL(url) };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

async function compress(file) {
  const loaded = await loadImage(file);
  try {
    const scale = Math.min(1, 2000 / Math.max(loaded.width, loaded.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(loaded.width * scale));
    canvas.height = Math.max(1, Math.round(loaded.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser tidak mendukung pemrosesan gambar.');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(loaded.image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve, reject) => {
      if (!canvas.toBlob) return reject(new Error('Browser tidak mendukung kompresi gambar.'));
      canvas.toBlob(result => result ? resolve(result) : reject(new Error('Gagal mengompres gambar.')), 'image/jpeg', 0.86);
    });
    return new File([blob], 'bukti-transfer.jpg', { type: 'image/jpeg', lastModified: Date.now() });
  } finally {
    loaded.cleanup();
  }
}

$('#proof').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  proofFile = null;
  uploaded = '';
  URL.revokeObjectURL(proofUrl);
  proofUrl = '';
  $('#fileName').textContent = 'Upload Bukti Transfer';
  $('#error').textContent = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    $('#error').textContent = 'Pilih file gambar seperti JPG, PNG atau WebP.';
    e.target.value = '';
    return;
  }
  $('#buy').disabled = true;
  try {
    try {
      proofFile = await compress(file);
    } catch {
      proofFile = file;
    }
    proofUrl = URL.createObjectURL(proofFile);
    $('#fileName').textContent = file.name;
    $('.drop').classList.remove('bad');
    if (proofFile === file) {
      $('#error').textContent = 'Gambar dipakai dalam format asal kerana browser tidak dapat mengompresnya. Jika WhatsApp menolak file, cuba JPG atau PNG.';
    }
  } catch (error) {
    $('#error').textContent = error?.message || 'File gambar tidak dapat digunakan. Cuba pilih gambar lain.';
    e.target.value = '';
    proofFile = null;
  }
  $('#buy').disabled = false;
});


function modal({ title, text = '', image = false, wa = '' }) {
  $('#mTitle').textContent = title;
  $('#mText').textContent = text;
  $('#mImg').hidden = !image;
  if (image) $('#mImg').src = proofUrl;
  $('#mWa').hidden = !wa;
  if (wa) $('#mWa').href = wa;
  $('#mCopy').hidden = !shareText;
  if (!$('#modal').open) $('#modal').showModal();
}
$('#mClose').addEventListener('click', () => $('#modal').close());
$('#viewProof').addEventListener('click', () =>
  proofFile ? modal({ title: 'Bukti Transfer', image: true }) : $('#proof').click());

$('#mCopy').addEventListener('click', async () => {
  if (!shareText) return;
  try {
    await navigator.clipboard.writeText(shareText);
    $('#mCopy').textContent = 'Format pesanan disalin';
  } catch {
    const area = document.createElement('textarea');
    area.value = shareText;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    $('#mCopy').textContent = 'Format pesanan disalin';
  }
});

function message() {
  const item = selected();
  const clean = (s) => s.replace(/\s+/g, ' ').trim();
  return [
    'PESANAN SKYZO STORE',
    `Game: ${f.game.value}`,
    ...(gameKey() === 'rbx' ? [] : [`User ID: ${clean(f.uid.value)}`]),
    `Username: ${clean(f.usn.value)}`,
    ...(gameKey() === 'ml' ? [`Server ID: ${clean(f.server.value)}`] : []),
    ...(gameKey() === 'rbx' ? [] : [`Region: ${f.region.value}`]),
    `Produk: ${item[0]}`,
    `Total pembayaran: ${rm(item[1])}`,
    '',
    'Saya sudah melakukan pembayaran. Bukti transfer akan saya lampirkan secara terpisah.',
    'Mohon periksa pesanan saya. Terima kasih.'
  ].join('\n');
}

form.addEventListener('input', (e) => e.target.closest('label')?.classList.remove('bad'));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  let first = null;
  ['game', ...(gameKey() === 'rbx' ? [] : ['uid']), 'usn', ...(gameKey() === 'ml' ? ['server'] : []), ...(gameKey() === 'rbx' ? [] : ['region']), 'product'].forEach((n) => {
    const el = f[n];
    const bad = !el.value.trim() || !el.checkValidity();
    el.closest('label').classList.toggle('bad', bad);
    if (bad) first = first || el;
  });
  $('.drop').classList.toggle('bad', !proofFile);
  if (first || !proofFile) {
    $('#error').textContent = first ? 'Lengkapi data dengan benar (ID & Server hanya angka).' : 'Upload bukti transfer dulu.';
    (first || $('#proof')).focus();
    return;
  }
  $('#error').textContent = '';
  shareText = message();
  const wa = `https://wa.me/${WA}`;
  modal({
    title: 'Konfirmasi Pesanan',
    text: '1. Tekan Salin Format Pesanan.\n2. Buka WhatsApp Admin.\n3. Tempel teks pesanan ke kolom pesan.\n4. Lampirkan foto bukti transfer secara manual.\n5. Periksa kembali, lalu kirim.',
    image: false,
    wa
  });
});

$('#year').textContent = new Date().getFullYear();


const pages = document.querySelectorAll('.app-page');
function showPage(id) {
  pages.forEach(page => page.classList.toggle('active', page.id === `page-${id}`));
  document.querySelector('main').scrollTo?.(0, 0);
  window.scrollTo({ top: 0, behavior: 'instant' });
  $('#menu').hidden = true;
  $('#menuBtn').setAttribute('aria-expanded', 'false');
}
document.querySelectorAll('[data-page]').forEach(button => button.addEventListener('click', () => showPage(button.dataset.page)));
document.querySelectorAll('[data-go-page]').forEach(el => el.addEventListener('click', (e) => {
  e.preventDefault();
  showPage(el.dataset.goPage);
}));
document.querySelectorAll('a[href="#harga"], a[href="#pesan"]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    const target = link.getAttribute('href');
    if (target === '#pesan') showPage('pesan-page');
    else {
      showPage('home');
      setTimeout(() => $('#harga')?.scrollIntoView({behavior:'smooth'}), 50);
    }
  });
});


const pickerOverlay = $('#pickerOverlay');
const pickerOptions = $('#pickerOptions');
let activePicker = null;
let activePickerButton = null;
const pickerLabels = { game: 'Pilih Game', region: 'Pilih Region', product: 'Pilih Produk' };

function positionPicker(button) {
  const rect = button.getBoundingClientRect();
  const sheet = pickerOverlay.querySelector('.picker-sheet');
  const viewportGap = 10;
  const preferredHeight = Math.min(280, Math.max(120, pickerOptions.scrollHeight + 12));
  const spaceAbove = rect.top - viewportGap;
  const spaceBelow = window.innerHeight - rect.bottom - viewportGap;
  const openAbove = spaceAbove >= Math.min(preferredHeight, 150) || spaceAbove >= spaceBelow;
  const available = Math.max(120, (openAbove ? spaceAbove : spaceBelow) - 8);
  const height = Math.min(preferredHeight, available);
  const width = Math.min(rect.width, window.innerWidth - 20);
  const left = Math.max(10, Math.min(rect.left, window.innerWidth - width - 10));
  const top = openAbove ? Math.max(viewportGap, rect.top - height - 8) : rect.bottom + 8;

  sheet.style.left = `${left}px`;
  sheet.style.top = `${top}px`;
  sheet.style.width = `${width}px`;
  sheet.style.maxHeight = `${height}px`;
  sheet.classList.toggle('opens-up', openAbove);
}

function openPicker(name, button) {
  const select = f[name];
  activePicker = name;
  activePickerButton = button;
  pickerOptions.innerHTML = [...select.options].filter(option => option.value !== '' && !option.hidden).map(option =>
    `<button type="button" class="picker-option${option.value === select.value ? ' selected' : ''}" data-value="${option.value}"><span>${option.textContent}</span><i>${option.value === select.value ? '✓' : ''}</i></button>`
  ).join('');
  pickerOverlay.hidden = false;
  positionPicker(button);
  requestAnimationFrame(() => pickerOverlay.classList.add('visible'));
}
function placePicker(trigger) {
  const sheet = pickerOverlay.querySelector('.picker-sheet');
  if (!sheet || !trigger) return;
  const r = trigger.closest('label').getBoundingClientRect();
  const vh = window.innerHeight, margin = 10;
  const width = Math.min(r.width, window.innerWidth - margin * 2);
  const left = Math.max(margin, Math.min(r.left, window.innerWidth - width - margin));
  sheet.style.width = width + 'px';
  sheet.style.left = left + 'px';
  sheet.style.right = 'auto';
  sheet.style.maxHeight = '';
  const need = Math.min(sheet.scrollHeight || 240, 300);
  const below = vh - r.bottom - margin, above = r.top - margin;
  const up = below < need && above > below;
  const room = Math.max(120, up ? above : below);
  sheet.style.maxHeight = Math.min(300, room) + 'px';
  sheet.classList.toggle('opens-up', up);
  if (up) { sheet.style.top = 'auto'; sheet.style.bottom = (vh - r.top + 6) + 'px'; }
  else { sheet.style.bottom = 'auto'; sheet.style.top = (r.bottom + 6) + 'px'; }
}
function closePicker() {
  pickerOverlay.classList.remove('visible');
  setTimeout(() => { pickerOverlay.hidden = true; }, 150);
  activePicker = null;
  activePickerButton = null;
}
document.querySelectorAll('.custom-select-trigger').forEach(button => {
  button.addEventListener('click', () => {
    if (activePicker && activePickerButton === button) closePicker();
    else openPicker(button.dataset.picker, button);
  });
});
pickerOptions.addEventListener('click', event => {
  const option = event.target.closest('.picker-option');
  if (!option || !activePicker) return;
  const select = f[activePicker];
  select.value = option.dataset.value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  updatePickerLabels();
  closePicker();
});
pickerOverlay.addEventListener('click', event => {
  if (event.target === pickerOverlay) closePicker();
});
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !pickerOverlay.hidden) closePicker(); });
window.addEventListener('resize', () => {
  if (activePickerButton && !pickerOverlay.hidden) positionPicker(activePickerButton);
});
window.addEventListener('scroll', () => {
  if (activePickerButton && !pickerOverlay.hidden) closePicker();
}, { passive: true });
function updatePickerLabels() {
  document.querySelectorAll('.custom-select-trigger').forEach(button => {
    const select = f[button.dataset.picker];
    const option = select.options[select.selectedIndex];
    button.querySelector('.custom-select-value').textContent = option && option.value ? option.textContent : pickerLabels[button.dataset.picker];
  });
}
updatePickerLabels();
Object.keys(GAMES).forEach(renderPrices);
