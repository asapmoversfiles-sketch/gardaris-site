// gardaris.com/early-access: sends the early access request to our own server (POST /hooks/gardaris/demo, flag GARDARIS_DEMO_FORM).
// The preview site opens this page with the visitor's choices as numbers in the hash (#k1t2n0); no personal data travels in the address.
'use strict';
(() => {
  const URL_ = 'https://app.gardaris.net/hooks/gardaris/demo', opened = Date.now(), $ = i => document.getElementById(i);
  const m = /^#k(\d)t(\d)n(\d)(p?)$/.exec(location.hash);
  const setI = (id, n) => { if (n + 1 < $(id).options.length) $(id).selectedIndex = n + 1; };
  if (m) {
    setI('kind', +m[1]); setI('trucks', +m[2]); setI('need', +m[3]);
    const got = [$('kind').value, $('trucks').value && 'Trucks: ' + $('trucks').value, $('need').value].filter(Boolean);
    if (got.length) { $('pre').textContent = 'We kept your choices. ' + got.join('. ') + '. You can change them below.'; $('pre').hidden = false; }
  }
  const big = () => { const b = $('trucks').selectedIndex > 3; $('eldl').hidden = !b; $('go').textContent = b ? 'Send a fleet request' : 'Request early access'; };
  $('trucks').addEventListener('change', big); big();
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const bad = (id, text) => { $(id).setAttribute('aria-invalid', 'true'); $('err').textContent = text; $(id).focus(); };
  const FAIL = 'It did not go through. Please try again in a minute, or write to hello@gardaris.com.';
  $('f').addEventListener('submit', async e => {
    e.preventDefault(); $('err').textContent = '';
    for (const i of ['name', 'company', 'email']) $(i).removeAttribute('aria-invalid');
    const v = i => $(i).value.trim();
    if (!v('name')) return bad('name', 'Please write your first name.');
    if (!v('company')) return bad('company', 'Please write a company name, or the name you plan to use.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) return bad('email', 'Please check the email address.');
    const note = ['EARLY ACCESS' + ($('trucks').selectedIndex > 3 ? ' (fleet)' : ''), v('kind') && 'Company type: ' + v('kind'), v('trucks') && 'Trucks: ' + v('trucks'), v('need') && 'Wants help with: ' + v('need'),
      !$('eldl').hidden && v('eld') ? 'ELD: ' + v('eld') : '', 'Write in: ' + $('lang').value, v('more') ? 'Comment: ' + v('more') : ''].filter(Boolean).join(' · ');
    const body = new URLSearchParams({ name: v('name'), company: v('company'), email: v('email'), phone: v('phone'), note, lang: $('lang').selectedIndex === 1 ? 'es' : 'en', website: $('website').value });
    const label = $('go').textContent; $('go').disabled = true; $('go').textContent = 'Sending';
    try {
      const left = 2700 - (Date.now() - opened); if (left > 0) await wait(left);   // the server drops anything faster than 2.5 s as a bot
      body.set('t', String(Date.now() - opened));
      const c = new AbortController(), k = setTimeout(() => c.abort(), 15000);
      const r = await fetch(URL_, { method: 'POST', body, signal: c.signal, credentials: 'omit' }); clearTimeout(k);
      const j = await r.json().catch(() => ({}));
      if (r.status === 429) throw new Error('Too many requests from this network. Please try again in an hour, or write to hello@gardaris.com.');
      if (r.status === 400 && j.error === 'bad_email') { $('go').disabled = false; $('go').textContent = label; return bad('email', 'Please check the email address.'); }
      if (!r.ok || !j.ok) throw new Error(FAIL);
      const d = document.createElement('div'), h = document.createElement('h2'), a = document.createElement('p'), b = document.createElement('p');
      d.className = 'done'; h.tabIndex = -1; h.textContent = 'Thank you, ' + v('name') + '. We have your request.';
      a.textContent = 'We will write to ' + v('email') + ' when a part that fits your company opens.'; b.textContent = 'Something to add? Write to hello@gardaris.com.';
      d.append(h, a, b); $('box').replaceChildren(d); h.focus();
    } catch (x) { $('err').textContent = /^Too many/.test(x.message) ? x.message : FAIL; $('go').disabled = false; $('go').textContent = label; }
  });
})();
