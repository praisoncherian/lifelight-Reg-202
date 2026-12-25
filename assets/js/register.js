// Registration: two steps (1. details + up to 3 extra people, 2. Level 3 training or skip),
// sending to Google Sheets (config.js → sheetUrl), then one QR pass for the whole group.
(() => {
  const cfg = window.L12 || {};
  const MAX_EXTRA = 3;
  const FEE = Number(cfg.feePerPerson) || 0;
  const inr = n => '₹' + n.toLocaleString('en-IN');
  const F = document.getElementById('form'), pass = document.getElementById('pass'), st = document.getElementById('status');
  if (!F) return;

  if (cfg.registrationOpen === false) {
    F.innerHTML = '<h3 style="font-size:28px;margin-bottom:12px">Registration is closed</h3><p style="color:var(--soft);margin:0">For help, call <a href="tel:+919886652142">+91 98866 52142</a>.</p>';
    return;
  }

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const phoneOk = v => /^(\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, ''));
  const markEl = (el, bad) => el.closest('.f').classList.toggle('bad', bad);

  // ---------- Step 1: main person ----------
  const rules = {
    name: v => v.length > 1,
    phone: phoneOk,
    email: v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    gender: v => !!v, city: v => !!v, wing: v => !!v, role: v => !!v
  };
  for (const id in rules) $(id).addEventListener('blur', () => markEl($(id), !rules[id]($(id).value.trim())));

  // ---------- Step 1: extra people (up to 3) ----------
  const M = $('members'), addBtn = $('addM'), famBtn = $('addFam'), addRow = $('addRow');
  const REL = {
    family: ['Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Brother', 'Sister', 'Other family member'],
    other: ['Team member', 'Church member', 'Friend', 'Other']
  };
  const memberHtml = type => `
    <div class="member${type === 'family' ? ' fam' : ''}" data-type="${type}">
      <h4></h4>
      <button type="button" class="rm">Remove</button>
      <div class="row">
        <div class="f"><label>Full name</label><input data-k="name" autocomplete="off"><p class="err">Enter this person's name.</p></div>
        <div class="f"><label>Gender</label><select data-k="gender"><option value="">Select</option><option>Male</option><option>Female</option></select><p class="err">Select an option.</p></div>
      </div>
      <div class="row">
        <div class="f"><label>${type === 'family' ? 'Family relation' : 'Relation to you'}</label><select data-k="relation"><option value="">Select</option>${REL[type].map(r => `<option>${r}</option>`).join('')}</select><p class="err">Select an option.</p></div>
        <div class="f"><label>Phone <span class="opt">(optional)</span></label><input data-k="phone" type="tel" inputmode="tel"><p class="err">Enter a 10-digit phone number, or leave it empty.</p></div>
      </div>
      <div class="f"><label>Food preference</label><select data-k="food"><option>Vegetarian</option><option>Non-vegetarian</option></select></div>
    </div>`;
  const members = () => [...M.querySelectorAll('.member')];
  const renumber = () => {
    members().forEach((m, i) => {
      m.querySelector('h4').innerHTML = `Person ${i + 2}<span class="type">${m.dataset.type === 'family' ? 'Family member' : 'Other'}</span>`;
      m.querySelector('.rm').setAttribute('aria-label', `Remove person ${i + 2}`);
      m.querySelectorAll('[data-k]').forEach(el => {
        el.id = `m${i + 1}_${el.dataset.k}`;
        el.previousElementSibling.htmlFor = el.id;
      });
    });
    addRow.hidden = members().length >= MAX_EXTRA;
    renderFee();
  };
  const addMember = type => {
    if (members().length >= MAX_EXTRA) return;
    M.insertAdjacentHTML('beforeend', memberHtml(type));
    renumber();
    members().at(-1).querySelector('[data-k="name"]').focus();
  };
  famBtn.addEventListener('click', () => addMember('family'));
  addBtn.addEventListener('click', () => addMember('other'));
  M.addEventListener('click', e => {
    if (!e.target.classList.contains('rm')) return;
    e.target.closest('.member').remove(); renumber(); (addRow.hidden ? $('name') : famBtn).focus();
  });
  const memberRules = { name: v => v.length > 1, gender: v => !!v, relation: v => !!v, phone: v => !v || phoneOk(v) };
  const readMembers = () => members().map(m => {
    const o = {type: m.dataset.type === 'family' ? 'Family member' : 'Other'};
    m.querySelectorAll('[data-k]').forEach(el => o[el.dataset.k] = el.value.trim()); return o;
  });

  // ---------- Fee: ₹1,500 (config) for each person ----------
  const feeHtml = n => FEE ? `<div class="line"><span>Registration fee</span><span>${n} ${n > 1 ? 'people' : 'person'} × ${inr(FEE)}</span></div>
      <div class="tot"><span>Total</span><b>${inr(n * FEE)}</b></div>` : '';
  function renderFee() {
    const n = 1 + members().length;
    $('fee1').innerHTML = feeHtml(n);
    $('fee2').innerHTML = feeHtml(n);
  }

  // ---------- Step switching ----------
  const s1 = $('step1'), s2 = $('step2'), dots = F.querySelectorAll('.steps li');
  const goStep = n => {
    s1.hidden = n !== 1; s2.hidden = n !== 2;
    dots[0].className = n === 1 ? 'on' : 'done';
    dots[1].className = n === 2 ? 'on' : '';
    st.textContent = '';
    F.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const checkStep1 = () => {
    let first = null;
    for (const id in rules) { const bad = !rules[id]($(id).value.trim()); markEl($(id), bad); if (bad && !first) first = $(id); }
    members().forEach(m => m.querySelectorAll('[data-k]').forEach(el => {
      const r = memberRules[el.dataset.k]; if (!r) return;
      const bad = !r(el.value.trim()); markEl(el, bad); if (bad && !first) first = el;
    }));
    return first;
  };

  $('next').addEventListener('click', () => {
    const first = checkStep1();
    if (first) { st.textContent = 'Some details need attention. Check the highlighted fields.'; first.focus(); return; }
    buildL3List(); goStep(2);
  });
  $('back').addEventListener('click', () => goStep(1));

  // ---------- Step 2: Level 3 (choose people, or skip) ----------
  const l3who = $('l3who'), l3list = $('l3list');
  const people = () => [{name: $('name').value.trim(), you: true}, ...readMembers()];
  function buildL3List() {
    const keep = new Set([...l3list.querySelectorAll('input:checked')].map(i => i.value));
    l3list.innerHTML = people().map((p, i) =>
      `<label><input type="checkbox" name="l3p" value="${i}"${keep.has(String(i)) ? ' checked' : ''}>${esc(p.name)}${p.you ? ' (you)' : ''}</label>`).join('');
  }
  const l3yes = () => F.querySelector('input[name="level3"]:checked').value === 'Yes';
  const syncL3 = () => {
    l3who.hidden = !l3yes();
    if (!l3yes()) { $('l12').checked = false; markEl($('l12'), false); markEl(l3list, false); }
  };
  F.querySelectorAll('input[name="level3"]').forEach(r => r.addEventListener('change', syncL3));
  syncL3();
  // Clear a message as soon as it is fixed.
  l3list.addEventListener('change', () => { if (l3list.querySelector('input:checked')) markEl(l3list, false); });
  ['l12', 'ok'].forEach(id => $(id).addEventListener('change', () => { if ($(id).checked) markEl($(id), false); }));
  const recheck = e => {
    const el = e.target, f = el.closest('.f');
    if (!f || !f.classList.contains('bad')) return;
    const r = el.dataset.k ? memberRules[el.dataset.k] : rules[el.id];
    if (r && r(el.value.trim())) markEl(el, false);
    if (!F.querySelector('.bad')) st.textContent = '';
  };
  F.addEventListener('input', recheck);
  F.addEventListener('change', recheck);
  F.addEventListener('change', () => { if (!F.querySelector('.bad')) st.textContent = ''; });

  const newId = () => {
    const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = ''; for (const b of crypto.getRandomValues(new Uint8Array(5))) s += a[b % a.length];
    return (cfg.idPrefix || 'LL12-') + s;
  };

  F.addEventListener('submit', async e => {
    e.preventDefault();
    if (s2.hidden) { $('next').click(); return; }   // Enter pressed on step 1
    const back1 = checkStep1();
    if (back1) { goStep(1); st.textContent = 'Some details need attention. Check the highlighted fields.'; back1.focus(); return; }

    let first = null;
    const picked = [...l3list.querySelectorAll('input:checked')].map(i => +i.value);
    if (l3yes()) {
      const none = picked.length === 0; markEl(l3list, none); if (none) first = l3list.querySelector('input');
      const conf = $('l12').checked; markEl($('l12'), !conf); if (!conf && !first) first = $('l12');
    }
    const ok = $('ok').checked; markEl($('ok'), !ok); if (!ok && !first) first = $('ok');
    if (first) { st.textContent = 'Some details need attention. Check the highlighted fields.'; first.focus(); return; }
    st.textContent = '';

    // One flat record per registration for the sheet.
    const base = Object.fromEntries(new FormData(F));
    delete base.l3p;
    const extra = readMembers(), all = people();
    const l3idx = l3yes() ? picked : [];
    const foods = [base.food, ...extra.map(m => m.food)];
    const data = {
      id: newId(), registeredAt: new Date().toLocaleString('en-IN'),
      ...base,
      participantCount: 1 + extra.length,
      feePerPerson: FEE,
      totalAmount: (1 + extra.length) * FEE,
      level3: l3idx.length ? 'Yes' : 'No',
      level3Count: l3idx.length,
      level3Participants: l3idx.map(i => all[i].name).join(', '),
      vegCount: foods.filter(f => f === 'Vegetarian').length,
      nonVegCount: foods.filter(f => f === 'Non-vegetarian').length
    };
    for (let i = 0; i < MAX_EXTRA; i++) {
      const m = extra[i] || {};
      for (const k of ['type', 'name', 'gender', 'relation', 'phone', 'food']) data[`member${i + 2}_${k}`] = m[k] || '';
    }

    const btn = $('go'); btn.disabled = true; btn.textContent = 'Registering…';
    try {
      if (cfg.sheetUrl) await fetch(cfg.sheetUrl, {method: 'POST', mode: 'no-cors', body: new URLSearchParams(data)});
    } catch (err) {
      st.textContent = 'Registration could not be sent. Check your connection and try again.';
      btn.disabled = false; btn.textContent = 'Complete registration'; return;
    }
    btn.disabled = false; btn.textContent = 'Complete registration';
    showPass(data, all, new Set(l3idx));
  });

  function showPass(d, all, l3set) {
    $('pid').textContent = d.id;
    const q = $('qr'); q.innerHTML = '';
    if (window.QRCode) new QRCode(q, {text: d.id, width: 360, height: 360, correctLevel: QRCode.CorrectLevel.M});
    else { q.textContent = d.id; q.style.color = '#1b1450'; q.style.fontWeight = '700'; }
    const n = d.level3Count;
    const rows = [['Registered by', d.name], ['Wing', d.wing], ['People', d.participantCount], ['Attending', d.days],
                  ['Level 3 (16 July)', n ? `${n} ${n > 1 ? 'people' : 'person'}` : 'No'], ['Accommodation', d.stay]];
    $('pdl').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
    $('fee3').innerHTML = FEE ? feeHtml(d.participantCount) + '<small>Fee to be paid for this registration.</small>' : '';
    const list = all.map((p, i) => `<li>${esc(p.name)} <span>${i === 0 ? '· registered by' : '· ' + esc(p.relation)}${l3set.has(i) ? ' · Level 3' : ''}</span></li>`).join('');
    $('pmembers').innerHTML = `<h4>Everyone on this pass</h4><ol>${list}</ol>`;
    F.style.display = 'none'; pass.classList.add('on'); pass.focus();
  }

  $('copy').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText($('pid').textContent); e.target.textContent = 'Copied'; }
    catch { e.target.textContent = 'Copy not allowed here'; }
    setTimeout(() => e.target.textContent = 'Copy registration ID', 1800);
  });
  $('print').addEventListener('click', () => window.print());
  $('again').addEventListener('click', () => {
    F.reset(); M.innerHTML = ''; renumber(); l3list.innerHTML = ''; syncL3(); goStep(1);
    pass.classList.remove('on'); F.style.display = ''; $('name').focus();
  });

  renumber();
})();
