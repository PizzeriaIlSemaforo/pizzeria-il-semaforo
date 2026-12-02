'use strict';
(() => {
  const toggle = document.querySelector('#menuToggle');
  const nav = document.querySelector('#mainNav');
  
  const lightbox = document.querySelector('#lightbox');
  const closeMenu = () => {
    nav?.classList.remove('is-open');
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-label', 'Apri il menù');
  };
  toggle?.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi il menù' : 'Apri il menù');
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('click', e => {
    if (!nav?.contains(e.target) && !toggle?.contains(e.target)) closeMenu();
  });
  document.querySelectorAll('[data-booking]').forEach(el => el.addEventListener('click', () => { closeMenu(); if (!document.querySelector('#prenota')) window.location.href='prenotazioni.html'; else document.querySelector('#prenota').scrollIntoView({behavior:'smooth'}); }));
  const prefix = 'images/';
  document.querySelectorAll('.gallery-photo').forEach(button => button.addEventListener('click', () => {
    const image = lightbox?.querySelector('img');
    if (!lightbox || !image) return;
    image.src = prefix + encodeURIComponent(button.dataset.image || '');
    image.alt = button.querySelector('img')?.alt || 'Foto della pizzeria';
    document.querySelector('#lightboxCaption').textContent = button.dataset.caption || '';
    lightbox.showModal();
  }));
  document.querySelector('[data-close-lightbox]')?.addEventListener('click', () => lightbox?.close());
  lightbox?.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });

  // Progressive form enhancement; the actual emails are sent only by the deployed Apps Script service.
  const form = document.querySelector('#emailBookingForm');
  const dateInput = document.querySelector('#guestDate');
  const toDateInput = (value) => [value.getFullYear(),String(value.getMonth()+1).padStart(2,'0'),String(value.getDate()).padStart(2,'0')].join('-');

  function initBookingCalendar(input) {
    const field=input.closest('.booking-email-field');
    if(!field)return;
    const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate());};
    const isOpen=d=>[0,4,5,6].includes(d.getDay());
    const dateLabel=d=>new Intl.DateTimeFormat('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d);
    let month=new Date(today().getFullYear(),today().getMonth(),1);
    const button=document.createElement('button');
    button.type='button';button.id='bookingDatePicker';button.className='booking-date-trigger';
    button.textContent='Seleziona una data disponibile';
    button.setAttribute('aria-controls','bookingDateCalendar');
    button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');
    const panel=document.createElement('div');
    panel.id='bookingDateCalendar';panel.className='booking-calendar';panel.hidden=true;
    // I click sulle frecce ricreano i pulsanti: non devono chiudere il calendario.
    panel.addEventListener('click', event => event.stopPropagation());
    panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Calendario prenotazioni');
    input.insertAdjacentElement('afterend',button);button.insertAdjacentElement('afterend',panel);
    field.querySelector('label[for="guestDate"]')?.setAttribute('for',button.id);
    input.type='hidden';input.required=false;input.tabIndex=-1;
    const close=(focus=false)=>{panel.hidden=true;button.setAttribute('aria-expanded','false');if(focus)button.focus();};
    const nav=(name,label,disabled,cb)=>{
      const b=document.createElement('button');b.type='button';b.className='booking-calendar-nav';
      b.textContent=label;b.disabled=disabled;b.setAttribute('aria-label',name);
      b.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        cb();
        // Ripristina il focus sul pulsante ricreato per navigare tra i mesi consecutivamente.
        const replacement=Array.from(panel.querySelectorAll('.booking-calendar-nav'))
          .find(el=>el.getAttribute('aria-label')===name&&!el.disabled);
        (replacement||panel.querySelector('.booking-calendar-nav:not(:disabled)'))?.focus();
      });
      return b;
    };
    function render(){
      const t=today(),first=new Date(t.getFullYear(),t.getMonth(),1);
      if(month<first)month=new Date(first);
      panel.replaceChildren();
      const header=document.createElement('div');header.className='booking-calendar-header';
      const title=document.createElement('strong');title.textContent=new Intl.DateTimeFormat('it-IT',{month:'long',year:'numeric'}).format(month);
      header.append(nav('Mese precedente','‹',month.getTime()===first.getTime(),()=>{month.setMonth(month.getMonth()-1);render();}),title,
        nav('Mese successivo','›',false,()=>{month.setMonth(month.getMonth()+1);render();}));
      panel.append(header);
      const grid=document.createElement('div');grid.className='booking-calendar-grid';
      for(const char of ['L','M','M','G','V','S','D']){
        const s=document.createElement('span');s.className='booking-calendar-weekday';s.textContent=char;grid.append(s);
      }
      for(let i=0;i<(month.getDay()+6)%7;i++){const s=document.createElement('span');s.setAttribute('aria-hidden','true');grid.append(s);}
      const total=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
      for(let day=1;day<=total;day++){
        const d=new Date(month.getFullYear(),month.getMonth(),day),val=toDateInput(d),open=isOpen(d)&&d>=t;
        const b=document.createElement('button');b.type='button';b.textContent=String(day);
        b.className='booking-calendar-day';b.disabled=!open;
        b.setAttribute('aria-label',dateLabel(d)+(open?', disponibile':', chiuso o trascorso'));
        if(val===input.value){b.classList.add('is-selected');b.setAttribute('aria-current','date');}
        if(open)b.addEventListener('click',()=>{input.value=val;input.dispatchEvent(new Event('change',{bubbles:true}));button.textContent=dateLabel(d);close(true);});
        grid.append(b);
      }
      panel.append(grid);
      const note=document.createElement('p');note.className='booking-calendar-note';
      note.textContent='Lun–Mer chiuso · Disponibile da giovedì a domenica';panel.append(note);
    }
    button.addEventListener('click',()=>{
      if(!panel.hidden){close();return;}
      if(input.value){const d=new Date(input.value+'T12:00:00');if(!Number.isNaN(d.getTime()))month=new Date(d.getFullYear(),d.getMonth(),1);}
      render();panel.hidden=false;button.setAttribute('aria-expanded','true');
      panel.querySelector('.is-selected:not(:disabled),.booking-calendar-day:not(:disabled)')?.focus();
    });
    document.addEventListener('click',e=>{if(!panel.hidden&&!panel.contains(e.target)&&e.target!==button)close();});
    document.addEventListener('keydown',e=>{if(!panel.hidden&&e.key==='Escape'){e.preventDefault();close(true);}});
  }

  if (dateInput){dateInput.min=toDateInput(new Date());initBookingCalendar(dateInput);}

  if (form) {
    const configUrl = (form.getAttribute('action') || '').trim();
    const isConfigured = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(configUrl);
    const status = document.querySelector('#bookingStatus');
    const button = form.querySelector('[type="submit"]');
    const peopleInput=form.elements.namedItem('guestPeople');
    const groupNotice=document.querySelector('#groupSizeNotice');
    const groupMessage='Per prenotazioni superiori a 10 persone chiamaci al 340 304 6310.';
    function validateGroup() {
      const over=Boolean(peopleInput?.value)&&Number(peopleInput.value)>10;
      if(groupNotice)groupNotice.hidden=!over;
      peopleInput?.setCustomValidity(over?groupMessage:'');
      return !over;
    }
    peopleInput?.addEventListener('input',validateGroup);
    peopleInput?.addEventListener('change',validateGroup);
    validateGroup();
    const showStatus = (message, error = false) => {
      if (!status) return;
      status.textContent = message;
      status.classList.toggle('is-error', error);
      status.hidden = false;
      status.scrollIntoView({block:'nearest',behavior:'smooth'});
    };
    form.addEventListener('submit', event => {
      if (status) status.hidden = true;
      if (!validateGroup()) {event.preventDefault();showStatus(groupMessage,true);peopleInput?.focus();return;}
      if (!form.reportValidity()) { event.preventDefault(); return; }
      const date = form.elements.namedItem('guestDate').value;
      const time = form.elements.namedItem('guestTime').value;
      if(!date){event.preventDefault();showStatus('Seleziona una data disponibile dal calendario.',true);document.querySelector('#bookingDatePicker')?.focus();return;}
      const weekday = new Date(date + 'T12:00:00').getDay();
      if (weekday >= 1 && weekday <= 3) { event.preventDefault(); showStatus('Siamo aperti dal giovedì alla domenica. Scegli uno di questi giorni.',true); return; }
      const now = new Date();
      if (date < toDateInput(now) || (date === toDateInput(now) && time <= [now.getHours(), now.getMinutes()].map(v => String(v).padStart(2,'0')).join(':'))) {
        event.preventDefault(); showStatus('Seleziona una data e un orario futuri.',true); return;
      }
      const name = form.elements.namedItem('guestName').value.trim();
      if (name.length < 3) {event.preventDefault(); showStatus('Inserisci nome e cognome.',true);return;}
      if (!isConfigured) {
        event.preventDefault();
        const dateNice = new Intl.DateTimeFormat('it-IT',{dateStyle:'full'}).format(new Date(`${date}T12:00:00`));
        showStatus('Il sistema di email automatiche è in attivazione. Non abbiamo ricevuto la tua prenotazione: per ora ti chiediamo di contattarci telefonicamente al +39 340 304 6310.',true);
        return;
      }
      if (button) { button.disabled = true; button.textContent = 'INVIO IN CORSO…'; }
      // This is a standard cross-site HTML POST, not fetch(): it works without CORS.
      // The browser navigates to the styled receipt page returned by Apps Script.
    });
  }
  const year = document.querySelector('#year'); if (year) year.textContent = String(new Date().getFullYear());
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => img.classList.add('photo-unavailable'));
  });
})();

// ===== NATALE — sole decorazioni, rimovibili da questo punto =====
(() => {
  'use strict';
  // Interruttore unico: false per disattivare tutte le decorazioni stagionali.
  const NATALE_ATTIVO = true;
  if (!NATALE_ATTIVO || document.querySelector('.festive-snow')) return;
  const hero = document.querySelector('.home-hero, .page-hero');
const star='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0l2 9 10 3-10 2-2 10-2-10L0 12l10-3z"/></svg>';
const ornaments=`<svg class="festive-ornaments" viewBox="0 0 173 155" fill="none" aria-hidden="true"><defs><radialGradient id="bauble" cx=".32" cy=".24" r=".82"><stop stop-color="#b96d63"/><stop offset=".44" stop-color="#913f3c"/><stop offset="1" stop-color="#4e2326"/></radialGradient><radialGradient id="goldball" cx=".30" cy=".24" r=".82"><stop stop-color="#ffe5ab"/><stop offset=".5" stop-color="#c6a05d"/><stop offset="1" stop-color="#77542b"/></radialGradient></defs><g stroke="#e7c68b" stroke-width=".9" opacity=".8"><path d="M22 0v58M87 0v93M149 0v43"/></g><g transform="translate(22 58)"><rect x="-3" y="-2" width="6" height="5" rx="1" fill="#d5bb86"/><path d="M0 4 5 17 19 17 8 26 12 40 0 31 -12 40 -8 26 -19 17 -5 17Z" fill="#d4b578" stroke="#f2d69f" stroke-width=".7"/><path d="M0 4v27l19-14M0 31l-19-14" stroke="#997443" stroke-width=".65"/></g><g transform="translate(87 93)"><rect x="-4" y="-3" width="8" height="7" rx="1" fill="#d9bb7e"/><circle cy="18" r="16" fill="url(#bauble)" stroke="#d5a77f" stroke-width=".55"/><path d="M-14 12Q0 24 14 12M-14 22Q0 35 14 22" stroke="#d5ba83" stroke-width=".8" opacity=".8"/><circle cx="-6" cy="10" r="2" fill="#fff" opacity=".22"/></g><g transform="translate(149 43)"><rect x="-3" y="-2" width="6" height="5" fill="#e3c995"/><circle cy="14" r="12" fill="url(#goldball)" stroke="#ebce91" stroke-width=".6"/><path d="M-11 13Q0 19 11 13" stroke="#f9e3b2" opacity=".7"/></g></svg>`;
const sprig=`<svg viewBox="0 0 72 30" fill="none" aria-hidden="true"><path d="M2 23Q29 19 69 5M18 20 34 29M31 16 42 3" stroke="#7a825e" stroke-width="1.2" stroke-linecap="round"/><g stroke="#526c50" stroke-width="1.35" stroke-linecap="round"><path d="m9 22 6-10m0 9 7-13m0 11 7-14m1 12 7-13m0 11 10-13m-5 12 12-10m-5 7 11-7m-39 16 9 6m-2-8 12 4m-5-7 12 3m-6-5 10 1m-5-3 11 1"/></g><g fill="#a14d46"><circle cx="29" cy="22" r="2.9"/><circle cx="35" cy="23" r="2.8"/><circle cx="33" cy="18" r="2.6"/></g><path fill="#bc9559" d="M60 17l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/></svg>`;
const divider=`<svg class="festive-divider" viewBox="0 0 170 26" fill="none" aria-hidden="true"><path d="M0 1H68M102 1h68" stroke="currentColor" opacity=".6"/><path d="M85 2v3M85 5l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="currentColor"/><circle cx="69" cy="7" r="1.2" fill="currentColor"/><circle cx="101" cy="7" r="1.2" fill="currentColor"/></svg>`;

  if (hero) {
  const layer = document.createElement('div');
  layer.className = 'semaforo-xmas-layer';
  layer.setAttribute('aria-hidden', 'true');

  const lights = document.createElement('div');
  lights.className = 'semaforo-xmas-lights';
  const colors = ['#ffe3ad', '#e8bc78', '#dca09a', '#ffe8be', '#a8c9a8'];
  for (let i = 0; i < 44; i++) {
    const light = document.createElement('span');
    light.className = 'semaforo-xmas-light';
    light.style.setProperty('--xmas-light', colors[i % colors.length]);
    lights.appendChild(light);
  }
  layer.appendChild(lights);

    hero.appendChild(layer);
    if (hero.classList.contains('home-hero')) hero.insertAdjacentHTML('beforeend', ornaments);
  }
  for (const el of document.querySelectorAll('.home-welcome .eyebrow,.home-offer .eyebrow')) {
    el.insertAdjacentHTML('beforeend','<span class="festive-emblem">'+sprig+'</span>');
  }
  for (const el of document.querySelectorAll('.home-welcome,.home-offer,.footer')) {
    el.insertAdjacentHTML('afterbegin',divider);
  }
  const footerBrand = document.querySelector('.footer-brand > div');
  if (footerBrand) footerBrand.insertAdjacentHTML('beforeend','<p class="festive-greeting">'+star+' <span>Buone feste dal Semaforo</span></p>');
  // Strati per sezione: i fiocchi non intercettano clic, link o moduli.
  let seed=21;
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  const layers = [];
  for (const el of document.querySelectorAll('main > section, .footer')) {
    const isHero = el === hero;
    const dark = isHero || el.matches('.detail-bar,.footer');
    const count = el.matches('.home-hero') ? 72 : isHero ? 42 : el.matches('.detail-bar') ? 14 : el.matches('.home-welcome') ? 55 : el.matches('.home-offer') ? 65 : el.matches('.footer') ? 24 : Math.max(20,Math.min(75,Math.round(el.offsetHeight/13)));
    if (getComputedStyle(el).position === 'static') el.classList.add('festive-host');
    const layer=document.createElement('div');
    layer.className='festive-snow'+(dark?'':' light');
    layer.setAttribute('aria-hidden','true');
    layer.style.setProperty('--distance',el.offsetHeight+12+'px');
    for(let i=0;i<count;i++){
      const f=document.createElement('i');f.className='festive-flake';
      f.style.setProperty('--left',rand()*100+'%');
      f.style.setProperty('--static',rand()*100+'%');
      f.style.setProperty('--size',(1.4+rand()*2.9)+'px');
      f.style.setProperty('--opacity',(.25+rand()*.45));
      const t=(10+rand()*13)*Math.max(1,el.offsetHeight/800);
      f.style.setProperty('--time',t+'s');f.style.setProperty('--delay',-rand()*t+'s');layer.append(f);
    }
    el.append(layer);layers.push(layer);
  }
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(entries=>{
      for(const entry of entries){const layer=entry.target.querySelector(':scope > .festive-snow');if(layer) layer.style.setProperty('--distance',entry.target.offsetHeight+12+'px');}
    });
    layers.forEach(layer=>resize.observe(layer.parentElement));
  }
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(entries=>{
      for(const entry of entries) entry.target.classList.toggle('festive-paused', !entry.isIntersecting);
    },{rootMargin:'100px'});
    layers.forEach(layer=>visibility.observe(layer));
  }
})();
// ===== FINE DECORAZIONI NATALIZIE =====
