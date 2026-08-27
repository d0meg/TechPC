const computers = [
  { name: "Lenovo IdeaPad Slim 3", cpu: "Intel Core i5-12450H", cpuScore: 74, gpu: "Intel UHD", gpuScore: 22, ram: 16, storage: 512, screen: "15,6″ Full HD", battery: 8, price: 599, use: "mokslams ir kasdienai" },
  { name: "ASUS TUF Gaming F15", cpu: "Intel Core i7-12700H", cpuScore: 91, gpu: "NVIDIA RTX 4060", gpuScore: 94, ram: 16, storage: 1000, screen: "15,6″ 144 Hz", battery: 6, price: 1199, use: "žaidimams ir kūrybai" },
  { name: "Apple MacBook Air M3", cpu: "Apple M3", cpuScore: 88, gpu: "10-core GPU", gpuScore: 68, ram: 16, storage: 512, screen: "13,6″ Liquid Retina", battery: 18, price: 1399, use: "darbui ir kelionėms" },
  { name: "Acer Aspire 5", cpu: "AMD Ryzen 5 7530U", cpuScore: 72, gpu: "AMD Radeon", gpuScore: 28, ram: 16, storage: 512, screen: "15,6″ Full HD", battery: 10, price: 649, use: "biurui ir studijoms" }
];
const a = document.querySelector('#computer-a'); const b = document.querySelector('#computer-b'); const table = document.querySelector('#comparison-table'); const result = document.querySelector('#result');
function fill(select, selected) { select.innerHTML = computers.map((c,i) => `<option value="${i}" ${i === selected ? 'selected' : ''}>${c.name}</option>`).join(''); }
function score(c) { return c.cpuScore + c.gpuScore + c.ram * 2 + c.storage / 50 + c.battery * 2 - c.price / 40; }
function render() {
 const first = computers[a.value], second = computers[b.value];
 const fields = [ ['Procesorius', first.cpu, second.cpu, first.cpuScore, second.cpuScore], ['Vaizdo plokštė', first.gpu, second.gpu, first.gpuScore, second.gpuScore], ['RAM atmintis', `${first.ram} GB`, `${second.ram} GB`, first.ram, second.ram], ['SSD talpa', `${first.storage} GB`, `${second.storage} GB`, first.storage, second.storage], ['Ekranas', first.screen, second.screen, 0, 0], ['Baterija', `${first.battery} val.`, `${second.battery} val.`, first.battery, second.battery], ['Kaina', `${first.price} €`, `${second.price} €`, -first.price, -second.price] ];
 const rows = fields.map(([label,x,y,xScore,yScore]) => { const xWin = xScore > yScore, yWin = yScore > xScore; return `<tr><td>${label}</td><td class="${xWin ? 'winner' : ''}">${x}${xWin ? '<span class="tag">geriau</span>' : ''}</td><td class="${yWin ? 'winner' : ''}">${y}${yWin ? '<span class="tag">geriau</span>' : ''}</td></tr>`; }).join('');
 table.innerHTML = `<table><thead><tr><th>Specifikacija</th><th>${first.name}</th><th>${second.name}</th></tr></thead><tbody>${rows}</tbody></table>`;
 const winner = score(first) >= score(second) ? first : second;
 result.className = 'result show'; result.innerHTML = `Mūsų rekomendacija: <strong>${winner.name}</strong> — geriausias bendras pasirinkimas ${winner.use}.`;
}
fill(a,0); fill(b,1); a.addEventListener('change',render); b.addEventListener('change',render); render();
