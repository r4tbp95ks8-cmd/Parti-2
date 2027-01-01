const http = require('http');
const SAYFA = "<!doctype html><html lang=\"tr\"><head><meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Parti Odası</title>\n<style>\n*{box-sizing:border-box}html,body{margin:0;height:100%}\nbody{font-family:system-ui,sans-serif;color:#000;background:radial-gradient(circle at 10% 10%,#ffd36e,transparent 45%),radial-gradient(circle at 95% 30%,#ff8fc4,transparent 50%),radial-gradient(circle at 20% 80%,#6fd8ff,transparent 55%),#b9a4ff fixed}\n#fon{position:fixed;left:-15%;top:-15%;width:130%;height:130%;animation:gez 9s ease-in-out infinite alternate;pointer-events:none}\n#tul{position:fixed;inset:0;background:#fff5;pointer-events:none}\n@keyframes gez{from{transform:scale(1) translate(-4%,-3%)}to{transform:scale(1.15) translate(4%,4%)}}\n#ara{display:none;position:fixed;inset:0;z-index:5;flex-direction:column;background:#fffd;max-width:700px;margin:auto}\n#sonuc{flex:1;overflow:auto;padding:0 8px}\n.s{display:flex;gap:10px;width:100%;margin:6px 0;padding:8px;border-radius:14px;text-align:left;align-items:center}\n.s img{width:120px;aspect-ratio:16/9;object-fit:cover;border-radius:8px}\ninput,button{font:600 16px system-ui;border:1px solid #fffc;border-radius:22px;padding:11px 15px;min-width:0;background:#fff4;color:#000;box-shadow:0 4px 14px #0002}\ninput::placeholder{color:#222}\n#giris,#oda{position:relative}\n#giris{max-width:340px;margin:auto;padding:70px 22px;display:flex;flex-direction:column;gap:12px;text-align:center}\n#gir{background:#fff8}\n#oda{display:none;flex-direction:column;height:100dvh;max-width:700px;margin:auto}\n#ust,form{display:flex;gap:6px;padding:7px;align-items:center}\n#ust b,form input{flex:1}\n#video{aspect-ratio:16/9;width:100%;max-height:45vh;background:#000;flex:none}\n#video>*{width:100%;height:100%}\n#panel{display:none;padding:4px 14px;background:#fff6;max-height:30vh;overflow:auto}\n#sohbet{flex:1;overflow:auto;padding:8px}\n.m{display:flex;gap:8px;margin:9px 0;align-items:flex-start;overflow-wrap:anywhere}\n.m.ben{flex-direction:row-reverse;text-align:right}\n.a{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-weight:800;border:2px solid #fff}\n.y{min-width:0;background:#fff5;border:1px solid #fff9;border-radius:16px;padding:7px 11px}small{color:#222}\n.bilgi{text-align:center;font-size:13px;color:#333;margin:6px}\n.a{position:relative;background-size:cover}.a i,p i{position:absolute;right:-2px;bottom:-2px;width:11px;height:11px;border-radius:50%;background:#1c3;border:2px solid #fff}\np i{position:static;display:inline-block;margin-right:6px}i.u{background:#999}\n.al{blockquote:0}blockquote{margin:0 0 4px;padding-left:6px;border-left:3px solid #0005;font-size:13px}\n.e{position:fixed;font-size:34px;pointer-events:none;z-index:4;animation:uc 2.2s ease-out forwards}@keyframes uc{to{transform:translateY(-35vh);opacity:0}}\n#alt{padding:0 8px;font-size:13px}#alt button{padding:4px 10px;font-size:20px}#panel button{padding:3px 10px;margin-left:6px;font-size:13px}\n.m img{display:block;max-width:100%;max-height:240px;border-radius:12px;margin:4px 0}\n.k{display:flex;align-items:center;gap:8px;margin:8px 0}\n#buyuk{display:none;position:fixed;inset:0;z-index:9;background:#000e center/contain no-repeat}\naudio{display:block;width:230px;max-width:100%;height:38px;margin:4px 0}#alt button{padding:4px 8px}\n#onizleme{display:none;align-items:center;gap:8px;padding:4px 8px}#onizleme audio{flex:1}\n</style></head><body>\n<canvas id=\"fon\" width=\"8\" height=\"5\"></canvas><div id=\"tul\"></div>\n<div id=\"giris\"><h1>Parti Odası</h1>\n<input id=\"ad\" placeholder=\"Takma adın\" maxlength=\"20\">\n<input id=\"kod\" placeholder=\"Oda kodu (boşsa yeni oda)\" maxlength=\"20\">\n<input id=\"sifre\" type=\"password\" placeholder=\"Oda şifresi (isteğe bağlı)\" maxlength=\"20\">\n<button id=\"gir\">Odaya gir</button></div>\n<div id=\"oda\">\n<div id=\"ust\"><button id=\"cik\" aria-label=\"Odadan çık\">✕</button><b id=\"baslik\"></b><button id=\"esitle\">Eşitle</button><button id=\"davet\">Davet</button><button id=\"sayi\">👥</button></div>\n<div id=\"panel\"></div>\n<div id=\"video\"><div id=\"oynatici\"></div></div>\n<form id=\"linkf\"><input id=\"link\" placeholder=\"YouTube linki yapıştır\"><button>Aç</button><button type=\"button\" id=\"yt\">▶ YouTube</button></form>\n<div id=\"sohbet\"></div>\n<div id=\"alt\"><span id=\"emo\"></span><button id=\"fotob\">🖼️</button><button id=\"mik\">🎤</button><button id=\"sirab\">📋</button><input id=\"foto\" type=\"file\" accept=\"image/*\" hidden><input id=\"resim\" type=\"file\" accept=\"image/*\" hidden><div id=\"durum\"></div></div>\n<div id=\"onizleme\"><button type=\"button\" id=\"sesSil\">🗑️</button><audio id=\"sesDinle\" controls></audio></div>\n<form id=\"msjf\"><input id=\"msj\" placeholder=\"Mesaj yaz\" maxlength=\"300\" autocomplete=\"off\"><button>➤</button></form>\n</div>\n<div id=\"buyuk\"></div><div id=\"ara\"><form id=\"araf\"><button type=\"button\" id=\"kapat\">✕</button><input id=\"q\" placeholder=\"YouTube’da ara\" enterkeyhint=\"search\"><button>Ara</button></form><div id=\"sonuc\"></div></div>\n<script src=\"https://www.youtube.com/iframe_api\"></script>\n<script>\nconst $=id=>document.getElementById(id);\nconst sakla=(k,v)=>{try{if(v!==undefined)localStorage.setItem(k,v);return localStorage.getItem(k)||''}catch(e){return''}};\nconst kimlik=sakla('kimlik')||sakla('kimlik',Math.random().toString(36).slice(2,12))||Math.random().toString(36).slice(2,12);\nlet oda,ad,sahip,kaynak,oynatici,hazir=false,durum=null,an=0,sus=0;\nconst gonder=v=>fetch('/gonder',{method:'POST',body:JSON.stringify({oda,anahtar:kimlik,...v})});\nconst beklenen=()=>durum.t+(durum.oynat?(Date.now()-an)/1000:0);\nfunction uygula(){\nif(!hazir||!durum)return;sus=Date.now()+1500;\nif(oynatici.getVideoData()?.video_id!==durum.id){oynatici[durum.oynat?'loadVideoById':'cueVideoById'](durum.id,beklenen());return}\nif(Math.abs(oynatici.getCurrentTime()-beklenen())>2)oynatici.seekTo(beklenen(),true);\noynatici[durum.oynat?'playVideo':'pauseVideo']()}\nlet resim='';\nfunction ambiyans(){\nif(!durum)return;let p=1;\nif(hazir&&oynatici.getDuration&&oynatici.getDuration()>0)p=Math.min(3,1+Math.floor(oynatici.getCurrentTime()/oynatici.getDuration()*3));\nconst u='https://i.ytimg.com/vi/'+durum.id+'/'+p+'.jpg';if(u===resim)return;resim=u;\nconst i=new Image();i.onload=()=>{const c=$('fon').getContext('2d');c.filter='saturate(2)';c.drawImage(i,0,11,i.width,i.height-22,0,0,8,5)};i.src=u}\nsetInterval(ambiyans,5000);\nfunction ac(v,baslik){\nif(!yetkili()){gonder({tip:'oner',v,baslik});alert('Önerin oda sahibine gitti.');return}\ndurum={id:v,oynat:true,t:0};an=Date.now();uygula();ambiyans();gonder({tip:'video',v,oynat:true,t:0,baslik})}\nfunction degisti(e){\nif(!yetkili())return;\nif(e.data===0){gonder({tip:'siradaki',v:durum?.id});return}\nif(document.hidden||Date.now()<sus||!durum||(e.data!==1&&e.data!==2)||oynatici.getVideoData().video_id!==durum.id)return;\nconst oynat=e.data===1,t=oynatici.getCurrentTime();\nif(oynat===durum.oynat&&Math.abs(t-beklenen())<3)return;\ndurum={id:durum.id,oynat,t};an=Date.now();gonder({tip:'video',v:durum.id,oynat,t})}\nconst el=(t,c,y)=>{const e=document.createElement(t);e.className=c;if(y)e.textContent=y;return e};\nconst renk=s=>'hsl('+[...s].reduce((a,c)=>a+c.charCodeAt(0)*37,0)%360+' 80% 80%)';\nlet ben='',gecmis=[],kisiler=[],sira=[],yanit=null,panel='',yaziT;\nconst foto=id=>kisiler.find(k=>k.id===id)||{};\nfunction avatar(a){const k=foto(a.dataset.id);a.style.backgroundImage=k.foto?'url('+k.foto+')':'';a.firstChild.textContent=k.foto?'':a.dataset.h;a.lastChild.className=k.id&&!k.uzakta?'':'u'}\nfunction yanitla(m){yanit=m&&{ad:m.ad,yazi:m.yazi};$('durum').textContent=m?'↩ '+m.ad+' kişisine yanıt (iptal için dokun)':''}\n$('durum').onclick=()=>yanitla(null);\nfunction yaz(m){\nconst s=$('sohbet');\nif(!m.id)s.append(el('div','bilgi',m.yazi));else{\nconst p=el('div','m'+(m.id===ben?' ben':'')),a=el('div','a'),y=el('div','y');\na.dataset.id=m.id;a.dataset.h=m.ad[0].toUpperCase();a.style.backgroundColor=renk(m.ad);a.append(el('span',''),el('i',''));avatar(a);\nif(m.yanit)y.append(el('blockquote','',m.yanit.ad+': '+m.yanit.yazi));\na.onclick=()=>{if(m.id===ben)$('foto').click()};\nconst g=el('img','');if(m.resim){g.src='/resim?oda='+encodeURIComponent(oda)+'&id='+m.resim;g.onload=()=>s.scrollTop=1e9;g.onclick=e=>{e.stopPropagation();$('buyuk').style.backgroundImage='url(\"'+g.src+'\")';$('buyuk').style.display='block'}}\ny.append(el('b','',(m.id===sahip?'👑 ':foto(m.id).yardimci?'⭐ ':'')+m.ad+': '),m.ses?sesli(m.ses):m.resim?g:el('span','',m.yazi+' '),el('small','',new Date(m.an).toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'})));\ny.onclick=()=>{yanitla(m);$('msj').focus()};p.append(a,y);s.append(p)}\ns.scrollTop=1e9}\nconst yetkili=()=>ben===sahip||!!foto(ben).yardimci;\nfunction sesli(no){const a=el('audio','');a.controls=true;a.onclick=e=>e.stopPropagation();fetch('/resim?oda='+encodeURIComponent(oda)+'&id='+no).then(c=>{if(c.ok)return c.blob().then(b=>a.src=URL.createObjectURL(b))}).catch(()=>{});return a}\nlet kayit=null,taslak=null;\nfunction taslakSil(){taslak=null;$('sesDinle').pause();if($('sesDinle').src)URL.revokeObjectURL($('sesDinle').src);$('sesDinle').removeAttribute('src');$('onizleme').style.display='none'}\n$('sesSil').onclick=taslakSil;\nconst veriye=b=>new Promise((tamam,hata)=>{const o=new FileReader();o.onload=()=>tamam(o.result.slice(o.result.indexOf('base64,')+7));o.onerror=hata;o.readAsDataURL(b)});\nasync function kaydi(){\nif(kayit){if(kayit.state==='recording')kayit.stop();return}\nlet akis;try{akis=await navigator.mediaDevices.getUserMedia({audio:true})}catch(x){alert('Mikrofon izni gerekli.');return}\nconst parca=[];sus=Infinity;kayit=new MediaRecorder(akis,{audioBitsPerSecond:32000});\nkayit.ondataavailable=e=>parca.push(e.data);\nconst sure=setTimeout(kaydi,30000);\nkayit.onstop=()=>{clearTimeout(sure);akis.getTracks().forEach(t=>t.stop());\nconst ham=kayit.mimeType||parca[0]?.type||'',tur=ham.includes('webm')?'audio/webm':ham.includes('ogg')?'audio/ogg':'audio/mp4';\nkayit=null;$('mik').textContent='🎤';$('durum').textContent='';sus=0;uygula();\nconst blob=new Blob(parca,{type:tur});if(!blob.size){alert('Ses kaydedilemedi, tekrar dene.');return}\ntaslakSil();taslak={blob,tur};$('sesDinle').src=URL.createObjectURL(blob);$('onizleme').style.display='flex'};\nkayit.start();$('mik').textContent='⏹️';$('durum').textContent='Kaydediliyor… bitirmek için ⏹️ (en fazla 30 sn)'}\n$('mik').onclick=kaydi;\nconst dugme=(y,f)=>{const b=el('button','',y);b.onclick=f;return b};\nfunction ciz(){\nconst k=$('panel');k.style.display=panel?'block':'none';k.textContent='';\nif(panel==='kisi')for(const x of kisiler){const p=el('div','k'),a=el('div','a'),benim=x.id===ben;a.dataset.id=x.id;a.dataset.h=x.ad[0].toUpperCase();a.style.backgroundColor=renk(x.ad);a.append(el('span',''),el('i',''));\np.append(a,el('b','',(x.id===sahip?'👑 ':x.yardimci?'⭐ ':'')+x.ad+(benim?' (fotoğrafına bas)':'')));avatar(a);if(benim)a.onclick=()=>$('foto').click();\nif(ben===sahip&&!benim)p.append(dugme(x.yardimci?'Yetkiyi al':'Yardımcı yap',()=>gonder({tip:'yardimci',kim:x.id})),dugme('Çıkar',()=>confirm(x.ad+' çıkarılsın mı?')&&gonder({tip:'cikar',kim:x.id})));k.append(p)}\nif(panel==='sira'){k.append(el('b','','🕘 Geçmiş'));if(!gecmis.length)k.append(el('p','','Henüz video açılmadı.'));\nfor(const g of gecmis){const p=el('p','',g.baslik+' ');p.append(dugme(yetkili()?'Tekrar aç':'Öner',()=>ac(g.v,g.baslik)));k.append(p)}k.append(el('b','','📋 Sıra'));if(!sira.length)k.append(el('p','','Sırada video yok.'));sira.forEach((v,i)=>{const p=el('p','',(v.onay?'✅ ':'⏳ ')+v.baslik+' · '+v.ad);if(yetkili()){if(!v.onay)p.append(dugme('Onayla',()=>gonder({tip:'onay',i})));p.append(dugme('Aç',()=>gonder({tip:'sec',i})),dugme('Sil',()=>gonder({tip:'sil',i})))}k.append(p)})}}\nfunction ucur(e){const x=el('div','e',e),b=$('video').getBoundingClientRect();x.style.left=b.left+20+Math.random()*(b.width-70)+'px';x.style.top=b.bottom-50+'px';document.body.append(x);setTimeout(()=>x.remove(),2200)}\nfor(const e of ['😂','❤️','🔥','👏','😮'])$('emo').append(dugme(e,()=>gonder({tip:'emoji',e})));\n$('sirab').onclick=()=>{panel=panel==='sira'?'':'sira';ciz()};\n$('fotob').onclick=()=>$('resim').click();\n$('buyuk').onclick=()=>$('buyuk').style.display='none';\n$('resim').onchange=()=>{const f=$('resim').files[0];$('resim').value='';if(!f)return;const i=new Image();i.onload=async()=>{const o=Math.min(1,720/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*o;c.height=i.height*o;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);\n$('durum').textContent='Fotoğraf gönderiliyor…';let ok=false;try{ok=(await gonder({tip:'resim',resim:c.toDataURL('image/jpeg',.6)})).ok}catch(x){}$('durum').textContent='';if(!ok)alert('Fotoğraf gitmedi, tekrar dene.')};i.src=URL.createObjectURL(f)};\n$('foto').onchange=()=>{const f=$('foto').files[0];$('foto').value='';if(!f)return;const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=72;const b=Math.min(i.width,i.height);c.getContext('2d').drawImage(i,(i.width-b)/2,(i.height-b)/2,b,b,0,0,72,72);const d=c.toDataURL('image/jpeg',.7);sakla('foto',d);gonder({tip:'foto',foto:d});URL.revokeObjectURL(i.src)};i.src=URL.createObjectURL(f)};\nlet sonYaz=0;$('msj').oninput=()=>{if(Date.now()-sonYaz>2000){sonYaz=Date.now();gonder({tip:'yaziyor'})}};\nlet sonVeri=0;\nfunction baglan(){\nsonVeri=Date.now();if(kaynak)kaynak.close();\nkaynak=new EventSource('/olaylar?'+new URLSearchParams({oda,ad,anahtar:kimlik,sifre:$('sifre').value}));\nkaynak.onmessage=e=>{\nconst m=JSON.parse(e.data);sonVeri=Date.now();\nif(m.tip==='baska'){kaynak.close();sonVeri=Infinity;$('baslik').textContent='Başka sekmede açık'}\nif(m.tip==='hata'){kaynak.close();sakla('oda','');alert(m.neden);location.href='/'}\nif(m.tip==='giris'){ben=m.ben;$('sohbet').textContent='';m.mesajlar.forEach(yaz);if(sakla('foto'))gonder({tip:'foto',foto:sakla('foto')})}\nif(m.tip==='mesaj'){yaz(m.m);$('durum').textContent=yanit?$('durum').textContent:''}\nif(m.tip==='emoji')ucur(m.e);\nif(m.tip==='yaziyor'&&m.id!==ben&&!yanit){$('durum').textContent=m.ad+' yazıyor…';clearTimeout(yaziT);yaziT=setTimeout(()=>{if(!yanit)$('durum').textContent=''},2500)}\nif(m.tip==='kisiler'){sahip=m.sahip;kisiler=m.kisiler;sira=m.sira;gecmis=m.gecmis;$('baslik').textContent='Oda: '+oda;$('sayi').textContent='👥 '+kisiler.length;document.querySelectorAll('.a').forEach(avatar);ciz()}\nif((m.tip==='giris'||m.tip==='video')&&m.video){durum=m.video;an=Date.now();ambiyans();if(m.kim!==ben)uygula()}\n}}\nfunction gir(){\nad=$('ad').value.trim()||'Misafir';oda=$('kod').value.trim()||Math.random().toString(36).slice(2,8);\nsakla('ad',ad);sakla('sifre',$('sifre').value);sakla('oda',oda);history.replaceState(null,'','?oda='+encodeURIComponent(oda));\n$('giris').style.display='none';$('oda').style.display='flex';baglan()}\nwindow.onYouTubeIframeAPIReady=()=>{oynatici=new YT.Player('oynatici',{playerVars:{playsinline:1,rel:0},events:{onReady:()=>{hazir=true;uygula()},onStateChange:degisti}})};\n$('gir').onclick=gir;$('esitle').onclick=uygula;\n$('sayi').onclick=()=>{panel=panel==='kisi'?'':'kisi';ciz()};\n$('cik').onclick=()=>{sakla('oda','');location.href='/'};\n$('davet').onclick=()=>{if(navigator.share)navigator.share({url:location.href}).catch(()=>{});else prompt('Linki kopyala:',location.href)};\n$('linkf').onsubmit=e=>{e.preventDefault();const b=$('link').value.match(/(?:v=|youtu\\.be\\/|shorts\\/|live\\/|embed\\/)([\\w-]{11})/);if(!b)return alert('Geçerli bir YouTube linki yapıştır.');ac(b[1]);$('link').value=''};\n$('msjf').onsubmit=async e=>{e.preventDefault();const yazi=$('msj').value;if(!yazi.trim())return;$('msj').value='';\nconst cevap=yanit;yanitla(null);const dene=async()=>{try{return(await gonder({tip:'mesaj',yazi,yanit:cevap})).ok}catch(x){return false}};\nif(!await dene()){baglan();await new Promise(t=>setTimeout(t,1500));if(await dene())return;$('msj').value=yazi;baglan();alert('Mesaj gitmedi, tekrar dene.')}};\nsetInterval(()=>{if(oda&&!document.hidden&&Date.now()-sonVeri>25000)baglan()},5000);\ndocument.addEventListener('visibilitychange',()=>{if(!oda)return;if(document.hidden)kaynak.close();else baglan()});\n$('yt').onclick=()=>{$('ara').style.display='flex';$('q').focus()};\n$('kapat').onclick=()=>$('ara').style.display='none';\n$('araf').onsubmit=async e=>{e.preventDefault();const q=$('q').value.trim(),k=$('sonuc');if(!q)return;$('q').blur();k.textContent='Aranıyor…';\ntry{const c=await fetch('/ara?q='+encodeURIComponent(q));if(!c.ok)throw 0;const l=await c.json();k.textContent=l.length?'':'Sonuç yok.';\nfor(const v of l){const b=el('button','s'),i=el('img',''),y=el('div','y');i.src='https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg';i.loading='lazy';\ny.append(el('div','',v.ad),el('small','',v.kanal+' · '+v.sure));b.append(i,y);b.onclick=()=>{$('ara').style.display='none';ac(v.id,v.ad)};k.append(b)}}\ncatch(x){k.textContent='Arama şu an çalışmadı. Linki yapıştırarak açabilirsin.'}};\nconst yaziGonder=$('msjf').onsubmit;let sesGidiyor=false;\n$('msjf').onsubmit=async e=>{\nif(!taslak){if(kayit){e.preventDefault();kaydi();return}return yaziGonder(e)}\ne.preventDefault();if(sesGidiyor)return;sesGidiyor=true;const t=taslak;$('durum').textContent='Ses gönderiliyor…';\nlet ok=false;try{ok=(await gonder({tip:'ses',ses:'data:'+t.tur+';base64,'+await veriye(t.blob)})).ok}catch(x){}\nsesGidiyor=false;$('durum').textContent='';if(ok){if(taslak===t)taslakSil()}else alert('Ses gitmedi, tekrar ➤ bas.')};\nconst davetli=new URLSearchParams(location.search).get('oda');\n$('ad').value=sakla('ad');$('sifre').value=sakla('sifre');$('kod').value=davetli||sakla('oda');\nif($('ad').value&&$('kod').value)gir();\n</script></body></html>\n";
const odalar = new Map();
const yolla = (res, v) => { if (!res.writableEnded) res.write(`data: ${JSON.stringify(v)}\n\n`); };
const herkese = (o, v) => o.bag.forEach(res => yolla(res, v));
const guncel = v => v && { id: v.id, oynat: v.oynat, t: v.t + (v.oynat ? (Date.now() - v.an) / 1000 : 0) };
const liste = o => herkese(o, { tip: 'kisiler', sahip: o.sahip, sira: o.sira, gecmis: o.gecmis, kisiler: [...o.kisi].map(([id, k]) => ({ id, ad: k.ad, foto: k.foto, yardimci: o.yardimci.has(id), uzakta: !o.bag.has(id) })) });
const kimden = a => require('crypto').createHash('sha256').update(String(a)).digest('hex').slice(0, 10);
const oynat = (o, v) => { o.video = { id: v, oynat: true, t: 0, an: Date.now() }; herkese(o, { tip: 'video', video: guncel(o.video) }); };
const ekle = (o, m) => { o.mesajlar = [...o.mesajlar, m].slice(-60); herkese(o, { tip: 'mesaj', m }); };

async function kaydet(o, v, baslik) {
  const k = { v, baslik: String(baslik || 'Video').slice(0, 80) };
  o.gecmis = [k, ...o.gecmis.filter(x => x.v !== v)].slice(0, 20);
  liste(o);
  if (baslik) return;
  try {
    const c = await fetch('https://www.youtube.com/oembed?format=json&url=https://youtu.be/' + v, { signal: AbortSignal.timeout(8000) });
    if (c.ok) { k.baslik = String((await c.json()).title).slice(0, 80); liste(o); }
  } catch {}
}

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
    const kod = q('oda'), sifre = q('sifre'), ad = q('ad') || 'Misafir', anahtar = q('anahtar');
    if (!kod || !anahtar) return res.writeHead(400).end();
    const id = kimden(anahtar);
    if (!odalar.has(kod)) odalar.set(kod, { bag: new Map(), kisi: new Map(), yasak: new Set(), gecmis: [], yardimci: new Set(), resim: new Map(), sira: [], sifre, kurucu: id, sahip: id, video: null, mesajlar: [] });
    const o = odalar.get(kod);
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
    const neden = o.yasak.has(id) ? 'Oda sahibi seni bu odadan çıkardı.' : o.sifre !== sifre ? 'Oda şifresi yanlış.' : '';
    if (neden) { yolla(res, { tip: 'hata', neden }); return res.end(); }
    const eski = o.bag.get(id);
    if (eski) { yolla(eski, { tip: 'baska' }); eski.end(); }
    o.bag.set(id, res);
    const onceki = o.kisi.get(id);
    clearTimeout(onceki?.sil);
    o.kisi.set(id, { ad, foto: onceki?.foto });
    if (id === o.kurucu) o.sahip = id;
    yolla(res, { tip: 'giris', ben: id, video: guncel(o.video), mesajlar: o.mesajlar });
    if (!onceki) ekle(o, { yazi: ad + ' katıldı' });
    liste(o);
    const nabiz = setInterval(() => yolla(res, { tip: 'nabiz' }), 10000);
    req.on('close', () => {
      clearInterval(nabiz);
      if (o.bag.get(id) !== res) return;
      o.bag.delete(id);
      liste(o);
      o.kisi.get(id).sil = setTimeout(() => {
        o.kisi.delete(id);
        if (o.sahip === id) o.sahip = o.kisi.keys().next().value || o.kurucu;
        ekle(o, { yazi: ad + ' ayrıldı' });
        liste(o);
        if (!o.kisi.size) setTimeout(() => { if (!o.kisi.size && odalar.get(kod) === o) odalar.delete(kod); }, 600000);
      }, 90000);
    });
    return;
  }
  if (url.pathname === '/resim') {
    const r = odalar.get(q('oda'))?.resim.get(q('id'));
    if (!r) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': r.tur || 'image/jpeg', 'Cache-Control': 'max-age=86400' });
    return res.end(r);
  }
  if (url.pathname === '/ara') {
    ara((url.searchParams.get('q') || '').slice(0, 80)).then(
      l => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(l)); },
      () => res.writeHead(502).end());
    return;
  }
  if (url.pathname === '/gonder' && req.method === 'POST') {
    let g = '';
    req.on('data', p => { g += p; if (g.length > 1500000) req.destroy(); });
    req.on('end', () => {
      try {
        const m = JSON.parse(g), o = odalar.get(m.oda), id = kimden(m.anahtar), k = o && o.kisi.get(id);
        if (!k) return res.writeHead(404).end();
        const sahip = id === o.sahip, yetkili = sahip || o.yardimci.has(id), v = /^[\w-]{11}$/.test(m.v) && m.v, x = o.sira[m.i];
        if (m.tip === 'mesaj' && m.yazi) ekle(o, { id, ad: k.ad, yazi: String(m.yazi).slice(0, 300), an: Date.now(), yanit: m.yanit ? { ad: String(m.yanit.ad).slice(0, 20), yazi: String(m.yanit.yazi).slice(0, 80) } : undefined });
        else if (m.tip === 'emoji') herkese(o, { tip: 'emoji', e: String(m.e).slice(0, 4) });
        else if (m.tip === 'yaziyor') herkese(o, { tip: 'yaziyor', id, ad: k.ad });
        else if (m.tip === 'foto' && String(m.foto).length < 12000 && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(m.foto)) { if (k.foto !== m.foto) { k.foto = m.foto; liste(o); } }
        else if (m.tip === 'oner' && v && o.sira.length < 20) { o.sira.push({ v, ad: k.ad, baslik: String(m.baslik || 'Video').slice(0, 80), onay: false }); liste(o); }
        else if (m.tip === 'resim' && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(m.resim)) {
          const no = require('crypto').randomBytes(8).toString('hex');
          o.resim.set(no, Buffer.from(m.resim.split(',')[1], 'base64'));
          if (o.resim.size > 20) o.resim.delete(o.resim.keys().next().value);
          ekle(o, { id, ad: k.ad, yazi: '📷 Fotoğraf', resim: no, an: Date.now() });
        }
        else if (m.tip === 'ses' && /^data:audio\/(mp4|webm|ogg|aac|mpeg)(;codecs=[\w.,]+)?;base64,[A-Za-z0-9+\/=]+$/.test(m.ses)) {
          const no = require('crypto').randomBytes(8).toString('hex'), i = m.ses.indexOf(';base64,');
          const veri = Buffer.from(m.ses.slice(i + 8), 'base64');
          veri.tur = m.ses.slice(5, i);
          o.resim.set(no, veri);
          if (o.resim.size > 20) o.resim.delete(o.resim.keys().next().value);
          ekle(o, { id, ad: k.ad, yazi: '🎤 Sesli mesaj', ses: no, an: Date.now() });
        }
        else if (m.tip === 'ses') return res.writeHead(400).end();
        else if (!yetkili) return res.writeHead(403).end();
        else if (m.tip === 'yardimci' && sahip && o.kisi.has(m.kim)) { o.yardimci.delete(m.kim) || o.yardimci.add(m.kim); liste(o); }
        else if (m.tip === 'video' && v) {
          if (o.video?.id !== v) kaydet(o, v, m.baslik);
          o.video = { id: v, oynat: !!m.oynat, t: Number(m.t) || 0, an: Date.now() };
          herkese(o, { tip: 'video', video: guncel(o.video), kim: id });
        }
        else if (m.tip === 'onay' && x) { x.onay = true; liste(o); }
        else if (m.tip === 'sil' && x) { o.sira.splice(m.i, 1); liste(o); }
        else if (m.tip === 'sec' && x) { o.sira.splice(m.i, 1); oynat(o, x.v); kaydet(o, x.v, x.baslik); }
        else if (m.tip === 'siradaki') { const i = o.sira.findIndex(y => y.onay); if (i >= 0 && o.video?.id === m.v) { const y = o.sira.splice(i, 1)[0]; oynat(o, y.v); kaydet(o, y.v, y.baslik); } }
        else if (m.tip === 'cikar' && sahip && m.kim !== id && o.kisi.has(m.kim)) {
          const c = o.kisi.get(m.kim), baglanti = o.bag.get(m.kim);
          o.yasak.add(m.kim); o.yardimci.delete(m.kim); o.bag.delete(m.kim); clearTimeout(c.sil); o.kisi.delete(m.kim);
          if (baglanti) { yolla(baglanti, { tip: 'hata', neden: 'Oda sahibi seni çıkardı.' }); baglanti.end(); }
          ekle(o, { yazi: c.ad + ' odadan çıkarıldı' }); liste(o);
        }
        res.writeHead(204).end();
      } catch { res.writeHead(400).end(); }
    });
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(SAYFA);
}).listen(process.env.PORT || 3000);
