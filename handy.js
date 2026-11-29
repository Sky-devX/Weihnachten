(() => {
  const $ = s => document.querySelector(s), config = window.HANDY_INHALTE;
  const power = $('#power'), boot = $('#boot'), lock = $('#lock'), home = $('#home'), panel = $('#app-panel'), content = $('#app-content');
  const homeBar = $('#home-bar'), phone = $('#phone'), phoneStatus = $('#phone-status'), controls = $('#controls'), notifications = $('#notifications'); let pin = '', chatStep = 0, selected = -1, chatOpened = false, landscape = false, activeApp = '', headerTimer, photoNavigate = null;
  function resizePhone(){const width=landscape?780:390,height=landscape?430:780;const scale=Math.min(window.innerWidth*.92/width,window.innerHeight*(landscape?.76:.82)/height,2.2);phone.style.setProperty('--phone-scale',String(scale));}
  window.addEventListener('resize',resizePhone);resizePhone();
  const messages = [{ from: 'them', text: config.chatStart }];
  let abschlussStarted = false, abschlussDone = false;
  function startAbschluss() {
    if (abschlussStarted) return;
    abschlussStarted = true;
    const nachrichten = Array.isArray(config.abschluss) ? config.abschluss : [];
    function next(index) {
      if (index >= nachrichten.length) { abschlussDone = true; if (activeApp === 'messages' && !panel.hidden) chat(); return; }
      const item = nachrichten[index];
      const sekunden = Math.max(0, Number(item.wartezeit) || 0);
      setTimeout(() => {
        messages.push({ from: 'them', text: String(item.text || '') });
        if (activeApp === 'messages' && !panel.hidden) chat();
        next(index + 1);
      }, sekunden * 1000);
    }
    next(0);
  }
  power.addEventListener('click', () => { power.hidden = true; boot.hidden = false; setTimeout(() => { boot.hidden = true; lock.hidden = false; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1500); });
  const keypad = $('#keypad');
  ['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach(n => { const b = document.createElement('button'); b.type='button'; b.textContent=n; if (!n) { b.disabled=true; b.style.visibility='hidden'; } b.addEventListener('click', () => enter(n)); keypad.append(b); });
  function enter(n) { if(lock.hidden) return; if(n==='⌫') pin=pin.slice(0,-1); else if (/^\d$/.test(n) && pin.length<4) pin+=n; $('#pin-dots').textContent = Array.from({length:4},(_,i)=>i<pin.length?'●':'○').join(' '); $('#pin-error').textContent=''; if(pin.length===4) { if(pin===String(new Date().getFullYear())) { lock.hidden=true;home.hidden=false;homeBar.hidden=false;phoneStatus.hidden=false; } else { $('#pin-error').textContent='Das war noch nicht der richtige Code.'; pin=''; setTimeout(()=>{if(!pin) $('#pin-dots').textContent='○ ○ ○ ○';},400); } } }
  document.addEventListener('keydown', e => { if (!lock.hidden && (/^\d$/.test(e.key)||e.key==='Backspace')) enter(e.key==='Backspace'?'⌫':e.key); const viewer=$('.photo-viewer'); if(viewer && photoNavigate && (e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();photoNavigate(e.key==='ArrowRight'?1:-1);} if(e.key==='Escape') { if(viewer){viewer.remove();photoNavigate=null;} else if(!panel.hidden) goHome(); } });
  function updateTime(){$('#time').textContent = new Intl.DateTimeFormat('de-AT',{hour:'2-digit',minute:'2-digit'}).format(new Date());} updateTime();setInterval(updateTime,10000);
  function applyOrientation(){phone.classList.toggle('landscape',landscape);resizePhone();$('#rotate').textContent=landscape?'⤾   Hochformat':'⤾   Querformat';}
  function hideOverlays(){controls.hidden=true;notifications.hidden=true;}
  function goHome(){clearTimeout(headerTimer);hideOverlays();panel.hidden=true;home.hidden=false;content.replaceChildren();activeApp='';landscape=false;applyOrientation();}
  $('#back').addEventListener('click',goHome); homeBar.addEventListener('click',()=>{ if(!panel.hidden)goHome(); });
  document.querySelectorAll('[data-app]').forEach(button=>button.addEventListener('click',()=>openApp(button.dataset.app)));
  function element(tag, cls, text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;}
  function openApp(name){ hideOverlays();activeApp=name;landscape=name==='wishes';applyOrientation();home.hidden=true;panel.hidden=false;panel.classList.add('header-hidden');clearTimeout(headerTimer);content.replaceChildren(); $('#app-title').textContent=({wishes:'Wünsche',gallery:'Galerie',messages:'Nachrichten',mail:'Kontakt',calendar:'Vorfreude'})[name];
    if(name==='wishes'){const iframe=element('iframe','wishes-frame');iframe.title='Meine Weihnachtswünsche';iframe.src='wuensche.html';const expand=element('a','wishes-expand','↗');expand.href='wuensche.html?vollbild=1#wuensche';expand.target='_blank';expand.rel='noopener noreferrer';expand.setAttribute('aria-label','Wunschliste in einem neuen Browserfenster öffnen');expand.title='Wunschliste groß öffnen';content.append(iframe,expand);}
    if(name==='gallery') gallery();
    if(name==='messages'){ chatOpened=true;$('#badge').hidden=true;$('#status-dot').hidden=true; chat(); }
    if(name==='mail'){const wrap=element('div','app-copy');wrap.append(element('div','feature-icon','✉'),element('h2','','Schreib mir!'),element('p','','Bei Fragen oder wenn du einfach Hallo sagen möchtest, freue ich mich über eine Nachricht.'));const a=element('a','action','E-Mail schreiben');a.href='mailto:'+config.email+'?subject='+encodeURIComponent('Weihnachtliche Grüße');wrap.append(a,element('p','small-copy',config.email));content.append(wrap);}
    if(name==='calendar') renderCalendar();
  }
  function renderCalendar(){
    const now=new Date(),year=now.getFullYear(),today=Date.UTC(year,now.getMonth(),now.getDate()), christmasDay=Date.UTC(year,11,25);
    const christmasWeekday=new Date(christmasDay).getUTCDay(),fourthAdvent=christmasDay-(christmasWeekday||7)*86400000,firstAdvent=fourthAdvent-21*86400000;
    const lit=today>=firstAdvent&&today<=christmasDay?Math.min(4,1+Math.floor((today-firstAdvent)/(7*86400000))):0;
    let nextEve=Date.UTC(year,11,24);if(today>nextEve)nextEve=Date.UTC(year+1,11,24);const days=Math.round((nextEve-today)/86400000);
    const wrap=element('div','app-copy festive-countdown'), wreath=element('div','advent-wreath');wreath.setAttribute('role','img');wreath.setAttribute('aria-label',`${lit} von 4 Adventskerzen brennen`);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 320 220');svg.setAttribute('aria-hidden','true');
    const shape=(tag,attrs)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));svg.append(el);return el;};
    shape('ellipse',{cx:160,cy:155,rx:135,ry:51,fill:'#102f22',stroke:'#b59a5f','stroke-width':4});
    for(let i=0;i<40;i++){const angle=i*Math.PI*2/40,x=160+115*Math.cos(angle),y=155+37*Math.sin(angle);shape('ellipse',{cx:x,cy:y,rx:22,ry:9,fill:['#235f3f','#33794e','#478959','#1b583b'][i%4],transform:`rotate(${angle*180/Math.PI+35} ${x} ${y})`});}
    for(let i=0;i<14;i++){const a=i*Math.PI*2/14,x=160+112*Math.cos(a),y=155+35*Math.sin(a);shape('circle',{cx:x,cy:y,r:i%2?4:6,fill:i%2?'#dfb85f':'#b74339'});shape('circle',{cx:x-1,cy:y-2,r:1.5,fill:'#fff0ba'});}
    [69,126,183,240].forEach((x,i)=>{shape('rect',{x:x-17,y:83,width:34,height:69,rx:7,fill:'#f0ddbc'});shape('rect',{x:x+8,y:88,width:6,height:56,rx:3,fill:'#dbbf99',opacity:.45});shape('line',{x1:x,y1:83,x2:x,y2:75,stroke:'#493a31','stroke-width':3});if(i<lit){const glow=shape('ellipse',{cx:x,cy:65,rx:17,ry:22,fill:'#f4be4b',opacity:.23});glow.classList.add('candle-glow');const flame=shape('path',{d:`M ${x} 77 C ${x-12} 68, ${x-5} 55, ${x} 47 C ${x+4} 56, ${x+12} 68, ${x} 77 Z`,fill:'#ffc65c'});flame.classList.add('candle-flame');shape('ellipse',{cx:x,cy:70,rx:4,ry:7,fill:'#fff4bf'});}});
    wreath.append(svg);wrap.append(wreath,element('p','candle-count',lit===0?'Der Advent beginnt bald':`${lit} ${lit===1?'Kerze brennt':'Kerzen brennen'}`),element('p','overline','DIE VORFREUDE STEIGT'),element('h2','',days===0?'Heute ist Heiligabend!':`${days} Tage`),element('p','',days===0?'Ich wünsche dir einen zauberhaften Heiligabend.':'bis Heiligabend. Zeit für Lichter, Kekse und kleine Glücksmomente.'));content.replaceChildren(wrap);
  }
  let calendarDay=new Date().toDateString();setInterval(()=>{const day=new Date().toDateString();if(day!==calendarDay){calendarDay=day;if(activeApp==='calendar'&&!panel.hidden)renderCalendar();}},60000);
  function gallery(){const wrap=element('div','gallery');wrap.append(element('h2','','Deine Erinnerungen'),element('p','','Füge deine Lieblingsmomente hinzu. Die Bilder bleiben in diesem Browser gespeichert.'));const input=element('input');input.type='file';input.accept='image/*';input.multiple=true;input.hidden=true;const add=element('button','action','＋ Fotos hinzufügen');add.onclick=()=>input.click();wrap.append(input,add);const grid=element('div','photo-grid');wrap.append(grid);content.append(wrap);let photos=[];try{photos=JSON.parse(localStorage.getItem('weihnachten-fotos')||'[]')}catch{};
    function draw(){grid.replaceChildren();photos.forEach((src,i)=>{const item=element('div','photo-item'), btn=element('button','photo-button'), img=element('img');img.src=src;img.alt=`Foto ${i+1} öffnen`;btn.append(img);btn.onclick=()=>{let current=i;const view=element('div','photo-viewer'), close=element('button','viewer-close','✕'), full=element('img'), previous=element('button','viewer-prev','‹'), next=element('button','viewer-next','›'), counter=element('span','viewer-counter');close.setAttribute('aria-label','Foto schließen');previous.setAttribute('aria-label','Vorheriges Foto');next.setAttribute('aria-label','Nächstes Foto');close.onclick=()=>{view.remove();photoNavigate=null;btn.focus();};function show(){full.src=photos[current];full.alt=`Foto ${current+1} von ${photos.length}`;counter.textContent=`${current+1} / ${photos.length}`;previous.hidden=next.hidden=photos.length<2;}photoNavigate=step=>{current=(current+step+photos.length)%photos.length;show();};previous.onclick=()=>photoNavigate(-1);next.onclick=()=>photoNavigate(1);view.append(close,previous,full,next,counter);content.append(view);show();close.focus();};const del=element('button','photo-delete','×');del.setAttribute('aria-label',`Foto ${i+1} löschen`);del.onclick=()=>{photos.splice(i,1);save();draw();};item.append(btn,del);grid.append(item);});}
    function save(){try{localStorage.setItem('weihnachten-fotos',JSON.stringify(photos));return true}catch{alert('Der Speicher ist voll. Bitte kleinere oder weniger Bilder auswählen.');return false;}}
    input.onchange=async()=>{for(const file of input.files){if(!file.type.startsWith('image/'))continue;const src=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>resolve(null);r.readAsDataURL(file)});if(src){photos.push(src);if(!save()){photos.pop();break}}}input.value='';draw()};draw();}
  function chat(){content.replaceChildren();const wrap=element('div','chat');const intro=element('div','chat-person');intro.append(element('span','avatar','✳'),element('strong','',config.chatName));wrap.append(intro);const history=element('div','chat-history');messages.forEach(m=>history.append(element('div','bubble '+m.from,m.text)));wrap.append(history);const options=element('div','chat-options'), row=element('div','chat-compose'), chosen=element('div','chosen','Wähle eine Antwort …'), send=element('button','send','➤');send.disabled=true;send.setAttribute('aria-label','Antwort senden');const step=config.chat[chatStep];if(step){step.antworten.forEach((answer,i)=>{const b=element('button','option',answer);b.onclick=()=>{selected=i;chosen.textContent=answer;send.disabled=false;options.querySelectorAll('button').forEach((x,j)=>x.classList.toggle('selected',j===i));};options.append(b);});row.append(chosen,send);wrap.append(options,row);}else{if(abschlussDone)options.append(element('p','chat-end','✨ Ein zauberhaftes Weihnachtsfest!'));wrap.append(options);}send.onclick=()=>{if(selected<0)return;messages.push({from:'me',text:step.antworten[selected]},{from:'them',text:step.reaktionen[selected]||''});selected=-1;chatStep++;if(chatStep>=config.chat.length)startAbschluss();chat();};content.append(wrap);history.scrollTop=history.scrollHeight;}
  $('#controls-open').onclick=()=>{notifications.hidden=true;controls.hidden=false;};
  $('#notifications-open').onclick=()=>{controls.hidden=true;const list=$('#notification-list');list.replaceChildren();if(chatOpened){list.append(element('p','no-notifications','Keine neuen Mitteilungen'));}else{const notification=element('button','notification-card');notification.append(element('strong','',config.chatName),element('span','',config.chatStart));notification.onclick=()=>openApp('messages');list.append(notification);}notifications.hidden=false;};
  document.querySelectorAll('.close-overlay').forEach(b=>b.onclick=hideOverlays);
  $('#brightness').oninput=e=>$('#shade').style.opacity=String((100-Number(e.target.value))/125);
  $('#volume').oninput=e=>{document.documentElement.style.setProperty('--website-volume',Number(e.target.value)/100);};
  const soundTest=element('button','control-tile','♫   Klang abspielen');soundTest.onclick=()=>{const AudioEngine=window.AudioContext||window.webkitAudioContext;if(!AudioEngine)return;const context=new AudioEngine(), gain=context.createGain();gain.gain.setValueAtTime(Number($('#volume').value)/100*0.12,context.currentTime);gain.gain.exponentialRampToValueAtTime(0.001,context.currentTime+0.8);gain.connect(context.destination);[523.25,659.25,783.99].forEach((frequency,i)=>{const oscillator=context.createOscillator();oscillator.type='sine';oscillator.frequency.value=frequency;oscillator.connect(gain);oscillator.start(context.currentTime+i*.12);oscillator.stop(context.currentTime+.8);});setTimeout(()=>context.close(),1200);};$('#volume').closest('label').after(soundTest);
  $('#rotate').onclick=()=>{landscape=!landscape;applyOrientation();};
  $('#shutdown').onclick=()=>{clearTimeout(headerTimer);hideOverlays();panel.hidden=true;home.hidden=true;lock.hidden=true;boot.hidden=true;phoneStatus.hidden=true;homeBar.hidden=true;power.hidden=false;pin='';$('#pin-dots').textContent='○ ○ ○ ○';$('#pin-error').textContent='';activeApp='';landscape=false;applyOrientation();content.replaceChildren();};
  const snow=$('#ambient-snow');for(let i=0;i<28;i++){const f=element('i','','•');f.style.left=Math.random()*100+'%';f.style.animationDuration=(8+Math.random()*12)+'s';f.style.animationDelay=(-Math.random()*20)+'s';snow.append(f);}
})();
