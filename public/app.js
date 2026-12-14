const WA='60138234901';
const PRICES={
  MY:[['42 DM',3.10],['70 DM',5.20],['140 DM',10.10],['284 DM',20.50],['355 DM',23.23],['429 DM',25.00],['716 DM',49.35],['Weekly Diamond Pass',10.10],['Twilight Pass',49.46]],
  ID:[['28 DM',3.00],['44 DM',4.00],['59 DM',5.10],['85 DM',7.00],['170 DM',13.00],['240 DM',18.00],['296 DM',23.00],['Weekly Diamond Pass',9.50],['Twilight Pass',40.00]]
};
const $=s=>document.querySelector(s);
const rm=n=>'RM'+Number(n).toFixed(2);
const state={game:'Mobile Legends',region:'MY',uid:'',usn:'',server:'',product:'',proof:null,proofUrl:'',step:0,shareText:'',currentPage:'home'};
const steps=['Pilih game','Pilih region','Data akun','Pilih produk','Pembayaran','Konfirmasi'];
const prices=$('#prices');
prices.innerHTML=Object.entries(PRICES).map(([region,items])=>`<section class="card list"><header><img class="flag" src="/img/flag-${region.toLowerCase()}.png" alt=""><h3>Mobile Legends<small>(${region})</small></h3><img class="ml" src="/img/ml.png" alt=""></header>${items.map(([name,price],i)=>`<button type="button" class="item" data-region="${region}" data-index="${i}"><span>${name}</span><b>${rm(price)}</b></button>`).join('')}</section>`).join('');

function navigate(page){
  if(!['home','order','transactions'].includes(page))page='home';
  state.currentPage=page;
  document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active',el.dataset.page===page));
  document.querySelectorAll('[data-nav]').forEach(el=>el.classList.toggle('active',el.dataset.nav===page));
  if(page==='order')renderStep();
  if(page==='transactions')renderTransactions();
  history.replaceState(null,'','#'+page);
  window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.nav)));
document.querySelectorAll('[data-go-order]').forEach(b=>b.addEventListener('click',()=>{state.step=0;navigate('order')}));
document.querySelector('.brandLink').addEventListener('click',e=>{e.preventDefault();navigate('home')});
window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)||'home'));
prices.addEventListener('click',e=>{const b=e.target.closest('[data-index]');if(!b)return;state.region=b.dataset.region;state.product=b.dataset.index;state.step=0;navigate('order')});

function optionCard(value,label,sub='',selected=false){return `<button type="button" class="choice${selected?' selected':''}" data-choice="${value}"><span class="choiceIcon">${selected?'✓':'›'}</span><span><b>${label}</b>${sub?`<small>${sub}</small>`:''}</span><i></i></button>`}
function renderStep(){
  const i=state.step;
  $('#stepCount').textContent=`LANGKAH ${i+1} DARI ${steps.length}`;
  $('#stepTitle').textContent=steps[i];
  $('#stepBadge').textContent=String(i+1).padStart(2,'0');
  $('#progressBar').style.width=`${((i+1)/steps.length)*100}%`;
  $('#stepBack').hidden=i===0;
  $('#stepNext').textContent=i===5?'Siapkan Pesanan →':'Lanjutkan →';
  $('#error').textContent='';
  const content=$('#stepContent');
  if(i===0){content.innerHTML=`<p class="stepHint">Pilih game yang ingin kamu top up.</p>${optionCard('Mobile Legends','Mobile Legends','Diamond & Pass',true)}`}
  if(i===1){content.innerHTML=`<p class="stepHint">Pilih region akun kamu. Harga akan menyesuaikan region.</p>${optionCard('MY','Malaysia (MY)','Harga dalam RM',state.region==='MY')}${optionCard('ID','Indonesia (ID)','Harga dalam RM',state.region==='ID')}`}
  if(i===2){content.innerHTML=`<p class="stepHint">Masukkan detail akun Mobile Legends dengan benar.</p><div class="inputStack"><label>User ID<input id="uidInput" inputmode="numeric" placeholder="Contoh: 12345678" value="${escapeAttr(state.uid)}"></label><label>Server ID<input id="serverInput" inputmode="numeric" placeholder="Contoh: 1234" value="${escapeAttr(state.server)}"></label><label>Username<input id="usnInput" maxlength="40" placeholder="Nama dalam game" value="${escapeAttr(state.usn)}"></label></div>`}
  if(i===3){const list=PRICES[state.region];content.innerHTML=`<p class="stepHint">Pilih nominal diamond atau pass yang kamu inginkan.</p><div class="productChoices">${list.map(([name,price],index)=>optionCard(String(index),name,rm(price),state.product===String(index))).join('')}</div>`}
  if(i===4){const item=selectedProduct();const payment=state.region==='MY'?`<div class="pay"><b>Scan &amp; Bayar</b><img src="/img/qr.png" alt="QR pembayaran Skyzo Store Malaysia"><span>SkyzoStoreMy</span><a href="/img/qr.png" download="QR-SkyzoStore.png">Simpan QR</a></div>`:`<div class="paymentPending"><b>QR pembayaran Indonesia belum tersedia.</b><p>Hubungi admin untuk meminta metode pembayaran Indonesia sebelum transfer.</p><a href="https://wa.me/${WA}" target="_blank" rel="noopener">Chat Admin WhatsApp →</a></div>`;content.innerHTML=`<p class="stepHint">Periksa jumlah pembayaran dan gunakan metode pembayaran yang sesuai region.</p><div class="summaryCard"><span>Produk</span><b>${item?.[0]||'-'}</b><span>Region</span><b>${state.region==='MY'?'Malaysia (MY)':'Indonesia (ID)'}</b><span>Total pembayaran</span><strong>${item?rm(item[1]):'-'}</strong></div>${payment}<p class="paymentInfo">Pastikan nominal transfer sesuai. Jika perlu bantuan, hubungi admin sebelum membayar.</p>`}
  if(i===5){content.innerHTML=`<p class="stepHint">Upload bukti transfer dan periksa ringkasan pesanan sebelum mengirim ke admin.</p><div class="summaryCard"><span>Game</span><b>${state.game}</b><span>User ID / Server</span><b>${escapeHtml(state.uid)} (${escapeHtml(state.server)})</b><span>Username</span><b>${escapeHtml(state.usn)}</b><span>Region</span><b>${state.region}</b><span>Produk</span><b>${selectedProduct()?.[0]||'-'}</b><span>Total</span><strong>${rm(selectedProduct()?.[1]||0)}</strong></div><label class="drop wizardDrop"><svg><use href="#up"/></svg><span><b id="fileName">${state.proof?'✓ '+escapeHtml(state.proof.name):'Upload Bukti Transfer'}</b><small>JPG, PNG, WebP · gambar dikompres otomatis</small></span><input type="file" id="proof" accept="image/*"></label><button type="button" id="viewProof" class="ghost fullGhost">Lihat bukti transfer</button>`;
    $('#proof').addEventListener('change',handleProof);
    $('#viewProof').addEventListener('click',()=>state.proof?modal({title:'Bukti Transfer',image:true}):$('#proof').click());
  }
  content.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>{
    if(i===0)state.game=b.dataset.choice;
    if(i===1){if(state.region!==b.dataset.choice)state.product='';state.region=b.dataset.choice;}
    if(i===3)state.product=b.dataset.choice;
    renderStep();
  }));
}
function selectedProduct(){return state.product===''?null:PRICES[state.region][Number(state.product)]}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function escapeAttr(s){return escapeHtml(s)}
function validateStep(){
  if(state.step===0&&!state.game)return'Pilih game terlebih dahulu.';
  if(state.step===1&&!state.region)return'Pilih region terlebih dahulu.';
  if(state.step===2){state.uid=$('#uidInput').value.trim();state.server=$('#serverInput').value.trim();state.usn=$('#usnInput').value.trim();if(!/^\d{4,15}$/.test(state.uid))return'User ID harus berupa 4–15 angka.';if(!/^\d{3,6}$/.test(state.server))return'Server ID harus berupa 3–6 angka.';if(!state.usn)return'Isi username akun kamu.'}
  if(state.step===3&&!selectedProduct())return'Pilih produk terlebih dahulu.';
  if(state.step===5&&!state.proof)return'Upload bukti transfer terlebih dahulu.';
  return'';
}
$('#stepNext').addEventListener('click',()=>{
  const error=validateStep();if(error){$('#error').textContent=error;return}
  if(state.step<5){state.step++;renderStep();window.scrollTo({top:0,behavior:'smooth'});return}
  prepareOrder();
});
$('#stepBack').addEventListener('click',()=>{if(state.step>0){state.step--;renderStep()}});

async function loadImage(file){if(typeof createImageBitmap==='function'){try{const bitmap=await createImageBitmap(file);return{image:bitmap,width:bitmap.width,height:bitmap.height,cleanup:()=>bitmap.close?.()}}catch{}}const url=URL.createObjectURL(file);const image=new Image();image.src=url;if(image.decode)await image.decode();else await new Promise((res,rej)=>{image.onload=res;image.onerror=rej});return{image,width:image.naturalWidth,height:image.naturalHeight,cleanup:()=>URL.revokeObjectURL(url)}}
async function compress(file){const loaded=await loadImage(file);try{const scale=Math.min(1,1800/Math.max(loaded.width,loaded.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(loaded.width*scale));canvas.height=Math.max(1,Math.round(loaded.height*scale));const ctx=canvas.getContext('2d');if(!ctx)throw Error('Browser tidak mendukung kompresi gambar.');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(loaded.image,0,0,canvas.width,canvas.height);const blob=await new Promise((res,rej)=>canvas.toBlob(v=>v?res(v):rej(Error('Gagal mengompres gambar.')),'image/jpeg',.85));return new File([blob],'bukti-transfer.jpg',{type:'image/jpeg'})}finally{loaded.cleanup()}}
async function handleProof(e){const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){$('#error').textContent='Pilih file gambar JPG, PNG atau WebP.';return}try{state.proof=await compress(file)}catch{state.proof=file}renderStep()}
function canShareProof(){return!!(state.proof&&window.isSecureContext&&navigator.share&&navigator.canShare&&navigator.canShare({files:[state.proof]}))}
function orderMessage(){const item=selectedProduct();return['*PESANAN TOPUP - SKYZO STORE*','━━━━━━━━━━━━━━━━━━',`Nama Game : ${state.game}`,`User ID : ${state.uid}`,`Username : ${state.usn}`,`Server : ${state.server}`,`Region : ${state.region}`,`Produk : ${item[0]}`,`Harga : ${rm(item[1])}`,'━━━━━━━━━━━━━━━━━━','*Bukti Transfer terlampir pada foto ini.*','_Mohon semak pesanan saya. Terima kasih!_'].join('\n')}
function prepareOrder(){state.shareText=orderMessage();const record={id:Date.now(),date:new Date().toISOString(),game:state.game,uid:state.uid,server:state.server,username:state.usn,region:state.region,product:selectedProduct()[0],price:selectedProduct()[1],status:'Pesanan disiapkan'};const history=JSON.parse(localStorage.getItem('skyzo-transactions')||'[]');history.unshift(record);localStorage.setItem('skyzo-transactions',JSON.stringify(history.slice(0,30)));renderTransactions();const wa=`https://wa.me/${WA}?text=${encodeURIComponent(state.shareText)}`;modal({title:'Pesanan siap dikirim',text:canShareProof()?'Tekan tombol Kirim Foto + Caption, lalu pilih WhatsApp dan chat admin.':'Buka WhatsApp Admin untuk mengirim detail pesanan, lalu lampirkan foto bukti secara manual.',image:true,wa,share:canShareProof()})}
function modal({title,text='',image=false,wa='',share=false}){$('#mTitle').textContent=title;$('#mText').textContent=text;$('#mImg').hidden=!image;if(image&&state.proof)$('#mImg').src=URL.createObjectURL(state.proof);$('#mWa').hidden=!wa;if(wa)$('#mWa').href=wa;$('#mShare').hidden=!share;if(!$('#modal').open)$('#modal').showModal()}
$('#mClose').addEventListener('click',()=>$('#modal').close());
$('#mShare').addEventListener('click',async()=>{if(!canShareProof())return;try{await navigator.share({files:[state.proof],title:'Pesanan Skyzo Store',text:state.shareText});$('#modal').close()}catch(error){if(error.name!=='AbortError')$('#mText').textContent='Gagal membuka menu berbagi. Coba gunakan browser Chrome melalui HTTPS.'}});
function renderTransactions(){const list=JSON.parse(localStorage.getItem('skyzo-transactions')||'[]');$('#transactionList').innerHTML=list.length?list.map(item=>`<article class="transaction card"><div><span>${new Date(item.date).toLocaleString()}</span><b>${escapeHtml(item.product)}</b><small>${escapeHtml(item.game)} · ${escapeHtml(item.region)} · ID ${escapeHtml(item.uid)}</small></div><strong>${rm(item.price)}</strong></article>`).join(''):'<div class="emptyState card"><span>▤</span><b>Belum ada transaksi</b><p>Pesanan yang kamu siapkan akan muncul di sini.</p><button class="buy" type="button" data-go-order>Mulai pesan</button></div>';$('#transactionList [data-go-order]')?.addEventListener('click',()=>navigate('order'))}
$('#year').textContent=new Date().getFullYear();
const initial=location.hash.slice(1);navigate(['home','order','transactions'].includes(initial)?initial:'home');
