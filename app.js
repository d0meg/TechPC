// Įrašyk čia savo Cloudflare Worker adresą po jo publikavimo.
const API_URL = 'https://techpc-api.domasgembutas1.workers.dev/compare';
const form = document.querySelector('#compare-form');
const status = document.querySelector('#status');
const result = document.querySelector('#result');
const stores = ['varle.lt', 'skytech.lt', 'pigu.lt', 'topocentras.lt'];

function validStore(value) { try { return stores.some(store => new URL(value).hostname.endsWith(store)); } catch { return false; } }
function escapeHtml(value) { return String(value == null || value === '' ? '—' : value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function winner(a, b, key, lowerIsBetter = false) { if (!Number.isFinite(a[key]) || !Number.isFinite(b[key])) return ['', '']; const aBetter = lowerIsBetter ? a[key] < b[key] : a[key] > b[key]; const bBetter = lowerIsBetter ? b[key] < a[key] : a[key] < b[key]; return [aBetter ? 'win' : '', bBetter ? 'win' : '']; }
function render(a, b) {
 const rows = [ ['Procesorius','cpu'], ['Vaizdo plokštė','gpu'], ['RAM','ram'], ['SSD','storage'], ['Ekranas','screen'], ['Baterija','battery'], ['Kaina','price'] ];
 result.innerHTML = `<div class="table"><table><thead><tr><th>Specifikacija</th><th>${escapeHtml(a.name)}<div class="source">${escapeHtml(a.store)}</div></th><th>${escapeHtml(b.name)}<div class="source">${escapeHtml(b.store)}</div></th></tr></thead><tbody>${rows.map(([label,key]) => { const [ca,cb] = winner(a,b,key,key==='price'); return `<tr><td>${label}</td><td class="${ca}">${escapeHtml(a.display[key])}</td><td class="${cb}">${escapeHtml(b.display[key])}</td></tr>`; }).join('')}</tbody></table></div>`;
}
form.addEventListener('submit', async event => {
 event.preventDefault(); const urlA = document.querySelector('#url-a').value.trim(); const urlB = document.querySelector('#url-b').value.trim();
 if (!validStore(urlA) || !validStore(urlB)) { status.className='status error'; status.textContent='Naudok Varle, Skytech, Pigu arba Topo Centro prekės nuorodą.'; return; }
 status.className='status loading'; status.textContent='Skaitome abiejų kompiuterių specifikacijas…'; result.innerHTML='';
 try { const response = await fetch(`${API_URL}?a=${encodeURIComponent(urlA)}&b=${encodeURIComponent(urlB)}`); const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Nepavyko perskaityti prekės puslapio.'); render(data.a,data.b); status.className='status'; status.textContent='Palyginimas paruoštas. Žaliai pažymėti aiškiai palankesni skaitiniai rodikliai.'; }
 catch (error) { status.className='status error'; status.textContent=error.message; }
});
