// Įrašyk čia savo Cloudflare Worker adresą po jo publikavimo.
const API_URL = 'https://techpc-api.domasgembutas1.workers.dev/compare';
const form = document.querySelector('#compare-form');
const status = document.querySelector('#status');
const result = document.querySelector('#result');
const stores = ['varle.lt', 'skytech.lt', 'pigu.lt', 'topocentras.lt'];

function validStore(value) { try { return stores.some(store => new URL(value).hostname.endsWith(store)); } catch { return false; } }
function escapeHtml(value) { return String(value == null || value === '' ? '—' : value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function hardwareScore(value, key) {
 const text = String(value || '').toLowerCase();
 if (key === 'ram' || key === 'storage' || key === 'price' || key === 'battery') return Number(value);
 if (key === 'cpu') { if (/core ultra\s*9|ryzen\s*9|apple\s*m4/.test(text)) return 100; if (/core ultra\s*7|ryzen\s*7|apple\s*m3/.test(text)) return 85; if (/core ultra\s*5|ryzen\s*5|core i5|apple\s*m2/.test(text)) return 70; if (/ryzen\s*3|core i3/.test(text)) return 50; }
 if (key === 'gpu') { const rtx = text.match(/rtx\s*(\d{3,4})/); if (rtx) return Number(rtx[1]); if (/arc.*140v/.test(text)) return 140; if (/arc/.test(text)) return 100; if (/radeon.*610m/.test(text)) return 25; if (/radeon/.test(text)) return 60; }
 if (key === 'screen') return (/oled/.test(text) ? 30 : 0) + (/4k|uhd/.test(text) ? 20 : /wuxga|qhd/.test(text) ? 15 : /fhd|full hd/.test(text) ? 10 : 0);
 return NaN;
}
function comparison(a, b, key) {
 const aValue = ['screen','cpu','gpu'].includes(key) ? a.display[key] : a[key]; const bValue = ['screen','cpu','gpu'].includes(key) ? b.display[key] : b[key]; const aScore = hardwareScore(aValue, key), bScore = hardwareScore(bValue, key);
 if (!Number.isFinite(aScore) || !Number.isFinite(bScore)) return { classes:['',''], message:'Šiam laukui trūksta patikimo palyginamo skaičiaus. Rezultatą verta patikrinti prekės puslapyje.' };
 const lowerIsBetter = key === 'price', aWins = lowerIsBetter ? aScore < bScore : aScore > bScore, bWins = lowerIsBetter ? bScore < aScore : bScore > aScore, values = `${escapeHtml(a.display[key])} ir ${escapeHtml(b.display[key])}`;
 if (!aWins && !bWins) return { classes:['',''], message:`Abu variantai čia vienodi arba labai panašūs (${values}).` };
 const winnerName = aWins ? 'Pirmas kompiuteris' : 'Antras kompiuteris'; const reason = { ram:'Daugiau RAM leidžia patogiau vienu metu naudoti daugiau programų bei naršyklės kortelių.', storage:'Didesnis SSD suteikia daugiau vietos programoms, žaidimams ir failams.', price:'Mažesnė kaina reiškia mažesnes išlaidas už šį kompiuterį.', cpu:'Aukštesnės klasės procesorius paprastai greičiau atlieka sudėtingas užduotis, bet tikslų skirtumą lemia ir konkreti karta bei aušinimas.', gpu:'Stipresnė vaizdo plokštė labiau padeda žaidimuose, 3D darbuose ir vaizdo apdorojime.', screen:'OLED ar didesnės raiškos ekranas dažniausiai suteikia ryškesnį vaizdą ir daugiau darbo vietos.', battery:'Didesnė baterijos talpa dažniausiai reiškia ilgesnį darbą be įkroviklio, nors realus laikas priklauso ir nuo naudojimo.' }[key];
 return { classes:[aWins ? 'win':'', bWins ? 'win':''], message:`${winnerName} šioje vietoje palankesnis: ${values}. ${reason}` };
}
function detailsText(message) { return `<details class="explanation"><summary>See more</summary><p>${message}</p></details>`; }
function render(a, b) {
 const rows = [ ['Procesorius','cpu'], ['Vaizdo plokštė','gpu'], ['RAM','ram'], ['SSD','storage'], ['Ekranas','screen'], ['Baterija','battery'], ['Kaina','price'] ];
 result.innerHTML = `<div class="table"><table><thead><tr><th>Specifikacija</th><th>${escapeHtml(a.name)}<div class="source">${escapeHtml(a.store)}</div></th><th>${escapeHtml(b.name)}<div class="source">${escapeHtml(b.store)}</div></th></tr></thead><tbody>${rows.map(([label,key]) => { const info = comparison(a,b,key); return `<tr><td>${label}</td><td class="${info.classes[0]}">${escapeHtml(a.display[key])}${detailsText(info.message)}</td><td class="${info.classes[1]}">${escapeHtml(b.display[key])}${detailsText(info.message)}</td></tr>`; }).join('')}</tbody></table></div>`;
}
form.addEventListener('submit', async event => {
 event.preventDefault(); const urlA = document.querySelector('#url-a').value.trim(); const urlB = document.querySelector('#url-b').value.trim();
 if (!validStore(urlA) || !validStore(urlB)) { status.className='status error'; status.textContent='Naudok Varle, Skytech, Pigu arba Topo Centro prekės nuorodą.'; return; }
 status.className='status loading'; status.textContent='Skaitome abiejų kompiuterių specifikacijas…'; result.innerHTML='';
 try { const response = await fetch(`${API_URL}?a=${encodeURIComponent(urlA)}&b=${encodeURIComponent(urlB)}`); const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Nepavyko perskaityti prekės puslapio.'); render(data.a,data.b); status.className='status'; status.textContent='Palyginimas paruoštas. Žaliai pažymėti aiškiai palankesni skaitiniai rodikliai.'; }
 catch (error) { status.className='status error'; status.textContent=error.message; }
});
