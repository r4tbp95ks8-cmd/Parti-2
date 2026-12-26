const http = require('http');
const SAYFA = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Parti Odası</title>
<style>
*{box-sizing:border-box}
html,body{height:100%;margin:0}
body{background:#1b1430;color:#fff;font-family:system-ui,sans-serif}
input,button{font:inherit;padding:11px;border-radius:10px;border:0;min-width:0}
button{background:#ff5c8a;color:#fff;font-weight:700}
#giris{max-width:340px;margin:auto;padding:40px 20px;display:flex;flex-direction:column;gap:12px}
#oda{display:none;height:100dvh;flex-direction:column;max-width:800px;margin:auto}
#video{aspect-ratio:16/9;width:100%;max-height:50vh;background:#000}
#video iframe,#video>div{width:100%;height:100%}
form,#ust{display:flex;gap:6px;padding:6px}
form input,#ust span{flex:1}
#ust{align-items:center}
#sohbet{flex:1;overflow:auto;padding:8px;overflow-wrap:anywhere}
</style>
</head>
<body>
<div id="giris">
<h1>🎉 Parti Odası</h1>
<input id="ad" placeholder="Takma adın" maxlength="20">
<input id="kod" placeholder="Oda kodu (boşsa yeni oda)" maxlength="20">
<button id="gir">Odaya gir</button>
</div>
<div id="oda">
<div id="video"><div id="oynatici"></div></div>
<div id="ust"><span id="bilgi"></span><button id="esitle">Eşitle</button><button id="davet">Davet linki</button></div>
<form id="linkf"><input id="link" placeholder="YouTube linki yapıştır"><button>Aç</button></form>
<div id="sohbet"></div>
<form id="msjf"><input id="msj" placeholder="Mesaj yaz" maxlength="300" autocomplete="off"><button>Gönder</button></form>
</div>
<script src="https://www.youtube.com/iframe_api"></script>
<script>
const $ = id => document.getElementById(id);
let oda, ad, oynatici, hazir = false, durum = null, an = 0;
$('kod').value = new URLSearchParams(location.search).get('oda') || '';
const gonder = veri => fetch('/gonder', { method: 'POST', body: JSON.stringify({ oda, ...veri }) });
const beklenen = () => durum.t + (durum.oynat ? (Date.now() - an) / 1000 : 0);

function uygula() {
  if (!hazir || !durum) return;
  if (oynatici.getVideoData().video_id !== durum.id) {
    oynatici[durum.oynat ? 'loadVideoById' : 'cueVideoById'](durum.id, beklenen());
  } else {
    oynatici.seekTo(beklenen(), true);
    oynatici[durum.oynat ? 'playVideo' : 'pauseVideo']();
  }
}
function degisti(e) {
  if (!durum || (e.data !== 1 && e.data !== 2)) return;
  if (oynatici.getVideoData().video_id !== durum.id) return;
  const oynat = e.data === 1, t = oynatici.getCurrentTime();
  if (oynat === durum.oynat && Math.abs(t - beklenen()) < 2) return;
  durum = { id: durum.id, oynat, t }; an = Date.now();
  gonder({ tip: 'video', ...durum, kim: ad });
}
function yaz(kim, yazi) {
  const p = document.createElement('div');
  p.textContent = kim + ': ' + yazi;
  $('sohbet').append(p);
  $('sohbet').scrollTop = 1e9;
}
window.onYouTubeIframeAPIReady = () => {
  oynatici = new YT.Player('oynatici', {
    playerVars: { playsinline: 1, rel: 0 },
    events: { onReady: () => { hazir = true; uygula(); }, onStateChange: degisti }
  });
};
$('gir').onclick = () => {
  ad = $('ad').value.trim() || 'Misafir';
  oda = $('kod').value.trim() || Math.random().toString(36).slice(2, 8);
  history.replaceState(null, '', '?oda=' + encodeURIComponent(oda));
  $('giris').style.display = 'none';
  $('oda').style.display = 'flex';
  new EventSource('/olaylar?' + new URLSearchParams({ oda, ad })).onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.tip === 'giris') { $('sohbet').textContent = ''; m.mesajlar.forEach(x => yaz(x.ad, x.yazi)); }
    if (m.tip === 'kisi') $('bilgi').textContent = 'Oda: ' + oda + ' · ' + m.sayi + ' kişi';
    if (m.tip === 'mesaj') yaz(m.ad, m.yazi);
    if ((m.tip === 'giris' || m.tip === 'video') && m.video) {
      durum = m.video; an = Date.now();
      if (m.kim !== ad) uygula();
    }
  };
};
$('linkf').onsubmit = e => {
  e.preventDefault();
  const b = $('link').value.match(/(?:v=|youtu\\.be\\/|shorts\\/|live\\/|embed\\/)([\\w-]{11})/);
  if (!b) return alert('Geçerli bir YouTube linki yapıştır.');
  gonder({ tip: 'video', id: b[1], oynat: true, t: 0 });
  $('link').value = '';
};
$('msjf').onsubmit = e => {
  e.preventDefault();
  if ($('msj').value.trim()) gonder({ tip: 'mesaj', ad, yazi: $('msj').value });
  $('msj').value = '';
};
$('esitle').onclick = uygula;
$('davet').onclick = () => navigator.clipboard.writeText(location.href)
  .then(() => alert('Link kopyalandı'), () => prompt('Linki kopyala:', location.href));
</script>
</body>
</html>
`;

const odalar = new Map(); // oda kodu -> { uyeler, video, mesajlar }

const yolla = (res, veri) => res.write(`data: ${JSON.stringify(veri)}\n\n`);
const herkese = (oda, veri) => oda.uyeler.forEach((ad, res) => yolla(res, veri));
const guncel = v => v && { id: v.id, oynat: v.oynat, t: v.t + (v.oynat ? (Date.now() - v.an) / 1000 : 0) };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/olaylar') {
    const kod = (url.searchParams.get('oda') || '').slice(0, 20);
    const ad = (url.searchParams.get('ad') || 'Misafir').slice(0, 20);
    if (!kod) return res.writeHead(400).end();
    if (!odalar.has(kod)) odalar.set(kod, { uyeler: new Map(), video: null, mesajlar: [] });
    const oda = odalar.get(kod);
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
    oda.uyeler.set(res, ad);
    yolla(res, { tip: 'giris', video: guncel(oda.video), mesajlar: oda.mesajlar });
    herkese(oda, { tip: 'kisi', sayi: oda.uyeler.size });
    const nabiz = setInterval(() => res.write(': ok\n\n'), 20000);
    req.on('close', () => {
      clearInterval(nabiz);
      oda.uyeler.delete(res);
      herkese(oda, { tip: 'kisi', sayi: oda.uyeler.size });
      setTimeout(() => { if (!oda.uyeler.size && odalar.get(kod) === oda) odalar.delete(kod); }, 600000);
    });
    return;
  }
  if (url.pathname === '/gonder' && req.method === 'POST') {
    let govde = '';
    req.on('data', p => { govde += p; if (govde.length > 2000) req.destroy(); });
    req.on('end', () => {
      try {
        const m = JSON.parse(govde), oda = odalar.get(m.oda);
        if (!oda) return res.writeHead(404).end();
        if (m.tip === 'mesaj' && m.yazi) {
          const mesaj = { ad: String(m.ad).slice(0, 20), yazi: String(m.yazi).slice(0, 300) };
          oda.mesajlar = [...oda.mesajlar, mesaj].slice(-50);
          herkese(oda, { tip: 'mesaj', ...mesaj });
        } else if (m.tip === 'video' && /^[\w-]{11}$/.test(m.id)) {
          oda.video = { id: m.id, oynat: !!m.oynat, t: Number(m.t) || 0, an: Date.now() };
          herkese(oda, { tip: 'video', video: guncel(oda.video), kim: m.kim });
        }
        res.writeHead(204).end();
      } catch { res.writeHead(400).end(); }
    });
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(SAYFA);
}).listen(process.env.PORT || 3000, () => console.log('Parti hazır: http://localhost:3000'));
