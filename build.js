import { existsSync, readFileSync } from 'node:fs';
const html = 'public/index.html';
if (!existsSync(html)) throw new Error('Build output missing public/index.html');
const source = readFileSync(html, 'utf8');
if (source.includes('__SITE_URL__')) throw new Error('Unresolved Open Graph URL placeholder');
if (!source.includes('https://skys.topup.zdv.web.id/img/og.jpg')) throw new Error('Custom-domain Open Graph image URL missing');
console.log('Skyzo Store metadata verified for https://skys.topup.zdv.web.id/');
