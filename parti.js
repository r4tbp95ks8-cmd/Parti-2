const http = require('http');
const SAYFA = "<!doctype html><html lang=\"tr\"><head><meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Parti Odası</title>\n<style>\n*{box-sizing:border-box}html,body{margin:0;height:100%}\nbody{font-family:system-ui,sans-serif;color:#000;background:radial-gradient(circle at 10% 10%,#ffd36e,transparent 45%),radial-gradient(circle at 95% 30%,#ff8fc4,transparent 50%),radial-gradient(circle at 20% 80%,#6fd8ff,transparent 55%),#b9a4ff fixed}\n#fon{position:fixed;left:-15%;top:-15%;width:130%;height:130%;animation:gez 9s ease-in-out infinite alternate;pointer-events:none}\n#tul{position:fixed;inset:0;background:#fff5;pointer-events:none}\n@keyframes gez{from{transform:scale(1) translate(-4%,-3%)}to{transform:scale(1.15) translate(4%,4%)}}\n#ara{display:none;position:fixed;inset:0;z-index:5;flex-direction:column;background:#fffd;max-width:700px;margin:auto}\n#sonuc{flex:1;overflow:auto;padding:0 8px}\n.s{display:flex;gap:10px;width:100%;margin:6px 0;padding:8px;border-radius:14px;text-align:left;align-items:center}\n.s img{width:120px;aspect-ratio:16/9;object-fit:cover;border-radius:8px}\ninput,button{font:600 16px system-ui;border:1px solid #fffc;border-radius:22px;padding:11px 15px;min-width:0;background:#fff4;color:#000;box-shadow:0 4px 14px #0002}\ninput::placeholder{color:#222}\n#giris,#oda{position:relative}\n#giris{max-width:340px;margin:auto;padding:70px 22px;display:flex;flex-direction:column;gap:12px;text-align:center}\n#gir{background:#fff8}\n#oda{display:none;flex-direction:column;height:100dvh;max-width:700px;margin:auto}\n#ust,form{display:flex;gap:6px;padding:7px;align-items:center}\n#ust b,form input{flex:1}\n#video{aspect-ratio:16/9;width:100%;max-height:45vh;background:#000;flex:none}\n#video>*{width:100%;height:100%}\n#panel{display:none;padding:4px 14px;background:#fff6;max-height:30vh;overflow:auto}\n#sohbet{flex:1;overflow:auto;padding:8px}\n.m{display:flex;gap:8px;margin:9px 0;align-items:flex-start;overflow-wrap:anywhere}\n.m.ben{flex-direction:row-reverse;text-align:right}\n.a{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-weight:800;border:2px solid #fff}\n.y{min-width:0;background:#fff5;border:1px solid #fff9;border-radius:16px;padding:7px 11px}small{color:#222}\n.bilgi{text-align:center;font-size:13px;color:#333;margin:6px}\n</style></head><body>\n<canvas id=\"fon\" width=\"8\" height=\"5\"></canvas><div id=\"tul\"></div>\n<div id=\"giris\"><h1>Parti Odası</h1>\n<input id=\"ad\" placeholder=\"Takma adın\" maxlength=\"20\">\n<input id=\"kod\" placeholder=\"Oda kodu (boşsa yeni oda)\" maxlength=\"20\">\n<button id=\"gir\">Odaya gir</button></div>\n<div id=\"oda\">\n<div id=\"ust\"><button id=\"cik\" aria-label=\"Odadan çık\">✕</button><b id=\"baslik\"></b><button id=\"esitle\">Eşitle</button><button id=\"davet\">Davet</button><button id=\"sayi\">👥</button></div>\n<div id=\"panel\"></div>\n<div id=\"video\"><div id=\"oynatici\"></div></div>\n<form id=\"linkf\"><input id=\"link\" placeholder=\"YouTube linki yapıştır\"><button>Aç</button><button type=\"button\" id=\"yt\">▶ YouTube</button></form>\n<div id=\"sohbet\"></div>\n<form id=\"msjf\"><input id=\"msj\" placeholder=\"Mesaj yaz\" maxlength=\"300\" autocomplete=\"off\"><button>➤</button></form>\n</div>\n<div id=\"ara\"><form id=\"araf\"><button type=\"button\" id=\"kapat\">✕</button><input id=\"q\" placeholder=\"YouTube’da ara\" enterkeyhint=\"search\"><button>Ara</button></form><div id=\"sonuc\"></div></div>\n<script src=\"https://www.youtube.com/iframe_api\"></script>\n<script>\nconst $=id=>document.getElementById(id);\nconst sakla=(k,v)=>{try{if(v!==undefined)localStorage.setItem(k,v);return localStorage.getItem(k)||''}catch(e){return''}};\nconst kimlik=sakla('kimlik')||sakla('kimlik',Math.random().toString(36).slice(2,12))||Math.random().toString(36).slice(2,12);\nlet oda,ad,sahip,kaynak,oynatici,hazir=false,durum=null,an=0,sus=0;\nconst gonder=v=>fetch('/gonder',{method:'POST',body:JSON.stringify({oda,id:kimlik,...v})});\nconst beklenen=()=>durum.t+(durum.oynat?(Date.now()-an)/1000:0);\nfunction uygula(){\nif(!hazir||!durum)return;sus=Date.now()+1500;\nif(oynatici.getVideoData()?.video_id!==durum.id){oynatici[durum.oynat?'loadVideoById':'cueVideoById'](durum.id,beklenen());return}\nif(Math.abs(oynatici.getCurrentTime()-beklenen())>2)oynatici.seekTo(beklenen(),true);\noynatici[durum.oynat?'playVideo':'pauseVideo']()}\nlet resim='';\nfunction ambiyans(){\nif(!durum)return;let p=1;\nif(hazir&&oynatici.getDuration&&oynatici.getDuration()>0)p=Math.min(3,1+Math.floor(oynatici.getCurrentTime()/oynatici.getDuration()*3));\nconst u='https://i.ytimg.com/vi/'+durum.id+'/'+p+'.jpg';if(u===resim)return;resim=u;\nconst i=new Image();i.onload=()=>{const c=$('fon').getContext('2d');c.filter='saturate(2)';c.drawImage(i,0,11,i.width,i.height-22,0,0,8,5)};i.src=u}\nsetInterval(ambiyans,5000);\nfunction ac(v){\ndurum={id:v,oynat:true,t:0};an=Date.now();uygula();ambiyans();gonder({tip:'video',v,oynat:true,t:0})}\nfunction degisti(e){\nif(document.hidden||Date.now()<sus||!durum||(e.data!==1&&e.data!==2)||oynatici.getVideoData().video_id!==durum.id)return;\nconst oynat=e.data===1,t=oynatici.getCurrentTime();\nif(oynat===durum.oynat&&Math.abs(t-beklenen())<3)return;\ndurum={id:durum.id,oynat,t};an=Date.now();gonder({tip:'video',v:durum.id,oynat,t})}\nconst el=(t,c,y)=>{const e=document.createElement(t);e.className=c;if(y)e.textContent=y;return e};\nconst renk=s=>'hsl('+[...s].reduce((a,c)=>a+c.charCodeAt(0)*37,0)%360+' 80% 80%)';\nfunction yaz(m){\nconst s=$('sohbet');\nif(!m.id)s.append(el('div','bilgi',m.yazi));else{\nconst p=el('div','m'+(m.id===kimlik?' ben':'')),a=el('div','a',m.ad[0].toUpperCase()),y=el('div','y');\na.style.background=renk(m.ad);\ny.append(el('b','',(m.id===sahip?'👑 ':'')+m.ad+': '),el('span','',m.yazi+' '),el('small','',new Date(m.an).toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'})));\np.append(a,y);s.append(p)}\ns.scrollTop=1e9}\nlet sonVeri=0;\nfunction baglan(){\nsonVeri=Date.now();\nif(kaynak)kaynak.close();\nkaynak=new EventSource('/olaylar?'+new URLSearchParams({oda,ad,id:kimlik}));\nkaynak.onmessage=e=>{\nconst m=JSON.parse(e.data);sonVeri=Date.now();\nif(m.tip==='baska'){kaynak.close();sonVeri=Infinity;$('baslik').textContent='Başka sekmede açık'}\nif(m.tip==='giris'){$('sohbet').textContent='';m.mesajlar.forEach(yaz)}\nif(m.tip==='mesaj')yaz(m.m);\nif(m.tip==='kisiler'){sahip=m.sahip;$('baslik').textContent='Oda: '+oda;$('sayi').textContent='👥 '+m.kisiler.length;\n$('panel').textContent='';m.kisiler.forEach(k=>$('panel').append(el('p','',(k.id===sahip?'👑 ':'')+k.ad+(k.id===kimlik?' (sen)':'')+(k.uzakta?' · uzakta':''))))}\nif((m.tip==='giris'||m.tip==='video')&&m.video){durum=m.video;an=Date.now();ambiyans();if(m.kim!==kimlik)uygula()}\n}}\nfunction gir(){\nad=$('ad').value.trim()||'Misafir';oda=$('kod').value.trim()||Math.random().toString(36).slice(2,8);\nsakla('ad',ad);sakla('oda',oda);history.replaceState(null,'','?oda='+encodeURIComponent(oda));\n$('giris').style.display='none';$('oda').style.display='flex';baglan()}\nwindow.onYouTubeIframeAPIReady=()=>{oynatici=new YT.Player('oynatici',{playerVars:{playsinline:1,rel:0},events:{onReady:()=>{hazir=true;uygula()},onStateChange:degisti}})};\n$('gir').onclick=gir;$('esitle').onclick=uygula;\n$('sayi').onclick=()=>$('panel').style.display=$('panel').style.display==='block'?'none':'block';\n$('cik').onclick=()=>{sakla('oda','');location.href='/'};\n$('davet').onclick=()=>{if(navigator.share)navigator.share({url:location.href}).catch(()=>{});else prompt('Linki kopyala:',location.href)};\n$('linkf').onsubmit=e=>{e.preventDefault();const b=$('link').value.match(/(?:v=|youtu\\.be\\/|shorts\\/|live\\/|embed\\/)([\\w-]{11})/);if(!b)return alert('Geçerli bir YouTube linki yapıştır.');ac(b[1]);$('link').value=''};\n$('msjf').onsubmit=async e=>{e.preventDefault();const yazi=$('msj').value;if(!yazi.trim())return;$('msj').value='';\nconst dene=async()=>{try{return(await gonder({tip:'mesaj',yazi})).ok}catch(x){return false}};\nif(!await dene()){baglan();await new Promise(t=>setTimeout(t,1500));if(await dene())return;$('msj').value=yazi;baglan();alert('Mesaj gitmedi, tekrar dene.')}};\nsetInterval(()=>{if(oda&&!document.hidden&&Date.now()-sonVeri>25000)baglan()},5000);\ndocument.addEventListener('visibilitychange',()=>{if(!oda)return;if(document.hidden)kaynak.close();else baglan()});\n$('yt').onclick=()=>{$('ara').style.display='flex';$('q').focus()};\n$('kapat').onclick=()=>$('ara').style.display='none';\n$('araf').onsubmit=async e=>{e.preventDefault();const q=$('q').value.trim(),k=$('sonuc');if(!q)return;$('q').blur();k.textContent='Aranıyor…';\ntry{const c=await fetch('/ara?q='+encodeURIComponent(q));if(!c.ok)throw 0;const l=await c.json();k.textContent=l.length?'':'Sonuç yok.';\nfor(const v of l){const b=el('button','s'),i=el('img',''),y=el('div','y');i.src='https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg';i.loading='lazy';\ny.append(el('div','',v.ad),el('small','',v.kanal+' · '+v.sure));b.append(i,y);b.onclick=()=>{$('ara').style.display='none';ac(v.id)};k.append(b)}}\ncatch(x){k.textContent='Arama şu an çalışmadı. Linki yapıştırarak açabilirsin.'}};\nconst davetli=new URLSearchParams(location.search).get('oda');\n$('ad').value=sakla('ad');$('kod').value=davetli||sakla('oda');\nif($('ad').value&&$('kod').value)gir();\n</script></body></html>\n";
const odalar = new Map();
const yolla = (res, v) => { if (!res.writableEnded) res.write(`data: ${JSON.stringify(v)}\n\n`); };
const herkese = (o, v) => o.bag.forEach(res => yolla(res, v));
const guncel = v => v && { id: v.id, oynat: v.oynat, t: v.t + (v.oynat ? (Date.now() - v.an) / 1000 : 0) };
const liste = o => herkese(o, { tip: 'kisiler', sahip: o.sahip, kisiler: [...o.kisi].map(([id, k]) => ({ id, ad: k.ad, uzakta: !o.bag.has(id) })) });
const ekle = (o, m) => { o.mesajlar = [...o.mesajlar, m].slice(-60); herkese(o, { tip: 'mesaj', m }); };

async function ara(q) {
  const c = await fetch('https://www.youtube.com/youtubei/v1/search?prettyPrint=false', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000),
    body: JSON.stringify({ query: q, context: { client: { clientName: 'WEB', clientVersion: '2.20260101.00.00', hl: 'tr', gl: 'TR' } } })
  });
  if (!c.ok) throw new Error(c.status);
  const l = [];
  (function gez(x) {
    if (!x || typeof x !== 'object' || l.length >= 15) return;
    const v = x.videoRenderer;
    if (v) l.push({ id: v.videoId, ad: v.title?.runs?.[0]?.text || '', kanal: v.ownerText?.runs?.[0]?.text || '', sure: v.lengthText?.simpleText || 'canlı' });
    else Object.values(x).forEach(gez);
  })(await c.json());
  return l;
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x'), q = k => (url.searchParams.get(k) || '').slice(0, 20);
  if (url.pathname === '/olaylar') {
    const kod = q('oda'), id = q('id'), ad = q('ad') || 'Misafir';
    if (!kod || !id) return res.writeHead(400).end();
    if (!odalar.has(kod)) odalar.set(kod, { bag: new Map(), kisi: new Map(), sahip: id, video: null, mesajlar: [] });
    const o = odalar.get(kod);
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
    const eski = o.bag.get(id);
    if (eski) { yolla(eski, { tip: 'baska' }); eski.end(); }
    o.bag.set(id, res);
    const yeni = !o.kisi.has(id);
    clearTimeout(o.kisi.get(id)?.sil);
    o.kisi.set(id, { ad });
    yolla(res, { tip: 'giris', video: guncel(o.video), mesajlar: o.mesajlar });
    if (yeni) ekle(o, { yazi: ad + ' katıldı' });
    liste(o);
    const nabiz = setInterval(() => yolla(res, { tip: 'nabiz' }), 10000);
    req.on('close', () => {
      clearInterval(nabiz);
      if (o.bag.get(id) !== res) return;
      o.bag.delete(id);
      liste(o);
      // YouTube'a gidip donenler hemen "ayrildi" sayilmasin
      o.kisi.get(id).sil = setTimeout(() => {
        o.kisi.delete(id);
        ekle(o, { yazi: ad + ' ayrıldı' });
        liste(o);
        if (!o.kisi.size) setTimeout(() => { if (!o.kisi.size && odalar.get(kod) === o) odalar.delete(kod); }, 600000);
      }, 90000);
    });
    return;
  }
  if (url.pathname === '/ara') {
    ara((url.searchParams.get('q') || '').slice(0, 80)).then(
      l => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(l)); },
      () => res.writeHead(502).end());
    return;
  }
  if (url.pathname === '/gonder' && req.method === 'POST') {
    let g = '';
    req.on('data', p => { g += p; if (g.length > 2000) req.destroy(); });
    req.on('end', () => {
      try {
        const m = JSON.parse(g), o = odalar.get(m.oda), k = o && o.kisi.get(m.id);
        if (!k) return res.writeHead(404).end();
        if (m.tip === 'mesaj' && m.yazi) ekle(o, { id: m.id, ad: k.ad, yazi: String(m.yazi).slice(0, 300), an: Date.now() });
        else if (m.tip === 'video' && /^[\w-]{11}$/.test(m.v)) {
          o.video = { id: m.v, oynat: !!m.oynat, t: Number(m.t) || 0, an: Date.now() };
          herkese(o, { tip: 'video', video: guncel(o.video), kim: m.id });
        }
        res.writeHead(204).end();
      } catch { res.writeHead(400).end(); }
    });
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(SAYFA);
}).listen(process.env.PORT || 3000);
