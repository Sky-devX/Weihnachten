(() => {
  const data = window.WUNSCHLISTE;
  const wishes = Array.isArray(data?.wuensche) ? data.wuensche : [];
  document.title = data.titel || 'Meine Weihnachtswünsche';
  document.querySelector('#title').textContent = data.titel || 'Meine Weihnachtswünsche';
  document.querySelector('#subtitle').textContent = data.untertitel || '';
  const grid = document.querySelector('#grid'), filters = document.querySelector('#filters');
  const categories = ['Alle', ...new Set(wishes.map(w => w.kategorie || 'Sonstiges'))];
  const sort = document.createElement('select'); sort.className = 'wish-sort'; sort.setAttribute('aria-label', 'Wünsche sortieren');
  [['original','Reihenfolge'],['price-up','Preis aufsteigend'],['price-down','Preis absteigend'],['name','Name A–Z']].forEach(([value,label]) => { const option = document.createElement('option'); option.value = value; option.textContent = label; sort.append(option); });
  document.querySelector('.toolbar').append(sort); sort.addEventListener('change', () => render());
  let active = 'Alle';
  const dialog = document.createElement('dialog'); dialog.className = 'wish-dialog'; document.body.append(dialog);
  function showWish(wish) {
    dialog.replaceChildren();
    const close = document.createElement('button'); close.className = 'wish-dialog-close'; close.type = 'button'; close.setAttribute('aria-label', 'Details schließen'); close.textContent = '×'; close.addEventListener('click', () => dialog.close());
    const photoBox = document.createElement('div'); photoBox.className = 'wish-dialog-photo';
    const photo = document.createElement('img'); photo.alt = wish.name || 'Produktbild';
    const fallback = document.createElement('span'); fallback.textContent = 'Bild derzeit nicht verfügbar'; fallback.hidden = true;
    photo.addEventListener('error', () => { photo.hidden = true; fallback.hidden = false; });
    if (wish.bild) photo.src = wish.bild; else { photo.hidden = true; fallback.hidden = false; }
    photoBox.append(photo, fallback);
    const info = document.createElement('div'); info.className = 'wish-dialog-info';
    const category = document.createElement('p'); category.className = 'wish-dialog-category'; category.textContent = wish.kategorie || 'Wunsch';
    const title = document.createElement('h2'); title.id = 'wish-dialog-title'; title.textContent = wish.name || 'Wunsch'; dialog.setAttribute('aria-labelledby', title.id);
    const label = document.createElement('h3'); label.textContent = 'Warum dieser Wunsch?';
    const description = document.createElement('p'); description.className = 'wish-dialog-description'; description.textContent = wish.warum || 'Zu diesem Wunsch gibt es noch keine Beschreibung.';
    const price = document.createElement('strong'); price.className = 'wish-dialog-price'; price.textContent = typeof wish.preis === 'number' ? new Intl.NumberFormat('de-AT', {style:'currency',currency:'EUR'}).format(wish.preis) : 'Preis auf Anfrage';
    info.append(category,title,label,description);
    if (wish.notiz) { const note = document.createElement('p'); note.className = 'wish-dialog-note'; note.textContent = wish.notiz; info.append(note); }
    info.append(price);
    try { const url = new URL(wish.link); if (['https:', 'http:'].includes(url.protocol)) { const link = document.createElement('a'); link.className = 'wish-dialog-link'; link.href = url.href; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'Zur Seite'; info.append(link); } } catch (_) {}
    dialog.append(close, photoBox, info); dialog.showModal(); close.focus();
  }
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  function render() {
    filters.replaceChildren();
    categories.forEach(category => { const button = document.createElement('button'); button.type = 'button'; button.textContent = category; button.className = category === active ? 'active' : ''; button.setAttribute('aria-pressed', String(category === active)); button.addEventListener('click', () => { active = category; render(); }); filters.append(button); });
    const shown = wishes.filter(w => active === 'Alle' || (w.kategorie || 'Sonstiges') === active);
    if (sort.value === 'name') shown.sort((a,b) => (a.name || '').localeCompare(b.name || '', 'de'));
    if (sort.value === 'price-up') shown.sort((a,b) => (a.preis ?? Infinity) - (b.preis ?? Infinity));
    if (sort.value === 'price-down') shown.sort((a,b) => (b.preis ?? -Infinity) - (a.preis ?? -Infinity));
    document.querySelector('#count').textContent = `${shown.length} ${shown.length === 1 ? 'Wunsch' : 'Wünsche'}`;
    document.querySelector('#empty').hidden = shown.length > 0;
    grid.replaceChildren();
    shown.forEach((wish, index) => {
      const card = document.createElement('article'); card.className = 'card'; card.tabIndex = 0; card.setAttribute('role','button'); card.setAttribute('aria-label', `Details zu ${wish.name || 'Wunsch'} öffnen`);
      card.addEventListener('click', () => showWish(wish)); card.addEventListener('keydown', e => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); showWish(wish); } });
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
      const more = document.createElement('span'); more.className = 'card-more'; more.textContent = 'Details ansehen'; bottom.append(more);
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
