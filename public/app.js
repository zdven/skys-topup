// ====== EDIT HARGA / NOMOR DI SINI ======
const WA = '60138234901';
const PRICES = {
  MY: [['42 DM',3.10],['70 DM',5.20],['140 DM',10.10],['284 DM',20.50],['355 DM',23.23],['429 DM',25.00],['716 DM',49.35],['Weekly Diamond Pass',10.10],['Twilight Pass',49.46]],
  ID: [['28 DM',3.00],['44 DM',4.00],['59 DM',5.10],['85 DM',7.00],['170 DM',13.00],['240 DM',18.00],['296 DM',23.00],['Weekly Diamond Pass',9.50],['Twilight Pass',40.00]],
};
// =========================================

const $ = (s) => document.querySelector(s);
const form = $('#pesan');
const f = form.elements;
const rm = (n) => 'RM' + n.toFixed(2);
let proofFile = null, proofUrl = '', uploaded = '', shareText = '';
let activePicker = null;
const pickerLayer = document.createElement('div');
pickerLayer.className = 'picker-layer';
pickerLayer.innerHTML = '<button class="picker-backdrop" type="button" aria-label="Tutup pilihan"></button><section class="picker-sheet" role="dialog" aria-modal="true" aria-labelledby="pickerTitle"><div class="picker-head"><h3 id="pickerTitle">Pilih</h3><button type="button" class="picker-x" aria-label="Tutup">×</button></div><div class="picker-options"></div></section>';
document.body.appendChild(pickerLayer);
const pickerOptions = pickerLayer.querySelector('.picker-options');
function pickerLabel(name) {
  const value = f[name].value;
  if (!value) return ({game:'Pilih Game',region:'Pilih Region',product:'Pilih Produk'})[name];
  if (name === 'product') return PRICES[f.region.value]?.[+value]?.[0] || 'Pilih Produk';
  if (name === 'region') return value === 'MY' ? 'Malaysia (MY)' : 'Indonesia (ID)';
  return value;
}
function syncPickerLabels() {
  document.querySelectorAll('.select-trigger').forEach((button) => {
    button.querySelector('span').textContent = pickerLabel(button.dataset.select);
  });
}
function closePicker() {
  pickerLayer.classList.remove('open');
  document.querySelectorAll('.select-trigger').forEach((button) => button.setAttribute('aria-expanded','false'));
  activePicker = null;
}
function openPicker(name) {
  activePicker = name;
  const select = f[name];
  $('#pickerTitle').textContent = ({game:'Pilih Game',region:'Pilih Region',product:'Pilih Produk'})[name];
  let choices = Array.from(select.options).filter(option => option.value !== '');
  pickerOptions.innerHTML = choices.map(option => `<button type="button" class="picker-option${option.value === select.value ? ' selected' : ''}" data-value="${option.value}"><span>${option.textContent}</span><i></i></button>`).join('');
  if (!choices.length) pickerOptions.innerHTML = '<p class="picker-empty">Pilih region terlebih dahulu.</p>';
  pickerLayer.classList.add('open');
  document.querySelector(`.select-trigger[data-select="${name}"]`).setAttribute('aria-expanded','true');
}
document.querySelectorAll('.select-trigger').forEach(button => button.addEventListener('click', () => openPicker(button.dataset.select)));
pickerLayer.querySelector('.picker-backdrop').addEventListener('click', closePicker);
pickerLayer.querySelector('.picker-x').addEventListener('click', closePicker);
pickerOptions.addEventListener('click', event => {
  const option = event.target.closest('.picker-option');
  if (!option || !activePicker) return;
  const name = activePicker;
  f[name].value = option.dataset.value;
  f[name].dispatchEvent(new Event('change', {bubbles:true}));
  syncPickerLabels();
  closePicker();
});
document.addEventListener('keydown', event => { if (event.key === 'Escape' && activePicker) closePicker(); });


$('#prices').innerHTML = Object.entries(PRICES).map(([region, items]) => `
  <section class="card list">
    <header><img class="flag" src="/img/flag-${region.toLowerCase()}.png" alt="">
      <h3>Mobile Legends<small>(${region})</small></h3><img class="ml" src="/img/ml.png" alt=""></header>
    ${items.map(([name, price], i) => {
      const pass = name.includes('Pass');
      return `<button type="button" class="item${pass ? ' pass' : ''}" data-r="${region}" data-i="${i}"><svg><use href="#${pass ? 'crown' : 'gem'}"/></svg>${name}<b>${rm(price)}</b></button>`;
    }).join('')}
  </section>`).join('');

$('#prices').querySelectorAll('.list').forEach((card, index) => { card.style.animationDelay = `${index * 90}ms`; });

function fillProducts() {
  const list = PRICES[f.region.value] || [];
  f.product.innerHTML = '<option value="">Pilih Produk</option>' +
    list.map(([name], i) => `<option value="${i}">${name}</option>`).join('');
  showPrice();
}
function selected() { return f.product.value === '' ? null : PRICES[f.region.value][+f.product.value]; }
function showPrice() {
  const item = selected();
  f.price.value = item ? rm(item[1]) : '';
  $('#total').textContent = item ? rm(item[1]) : '';
  document.querySelectorAll('.item').forEach((b) =>
    b.classList.toggle('on', !!item && b.dataset.r === f.region.value && b.dataset.i === f.product.value));
}
f.region.addEventListener('change', () => { fillProducts(); syncPickerLabels(); });
f.product.addEventListener('change', () => { showPrice(); syncPickerLabels(); });
syncPickerLabels();

$('#prices').addEventListener('click', (e) => {
  const b = e.target.closest('.item');
  if (!b) return;
  f.game.value = 'Mobile Legends';
  syncPickerLabels();
  f.region.value = b.dataset.r;
  fillProducts();
  f.product.value = b.dataset.i;
  showPrice();
  syncPickerLabels();
  form.scrollIntoView();
});

document.querySelectorAll('[data-tab]').forEach((btn) => btn.addEventListener('click', () => {
  document.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x === btn));
  const ml = btn.dataset.tab === 'ml';
  $('#prices').hidden = !ml;
  $('#soon').hidden = ml;
  $('#soonText').textContent = `${btn.textContent.trim()}: tanya admin untuk senarai harga.`;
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
    $('#fileName').textContent = '✓ ' + file.name;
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

function canShareProof() {
  return !!(proofFile && window.isSecureContext && navigator.share && navigator.canShare && navigator.canShare({ files: [proofFile] }));
}

function modal({ title, text = '', image = false, wa = '', share = false }) {
  $('#mTitle').textContent = title;
  $('#mText').textContent = text;
  $('#mImg').hidden = !image;
  if (image) $('#mImg').src = proofUrl;
  $('#mWa').hidden = !wa;
  if (wa) $('#mWa').href = wa;
  $('#mShare').hidden = !(share && canShareProof());
  if (!$('#modal').open) $('#modal').showModal();
}
$('#mClose').addEventListener('click', () => $('#modal').close());
$('#viewProof').addEventListener('click', () =>
  proofFile ? modal({ title: 'Bukti Transfer', image: true }) : $('#proof').click());

// Share sheet Android mengirim foto beserta caption; wa.me sendiri hanya mendukung teks.
$('#mShare').addEventListener('click', async () => {
  if (!canShareProof()) return;
  try {
    await navigator.share({ files: [proofFile], title: 'Pesanan Skyzo Store', text: shareText });
    $('#modal').close();
  } catch (error) {
    if (error?.name !== 'AbortError') $('#mText').textContent = 'Gagal membuka menu berbagi. Coba gunakan Chrome melalui localhost atau website HTTPS.';
  }
});

function message() {
  const item = selected();
  const clean = (s) => s.replace(/\s+/g, ' ').trim();
  return [
    '*PESANAN TOPUP - SKYZO STORE*',
    '━━━━━━━━━━━━━━━━━━',
    `Nama Game : ${f.game.value}`,
    `User ID : ${clean(f.uid.value)}`,
    `Username : ${clean(f.usn.value)}`,
    `Server : ${clean(f.server.value)}`,
    `Region : ${f.region.value}`,
    `Produk : ${item[0]}`,
    `Harga : ${rm(item[1])}`,
    '━━━━━━━━━━━━━━━━━━',
    '*Bukti Transfer terlampir pada foto ini.*',
    '_Mohon semak pesanan saya. Terima kasih!_'
  ].join('\n');
}

form.addEventListener('input', (e) => e.target.closest('label')?.classList.remove('bad'));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  let first = null;
  ['game', 'uid', 'usn', 'server', 'region', 'product'].forEach((n) => {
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
  const wa = `https://wa.me/${WA}?text=${encodeURIComponent(shareText)}`;
  if (canShareProof()) {
    modal({
      title: 'Pesanan siap dikirim',
      text: 'Tekan “Kirim Foto + Caption”, pilih WhatsApp, lalu pilih chat admin. Foto bukti dan format pesanan akan ikut bersama.',
      image: true,
      wa,
      share: true
    });
  } else {
    modal({
      title: 'Pesanan siap dikirim',
      text: 'Browser atau perangkat ini belum mendukung berbagi foto langsung. Tekan Buka WhatsApp Admin untuk mengirim format pesanan, lalu lampirkan foto bukti secara manual di chat.',
      image: true,
      wa,
      share: false
    });
  }
});

$('#year').textContent = new Date().getFullYear();
