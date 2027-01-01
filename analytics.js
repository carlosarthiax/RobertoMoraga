// Public site only. Basic Consent Mode: load no third-party tag until opt-in.
(() => {
  'use strict';
  const site = {"key":"moraga","name":"Roberto Moraga","domain":"robertomoraga.com","id":"G-15FQ3V6EB0","accent":"#1e3642","policy":"/cookies/","pixel":"1699340588420053"};
  const id = site.id;
  const path = location.pathname.toLowerCase();
  if (![site.domain, 'www.' + site.domain].includes(location.hostname) ||
      /^\/(?:backoffice|panel-|portal-inversores|inversores|admin|login|api\/)/.test(path) ||
      document.body.matches('.investor-page,.backoffice-page') ||
      document.getElementById('site-preferences') ||
      navigator.webdriver || /headlesschrome|lighthouse|googlebot|bingbot|facebookexternalhit|crawler|spider/i.test(navigator.userAgent)) return;
  const en = document.documentElement.lang.startsWith('en');
  const msg = (es, english) => en ? english : es;
  const key = site.key + '_preferences_v3';
  const age = 180 * 86400;
  const off = {analytics:false, signals:false, meta:false};
  const normalize = v => ({
    analytics:v.analytics === true,
    signals:v.analytics === true && v.signals === true,
    meta:!!site.pixel && v.meta === true
  });
  const read = () => {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      if (v && typeof v.analytics === 'boolean' && Number.isFinite(v.at) &&
          v.at <= Date.now() && Date.now() - v.at < age * 1000) return normalize(v);
    } catch {}
    return null;
  };
  const saved = read();
  let active = saved || off;
  let loaded = false;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  const mode = v => ({
    analytics_storage:v.analytics ? 'granted':'denied',
    ad_storage:v.signals ? 'granted':'denied',
    ad_user_data:v.signals ? 'granted':'denied',
    ad_personalization:'denied'
  });
  gtag('consent','default',mode(off));
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'allow_ad_personalization_signals', false);
  function cleanPage() {
    const u = new URL(location.pathname, location.origin);
    for (const [k,v] of new URLSearchParams(location.search)) {
      if (/^utm_(source|medium|campaign|id|content|term)$/.test(k) &&
          /^[\p{L}\d _.-]{1,100}$/u.test(v) && !/\d{9,}/.test(v)) u.searchParams.set(k,v);
    }
    return u.href;
  }
  function referrer() {
    try {
      const u = new URL(document.referrer);
      return u.origin === location.origin ? u.origin + u.pathname : u.origin + '/';
    } catch { return ''; }
  }
  function script(src) {
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'origin';
    tag.src = src;
    document.head.appendChild(tag);
  }
  function emit(name, params = {}) {
    if (loaded && active.analytics) gtag('event',name,{...params,send_to:id});
  }
  function start() {
    gtag('consent','update',mode(active));
    if (active.analytics && !loaded && /^G-[A-Z0-9]+$/.test(id)) {
      loaded = true;
      const config = {
        allow_google_signals:active.signals,
        allow_ad_personalization_signals:false,
        cookie_prefix:site.key,
        cookie_expires:age, cookie_update:false,
        page_location:cleanPage(), page_referrer:referrer(),
        send_page_view:true
      };
      gtag('set', config);
      gtag('js', new Date());
      gtag('config',id,config);
      script('https://www.googletagmanager.com/gtag/js?id=' + id);
      measure();
    }
    if (active.meta && !window.fbq) {
      const pixel = window.fbq = window._fbq = function() {
        if (pixel.callMethod) pixel.callMethod.apply(pixel, arguments);
        else pixel.queue.push(arguments);
      };
      pixel.push = pixel;
      pixel.loaded = true;
      pixel.version = '2.0';
      pixel.queue = [];
      pixel('set','autoConfig',false,site.pixel);
      pixel('init',site.pixel);
      pixel('track','PageView');
      script('https://connect.facebook.net/en_US/fbevents.js');
    }
  }
  // Remove only this site's identifiers. Atlas and the main site share a host.
  function clearCookies(google, meta) {
    try {
      for (const entry of document.cookie.split(';')) {
        const name = entry.trim().split('=')[0];
        const ours = name.startsWith(site.key + '_') || name === '_ga_' + id.slice(2) ||
          ((site.key === 'samadi' || site.key === 'moraga') && /^(_ga($|_)|_gid$|_gcl_)/.test(name));
        if (!(google && ours) && !(meta && site.pixel && /^_fb[pc]$/.test(name))) continue;
        for (const d of ['', '; Domain=' + location.hostname, '; Domain=' + site.domain]) {
          document.cookie = name + '=; Path=/; Max-Age=0; SameSite=Lax' + d;
        }
      }
    } catch {}
  }
  function choose(pref, persist = true) {
    const previous = active;
    active = normalize(pref);
    if (persist) {
      try { localStorage.setItem(key,JSON.stringify({...active,at:Date.now()})); } catch {}
    }
    panel.hidden = true;
    settings.hidden = false;
    const stopGoogle = previous.analytics && !active.analytics;
    const stopMeta = previous.meta && !active.meta;
    if (stopGoogle) window['ga-disable-' + id] = true;
    if (stopMeta && window.fbq) window.fbq('consent','revoke');
    if (!active.analytics || !active.meta) clearCookies(!active.analytics,!active.meta);
    if (stopGoogle || stopMeta || (previous.analytics && previous.signals !== active.signals)) {
      gtag('consent','update',mode(active));
      gtag('set','allow_google_signals',active.signals);
      // Unload all vendor listeners, including automatic measurement.
      location.reload();
      return;
    }
    start();
  }
  window.addEventListener('storage',e => {
    if (e.key !== key && e.key !== null) return;
    const next = read();
    choose(next || off,false);
    if (!next) open(false);
  });
  window.addEventListener('pageshow', e => {
    if (!e.persisted) return;
    const next = read();
    if (!next || JSON.stringify(next) !== JSON.stringify(active)) location.reload();
  });
  const host = document.createElement('div');
  host.id = 'site-preferences';
  document.body.appendChild(host);
  const root = host.attachShadow({mode:'open'});
  const more = msg('Política de cookies','Cookie policy');
  const label = msg('Preferencias de cookies','Cookie preferences');
  const metaText = site.pixel ? msg(' Meta Pixel mide las campañas que te traen aquí.',' Meta Pixel measures campaign performance.') : '';
  const c = msg('Configurar','Customize');
  root.innerHTML = `
    <style>
      :host{all:initial;color-scheme:light;--ink:${site.accent};font:14px/1.48 system-ui,sans-serif}
      *{box-sizing:border-box}
      [hidden]{display:none!important}
      section,#settings{position:fixed;z-index:2147483645;left:clamp(10px,2vw,24px);bottom:max(12px,env(safe-area-inset-bottom));box-shadow:0 6px 36px #07111c30;border:1px solid #d5dadf;background:white;color:#1a2934}
      section{padding:20px;width:min(460px,calc(100vw - 20px));border-radius:16px;max-height:88vh;max-height:88dvh;overflow:auto;overscroll-behavior:contain}
      h2{color:var(--ink);font:700 17px/1.24 system-ui,sans-serif;margin:0}
      p{margin:8px 0;color:#384552}
      button,a{font:inherit;cursor:pointer;color:var(--ink);touch-action:manipulation}
      button{border:0}
      button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #287bd3;outline-offset:3px}
      a,#custom{text-underline-offset:3px;text-decoration:underline;font-weight:600}
      #custom{background:none;padding:6px 0}
      .links,.actions{display:flex;align-items:center;gap:12px;justify-content:space-between}
      .actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
      .actions button,#save{background:var(--ink);color:white;min-height:44px;padding:10px 6px;border-radius:9px;font-weight:650;width:100%}
      .actions button:hover,#save:hover{opacity:.9}
      #settings{font-size:12px;font-weight:600;line-height:1;padding:10px 13px;border-radius:25px}
      #options{border-block:1px solid #d5dadf;margin:6px 0;padding:10px 0 14px}
      label{display:flex;gap:9px;align-items:flex-start;padding:7px 0;cursor:pointer}
      input{width:18px;height:18px;margin:2px 0;flex:none;accent-color:var(--ink)}
      #save{margin-top:7px}
      @media(max-width:540px){section{padding:15px;left:10px;font-size:13px}.actions{gap:7px}h2{font-size:16px}}
    </style>
    <button id="settings" hidden aria-label="${label}">Cookies</button>
    <section role="dialog" aria-labelledby="cookie-title" hidden>
      <h2 id="cookie-title">${site.name} · Cookies</h2>
      <p>${msg('Con tu permiso, usamos cookies propias y de Google Analytics para saber qué páginas visitas y qué te interesa. Google Signals permite obtener estadísticas de edad, sexo e intereses.','With your permission, we use our own and Google Analytics cookies to understand visits and engagement. Google Signals provides aggregate age, gender and interest reports.')}${metaText}</p>
      <div class="links"><a href="${site.policy}">${more}</a><button id="custom" aria-controls="options" aria-expanded="false">${c}</button></div>
      <div id="options" hidden>
        <div>${msg('Necesarias siempre activas. Puedes cambiar de opinión en «Cookies».','Essential storage is always on. You can change your choice under Cookies.')}</div>
        <label><input id="analytics" type="checkbox">${msg('Analítica de visitas y navegación (Google Analytics)','Site visits and engagement (Google Analytics)')}</label>
        <label><input id="signals" type="checkbox">${msg('Informes demográficos con Google Signals. Requiere analítica y permite a Google asociar visitas con tu cuenta mediante identificadores publicitarios.','Google Signals demographic reports. Requires analytics and lets Google associate visits with your account using advertising identifiers.')}</label>
        ${site.pixel ? '<label><input id="meta" type="checkbox">' + msg('Marketing y medición de campañas (Meta Pixel)','Marketing and campaign measurement (Meta Pixel)') + '</label>' : ''}
        <button id="save">${msg('Guardar selección','Save choices')}</button>
      </div>
      <div class="actions"><button id="accept">${msg('Aceptar todo','Accept all')}</button><button id="reject">${msg('Rechazar todo','Reject all')}</button></div>
    </section>`;
  const get = selector => root.querySelector(selector);
  const panel = get('section'), settings = get('#settings'), custom = get('#custom');
  const options = get('#options'), analytics = get('#analytics'), signals = get('#signals'), meta = get('#meta');
  function expand(value) {
    options.hidden = !value;
    custom.setAttribute('aria-expanded', String(value));
    custom.textContent = value ? msg('Ocultar opciones','Hide options') : c;
  }
  function open(details) {
    analytics.checked = active.analytics;
    signals.checked = active.signals;
    if (meta) meta.checked = active.meta;
    expand(details);
    panel.hidden = false;
    settings.hidden = true;
    if (details) custom.focus();
  }
  analytics.onchange = () => { if (!analytics.checked) signals.checked = false; };
  signals.onchange = () => { if (signals.checked) analytics.checked = true; };
  custom.onclick = () => expand(options.hidden);
  settings.onclick = () => open(true);
  get('#reject').onclick = () => choose(off);
  get('#accept').onclick = () => choose({analytics:true,signals:true,meta:true});
  get('#save').onclick = () => choose({analytics:analytics.checked, signals:signals.checked, meta:meta?.checked});
  document.getElementById('prefs')?.addEventListener('click',e => {e.preventDefault();open(true);});
  if (!saved) open(false);
  else { settings.hidden = false; start(); }

  function measure() {
    // Events contain only fixed actions, section identifiers and public catalogue keys.
    const reached = new Set();
    function once(event,params={}) {
      if (reached.has(event)) return;
      reached.add(event);
      emit(event,params);
    }
    function depth() {
      const height = document.documentElement.scrollHeight;
      if (height <= innerHeight || scrollY < 1) return;
      const percent = 100 * (scrollY + innerHeight) / height;
      for (const n of [25,50,75]) if (percent >= n) once('scroll_' + n,{percent_scrolled:n});
      // GA4 enhanced measurement handles 90%.
    }
    let pending = false;
    addEventListener('scroll', () => {
      if (!pending) {
        pending = true;
        requestAnimationFrame(() => { pending = false; depth(); });
      }
    }, {passive:true});
    if ('IntersectionObserver' in window) {
      const seen = new Set();
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          observer.unobserve(el);
          const section = el.id || 'hero';
          if (seen.has(section) || !/^[\w-]{1,60}$/.test(section)) continue;
          seen.add(section);
          emit('section_view',{section_name:section});
        }
      }, {rootMargin:'-10% 0px -25% 0px'});
      document.querySelectorAll('main section[id],main .hero,main .page-hero,main article.service-card[id]').forEach(el => observer.observe(el));
    }
    // Track the funnel without reading input values, link query strings or contact details.
    const leadForms = '#leadForm,#contactForm,form[data-contact-form],form[data-owner-contact-form],form[action="/api/experiment-leads"]';
    const startedForms = new WeakSet();
    document.addEventListener('focusin', e => {
      const field = e.target.closest?.('input,textarea,select');
      const form = field?.closest(leadForms);
      if (!form || startedForms.has(form)) return;
      startedForms.add(form);
      emit('lead_form_start');
    }, true);
    document.addEventListener('submit', e => {
      if (e.target.matches?.(leadForms)) emit('lead_form_submit');
    }, true);
    const contact = (method, origin = 'link', done) => {
      const extra = typeof done === 'function' ? {event_callback:done,event_timeout:350} : {};
      emit(method + '_click',{method,contact_origin:origin,...extra});
    };
    document.addEventListener('click', e => {
      const a = e.target.closest?.('a[href]');
      if (!a) {
        if (e.target.closest?.('[data-project-lightbox-index]')) emit('gallery_open');
        else if (e.target.closest?.('[data-project-viewer-index],[data-project-viewer-prev],[data-project-viewer-next],[data-project-lightbox-prev],[data-project-lightbox-next]')) once('gallery_browse');
        return;
      }
      let url;
      try { url = new URL(a.href, location.href); } catch { return; }
      if (/^(wa\.me|(?:api\.|web\.)?whatsapp\.com)$/.test(url.hostname) || url.protocol === 'whatsapp:' || (url.origin === location.origin && url.pathname.startsWith('/contacto-whatsapp/'))) contact('whatsapp');
      else if (url.protocol === 'mailto:') contact('email');
      else if (url.protocol === 'tel:') contact('phone');
      else if (url.origin === location.origin && (url.hash === '#contacto' || /^\/contacto\/?$/.test(url.pathname))) emit('contact_cta');
      else if (a.closest('.language-toggle')) emit('language_switch');
    }, true);
    document.addEventListener('play',e => {
      if (e.target.tagName === 'VIDEO' && !e.target.autoplay) once('video_play');
    }, true);
    document.addEventListener('lead-saved', () => emit('generate_lead',{method:'web'}));
    document.addEventListener('whatsapp-prepared', e => contact('whatsapp','form',e.detail?.done));
    document.addEventListener('keydown', e => {
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
          e.target.closest?.('[data-project-viewer],.project-lightbox')) once('gallery_browse');
    });
    document.addEventListener('project-open', () => emit('project_open'));
    document.addEventListener('project-browse', () => once('project_browse'));
    window.addEventListener('roberto-moraga-map-project-select', () => emit('project_map_select'));
    if (/^\/proyectos\/[\w-]+\/(?:index\.html)?$/.test(path)) {
      const slug = path.split('/')[2];
      emit('view_item',{items:[{item_id:slug,item_name:slug,item_category:'proyecto'}]});
    }
  }
})();
