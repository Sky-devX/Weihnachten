(() => {
  const data = window.WUNSCHLISTE;
  const wishes = Array.isArray(data?.wuensche) ? data.wuensche : [];
  document.title = data.titel || 'Meine Weihnachtswünsche';
  document.querySelector('#title').textContent = data.titel || 'Meine Weihnachtswünsche';
  document.querySelector('#subtitle').textContent = data.untertitel || '';
  const grid = document.querySelector('#grid'), filters = document.querySelector('#filters');
  const categories = ['Alle', ...new Set(wishes.map(w => w.kategorie || 'Sonstiges'))];
  let active = 'Alle';
  function render() {
    filters.replaceChildren();
    categories.forEach(category => { const button = document.createElement('button'); button.type = 'button'; button.textContent = category; button.className = category === active ? 'active' : ''; button.setAttribute('aria-pressed', String(category === active)); button.addEventListener('click', () => { active = category; render(); }); filters.append(button); });
    const shown = wishes.filter(w => active === 'Alle' || (w.kategorie || 'Sonstiges') === active);
    document.querySelector('#count').textContent = `${shown.length} ${shown.length === 1 ? 'Wunsch' : 'Wünsche'}`;
    document.querySelector('#empty').hidden = shown.length > 0;
    grid.replaceChildren();
    shown.forEach((wish, index) => {
      const card = document.createElement('article'); card.className = 'card';
      const top = document.createElement('div'); top.className = 'card-top';
      const photo = document.createElement('img'); photo.className = 'card-image'; photo.alt = wish.name || 'Produktbild'; photo.loading = 'lazy';
      const fallback = document.createElement('span'); fallback.className = 'image-fallback'; fallback.textContent = 'Bild derzeit nicht verfügbar'; fallback.hidden = true;
      photo.addEventListener('error', () => { photo.hidden = true; fallback.hidden = false; });
      if (wish.bild) photo.src = wish.bild; else { photo.hidden = true; fallback.hidden = false; }
      const category = document.createElement('span'); category.className = 'category'; category.textContent = wish.kategorie || 'Sonstiges'; top.append(photo, fallback, category);
      const body = document.createElement('div'); body.className = 'card-body';
      const label = document.createElement('p'); label.className = 'card-label'; label.textContent = 'EIN WUNSCH FÜR DICH';
      const name = document.createElement('h3'); name.textContent = wish.name || 'Wunsch';
      const note = document.createElement('p'); note.className = 'note'; note.textContent = wish.notiz || 'Eine kleine Idee für eine große Freude.';
      const bottom = document.createElement('div'); bottom.className = 'card-bottom';
      const price = document.createElement('strong'); price.textContent = typeof wish.preis === 'number' ? new Intl.NumberFormat('de-AT', {style:'currency',currency:'EUR'}).format(wish.preis) : 'Preis auf Anfrage'; bottom.append(price);
      try { const url = new URL(wish.link); if (['https:', 'http:'].includes(url.protocol)) { const link = document.createElement('a'); link.href = url.href; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'Ansehen'; bottom.append(link); } } catch (_) {}
      body.append(label,name,note,bottom); card.append(top,body); grid.append(card);
    });
  }
  render();
  const lights = document.querySelector('.tree-lights');
  lights.addEventListener('click', () => {
    const on = lights.getAttribute('aria-pressed') !== 'true';
    lights.setAttribute('aria-pressed', String(on));
    lights.setAttribute('aria-label', on ? 'Lichterkette ausschalten' : 'Lichterkette einschalten');
  });
  const snow = document.querySelector('.snow'), toggle = document.querySelector('#snow-toggle');
  for(let i=0;i<32;i++){ const flake=document.createElement('i'); flake.textContent=i%3===0?'✳':'•'; flake.style.left=`${Math.random()*100}%`; flake.style.animationDuration=`${10+Math.random()*16}s`; flake.style.animationDelay=`${-Math.random()*25}s`; flake.style.opacity=String(.25+Math.random()*.55); flake.style.fontSize=`${7+Math.random()*9}px`; snow.append(flake); }
  toggle.addEventListener('click',()=>{const on=toggle.getAttribute('aria-pressed')==='true'; toggle.setAttribute('aria-pressed',String(!on)); toggle.textContent=on?'❄ Schnee aus':'❄ Schnee an'; snow.hidden=on;});
})();
