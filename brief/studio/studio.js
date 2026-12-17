/* Brief Studio: set up a client, share the link, read the PDF that comes back.
   Everything is kept in this browser only. */
{
const B = window.Brief, { esc, day, today, ROOM, TYPES, SCOPES, WHO, WHOLE, QS, STAGE, STAGESET } = B;
const $ = s => document.querySelector(s), app = $('#app'), KEY = 'avb-studio';
const plain = s => String(s).replace(/\*/g, '');
let DB = { me: { by: '', ph: '', msg: '' }, list: [] }, cur = null, tab = 'details', look = false, frame = null, live = false, openR = new Set(), openQ = new Set(), find = '', tip = 0, push = 0;

/* ---------- saved in this browser ---------- */
const out = () => ({ v: 1, me: DB.me, list: DB.list.map(p => ({ ...p, c: B.compact(p.c) })) });
const take = d => { const l = (d && Array.isArray(d.list) ? d.list : []).map(p => { const c = B.expand(p.c); if (!c) return null; const s = p.got && p.got.s; return { c, tel: B.str(p.tel, 20), made: +p.made || today(), shared: p.shared && typeof p.shared == 'object' ? { d: +p.shared.d || 0, k: String(p.shared.k || '') } : null, got: s && s.a && Array.isArray(s.hist) && s.hist.length ? { s, d: +p.got.d || today() } : null, page: /^https?:\/\/[^\s"'<>]+$/.test(p.page || '') ? p.page : '' }; }).filter(Boolean); const me = (d && d.me) || {}; return { me: { by: B.str(me.by, 60), ph: B.str(me.ph, 30), msg: B.str(me.msg, 1500) }, list: l }; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(out())); } catch (e) { toast('This browser could not save. Save a backup in Studio details.'); } };
try { DB = take(JSON.parse(localStorage.getItem(KEY))); } catch (e) { }
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tip); tip = setTimeout(() => e.classList.remove('on'), 3600); };
const ctx = p => B.make(p.c);
const key = c => { const o = B.compact(c); delete o.v; return JSON.stringify(o); };
const linkOf = p => p.page && p.shared && p.shared.k == key(p.c) ? p.page : B.link(p.c, p.got && p.got.s);
const touched = p => { p.c.v = Math.max(p.c.v + 1, B.minutes()); save(); show(); };
const nextJob = () => { const d = new Date(), pre = 'AIR ' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + '-', n = DB.list.map(p => (p.c.job.match(/-(\d+)\s*$/) || [])[1]).filter(Boolean).map(Number); return n.length ? pre + String(Math.max(...n) + 1).padStart(2, '0') : ''; };
const name = p => p.c.n || 'New client';

/* ---------- live preview ---------- */
const show = go => { if (go != null) push = go; clearTimeout(show.t); show.t = setTimeout(() => { if (frame && live && cur) { frame.contentWindow.postMessage({ brief: B.compact(cur.c), go: push || null }, location.origin); push = 0; } }, go != null ? 0 : 220); };
addEventListener('message', e => { if (e.origin == location.origin && frame && e.source == frame.contentWindow && e.data && e.data.briefReady) { live = true; show(tab == 'rooms' ? 'rooms' : 'start'); } });

/* ---------- clients ---------- */
const status = p => {
  const X = ctx(p);
  if (p.got) { const r = p.got.s.hist.length - 1, n = X.stages.filter(s => p.got.s.st[s.u]).length; return '<b class="ok">R' + r + ' received</b>, ' + day(p.got.d) + (X.stages.length ? '<br><span class="hint">' + n + ' of ' + X.stages.length + ' stages approved</span>' : '') + (p.shared && p.shared.k != key(p.c) ? '<br><span class="warn hint">Changed since. Send the new link.</span>' : ''); }
  if (p.shared) return '<b>Link sent</b>, ' + day(p.shared.d) + (p.shared.k != key(p.c) ? '<br><span class="warn hint">Changed since. Send the new link.</span>' : '<br><span class="hint">Waiting for their PDF</span>');
  return '<b>Not sent yet</b><br><span class="hint">Set up and share</span>';
};
const palette = p => { const a = p.got && p.got.s.a, x = a && a.pal != null && ctx(p).pals[a.pal]; return x ? '<div class="pal" title="' + esc(x.p[0]) + '">' + [1, 2, 3, 5, 6].map(i => '<u style="background:' + x.p[i] + '"></u>').join('') + '</div>' : '<div class="pal none" title="No colours yet"></div>'; };
const dropBox = () => '<div class="drop" data-drop><div><h3>Got a PDF back?</h3><span class="hint">Drop it here or choose it. The studio reads their answers, changes and approvals from it.</span></div><label class="btn" for="pdf">Choose the PDF<input type="file" id="pdf" accept="application/pdf,.pdf" multiple hidden></label><form data-form="link"><input type="text" id="paste" aria-label="Brief link" placeholder="Or paste the link from inside the PDF"><button class="btn line">Read link</button></form></div>';
const rowsHtml = () => DB.list.filter(p => !find || (p.c.n + ' ' + p.c.job + ' ' + p.c.loc).toLowerCase().includes(find.toLowerCase())).map(p => { const X = ctx(p), id = p.c.id; return '<article class="client"><a href="#c-' + id + '" tabindex="-1" aria-hidden="true">' + palette(p) + '</a><a href="#c-' + id + '"><h3>' + esc(name(p)) + '</h3><span class="hint">' + esc(p.c.job || 'No project number') + '</span></a><div class="prop">' + esc(X.props) + '<br><span class="hint">' + SCOPES[p.c.sc] + '</span></div><div class="state">' + status(p) + '</div><div class="row acts"><button class="btn line" data-act="share" data-id="' + id + '">Share</button><button class="txt" data-act="copy" data-id="' + id + '">Duplicate</button></div></article>'; }).join('') || '<p class="hint" style="padding:18px 0">No client matches that search.</p>';
const list = () => {
  app.innerHTML = '<div class="row between"><h1>Client <em>briefs</em></h1><button class="btn" data-act="new">New client</button></div>'
    + (DB.list.length ? dropBox() + (DB.list.length > 5 ? '<input type="search" id="find" aria-label="Search clients" placeholder="Search by name, project or area" value="' + esc(find) + '" style="margin-bottom:14px">' : '') + '<div class="list" id="rows">' + rowsHtml() + '</div>'
      : '<div class="empty"><ol><li><strong>Set it up</strong>Client, flat, scope and rooms. The usual rooms and questions are filled in for you.</li><li><strong>Send the link</strong>Each client gets their own link with a ready message for WhatsApp.</li><li><strong>Read the PDF</strong>Drop their PDF here to see answers, changes and approvals.</li></ol><button class="btn" data-act="new">Set up your first client</button></div>' + dropBox());
};

/* ---------- editor pieces ---------- */
const chip = (on, label, attrs, cls) => '<button type="button" class="chip ' + (cls || '') + '" aria-pressed="' + !!on + '" ' + attrs + '>' + label + '</button>';
const field = (f, label, hint, extra) => '<label for="f-' + f + '">' + label + (hint ? '<span class="hint">' + hint + '</span>' : '') + '<input type="text" id="f-' + f + '" data-f="' + f + '" value="' + esc(cur.c[f] || '') + '" ' + (extra || '') + '></label>';
const details = () => {
  const c = cur.c, X = ctx(cur), b = X.b;
  return '<section class="part"><h2>Client</h2>' + field('n', 'Name on the brief', 'The way you would greet them, like \u201CMr. and Mrs. Shah\u201D.', 'maxlength="80" autocomplete="off"')
    + '<div class="lab">Who is answering?<div class="chips">' + WHO.map((w, i) => chip(c.who == i, w, 'data-set="who" data-v="' + i + '"')).join('') + '</div></div>'
    + '<div class="two">' + field('s', 'Name for PDF files', '', 'maxlength="40" placeholder="' + esc(B.shortName(c.n, c.who) || 'Shah') + '"') + '<label for="tel">WhatsApp number<input type="tel" id="tel" value="' + esc(cur.tel) + '" placeholder="Optional, stays on this device" autocomplete="off"></label></div></section>'
    + '<section class="part"><h2>Property</h2><div class="lab">Type<div class="chips">' + TYPES.map((t, i) => chip(c.ty == i, t[0], 'data-set="ty" data-v="' + i + '"')).join('') + '</div></div>'
    + '<div class="two">' + field('tl', 'What to call it', '', 'maxlength="40" placeholder="' + esc(X.label) + '"') + '<div class="lab"><label for="f-ar">Carpet area</label><div class="area"><input type="number" id="f-ar" data-f="ar" min="0" step="1" inputmode="numeric" value="' + (c.ar || '') + '" placeholder="1161"><div class="chips" style="flex-wrap:nowrap">' + chip(!c.un, 'sq ft', 'data-set="un" data-v="0"') + chip(c.un, 'sq m', 'data-set="un" data-v="1"') + '</div></div></div></div>' + field('loc', 'Location', '', 'maxlength="80" placeholder="Society and area, optional"') + '</section>'
    + '<section class="part"><h2>Project</h2>' + field('job', 'Project or quotation number', '', 'maxlength="40" placeholder="AIR 2612-18"')
    + '<div class="lab">Scope of work<span class="hint">This changes the questions and the stages until handover.</span><div class="chips">' + SCOPES.map((t, i) => chip(c.sc == i, t, 'data-set="sc" data-v="' + i + '"')).join('') + '</div></div>'
    + '<div class="lab">Planned across the whole ' + esc(X.place) + '<div class="chips">' + WHOLE.map((t, i) => chip(c.w >> i & 1, t, 'data-bit="' + i + '"')).join('') + '</div></div></section>'
    + '<section class="part"><h2>Welcome and sign-off</h2><label for="f-msg">Welcome message<span class="hint">Leave it empty to use the usual one. A new line starts a new paragraph.</span><textarea id="f-msg" data-f="msg" maxlength="900" placeholder="' + esc(X.welcome.join('\n\n')) + '">' + esc(c.msg) + '</textarea></label><div class="two">' + field('by', 'Signed by', '', 'maxlength="60" placeholder="' + esc(B.STUDIO.by) + '"') + field('ph', 'Phone in the PDF', '', 'maxlength="30" placeholder="' + esc(B.STUDIO.ph) + '"') + '</div></section>'
    + '<section class="part"><div class="row"><button class="txt bad" data-act="del">Delete this client</button></div></section>';
};
const addOne = (id, act, ph, attrs) => '<form class="addone" data-form="' + act + '" ' + (attrs || '') + '><input type="text" id="' + id + '" maxlength="40" placeholder="' + ph + '" aria-label="' + ph + '"><button class="btn line">Add</button></form>';
const rooms = () => {
  const c = cur.c, b = B.biz(c), used = c.rooms.length, homeK = ['ent', 'liv', 'din', 'kit', 'uti', 'mas', 'bed', 'kid', 'par', 'gue', 'stu', 'poo', 'lou', 'bat', 'bal', 'ter', 'oth'], bizK = ['rec', 'wrk', 'cab', 'mee', 'wai', 'con', 'tre', 'dis', 'bil', 'tri', 'sea', 'coo', 'pan', 'was', 'oth'];
  return '<section class="part"><div><h2>Rooms</h2><p class="hint">Tap what you have planned in each room. They see it under the room\u2019s name, and the studio uses it to spot clashes with their answers.</p></div>'
    + '<div>' + c.rooms.map((r, i) => {
      const K = ROOM[r.k], id = r.u; return '<article class="card" data-room="' + id + '"><div class="rh"><input type="text" id="rn-' + id + '" data-rf="n" value="' + esc(r.n || K.t) + '" maxlength="40" aria-label="Room name"><div class="tools"><button data-act="up" aria-label="Move up" ' + (i ? '' : 'disabled') + '>\u2191</button><button data-act="down" aria-label="Move down" ' + (i < used - 1 ? '' : 'disabled') + '>\u2193</button><button data-act="rem" aria-label="Remove ' + esc(r.n || K.t) + '">\u2715</button></div></div>'
        + '<div class="chips">' + K.i.map((t, n) => chip(r.m >> n & 1, t, 'data-item="' + n + '"')).join('') + r.ex.map((t, n) => chip(true, esc(t), 'data-ex="' + n + '" title="Tap to remove"')).join('') + '</div>'
        + '<details data-open="' + id + '" ' + (openR.has(id) ? 'open' : '') + '><summary>More for this room</summary><div>' + addOne('ri-' + id, 'item', 'Another planned item') + '<label for="rp-' + id + '">What we ask<input type="text" id="rp-' + id + '" data-rf="p" value="' + esc(r.p || K.p) + '" maxlength="80"></label><div class="lab">Choices<span class="hint">Tap one to leave it out.</span><div class="chips">' + [...K.o, ...r.add.filter(x => x[1]).map(([i, t]) => ({ i, t }))].map(o => chip(!r.off.includes(o.i), esc(o.t), 'data-ropt="' + o.i + '"', 'opt')).join('') + '</div></div>' + addOne('ro-' + id, 'ropt', 'Another choice') + '</div></details></article>';
    }).join('') + '</div>'
    + '<div class="lab">Add a room<div class="chips">' + (b ? bizK : homeK).map(k => chip(false, ROOM[k].t, 'data-addroom="' + k + '"', 'add')).join('') + '</div></div><div class="row"><button class="txt" data-act="usual">Start again with the usual rooms for this property</button></div></section>';
};
const qState = id => cur.c.q[id] || { o: {} };
const qPart = id => { const q = cur.c.q; if (!q[id]) q[id] = { o: {} }; return q[id]; };
const gPart = (id, k) => { const o = qPart(id).o; if (!o[k]) o[k] = { off: [], add: [] }; return o[k]; };
const questions = () => {
  const c = cur.c, X = ctx(cur); let ch = '', h = '';
  for (const q of X.all) {
    const own = /^c\d+$/.test(q.id); if (own) continue;
    if (q.ch != ch) { h += '<h2 class="ch">' + esc(q.ch) + '</h2>'; ch = q.ch; }
    const z = qState(q.id), d = QS.find(x => x.id == q.id), open = openQ.has(q.id);
    h += '<article class="card ' + (q.on ? '' : 'off') + '" data-q="' + q.id + '"><div class="qh"><button class="sw" role="switch" aria-checked="' + q.on + '" data-act="qon" id="sw-' + q.id + '" aria-label="Ask: ' + esc(plain(q.h)) + '"></button><strong>' + esc(plain(q.h)) + '</strong>' + (q.on ? '<button class="txt" data-act="qedit" id="qe-' + q.id + '" aria-expanded="' + open + '">' + (open ? 'Close' : 'Edit') + '</button>' : '') + '</div>'
      + (open ? '<label for="qh-' + q.id + '">Question<input type="text" id="qh-' + q.id + '" data-qf="h" maxlength="90" value="' + esc(z.h || q.h) + '"><span class="hint">Put *stars* around one word to set it in brass.</span></label><label for="qp-' + q.id + '">Line below it<input type="text" id="qp-' + q.id + '" data-qf="p" maxlength="160" value="' + esc(z.p || q.p) + '"></label>'
        + (q.id == 'rooms' ? '<p class="hint">The rooms and their choices are in the Rooms tab.</p>' : d.g.concat(q.id == 'refs' ? [{ k: 'love' }] : []).filter(g => g.k != 'refs').map(g => X.find(g.k) || q.g.find(x => x.k == g.k)).filter(g => g && g.o).map(g => '<div class="lab" data-g="' + g.k + '">' + esc(g.n || 'Choices') + '<span class="hint">Tap one to leave it out.</span><div class="chips">' + g.o.map(o => chip(!o.off, (g.k == 'pal' && X.pals[o.i] ? '<i>' + [1, 2, 4, 6].map(n => '<u style="background:' + X.pals[o.i].p[n] + '"></u>').join('') + '</i>' : '') + esc(o.t), 'data-qopt="' + o.i + '"', 'opt')).join('') + '</div>' + (['pal', 'tex', 'wood', 'temp', 'vastu', 'pooja'].includes(g.k) ? '' : addOne('qa-' + g.k, 'qopt', 'Another choice', 'data-g="' + g.k + '"')) + '</div>').join('')
        + (q.id == 'pal' ? '<form class="lab" data-form="pal"><span>Add your own colours</span><div class="two"><input type="text" id="pn" maxlength="40" placeholder="Name, like Rose and wine" aria-label="Palette name"><select id="pg" aria-label="Where it shows"><option value="0">Shows under Warm</option><option value="1">Shows under Cool</option><option value="2">Shows under In between</option></select></div><div class="cols">' + [['Walls', '#f0e6d8'], ['Panel', '#c9b29a'], ['Sofa', '#ddcfbc'], ['Accent', '#7a2e3a'], ['Cushion', '#a8805c']].map(([t, v], i) => '<label>' + t + '<input type="color" id="pc' + i + '" value="' + v + '"></label>').join('') + '</div><button class="btn line" style="justify-self:start">Add colours</button></form>' : '')
        + '<div class="row"><button class="txt" data-act="qreset">Back to the usual wording and choices</button></div>') : '') + '</article>';
  }
  h += '<h2 class="ch">Your own questions</h2>' + c.cq.map(x => '<article class="card" data-cq="' + x.u + '"><label for="ch-' + x.u + '">Question<input type="text" id="ch-' + x.u + '" data-cf="h" maxlength="90" value="' + esc(x.h) + '" placeholder="Which *hobbies* need a corner?"></label><div class="chips">' + chip(x.t == 'one', 'They pick one', 'data-ct="one"') + chip(x.t == 'multi', 'They can pick many', 'data-ct="multi"') + '</div><div class="lab">Choices<span class="hint">Tap one to remove it.</span><div class="chips">' + (x.o.filter(o => o[1]).map(([i, t]) => chip(true, esc(t), 'data-cdel="' + i + '"')).join('') || '<span class="hint">Add at least two.</span>') + '</div></div>' + addOne('co-' + x.u, 'copt', 'Another choice') + '<div class="row"><button class="txt bad" data-act="cdel">Remove this question</button></div></article>').join('') + '<div class="row" style="margin-top:12px"><button class="btn line" data-act="cadd">Add a question</button></div>';
  const st = [...STAGESET[c.sc].map(u => [u, STAGE[u][0]]), ...c.stAdd.filter(x => x[1])];
  h += '<h2 class="ch">Stages until handover</h2><p class="hint">They approve each stage against this brief, and each approval makes a new numbered PDF.</p><div class="chips" style="margin:12px 0">' + st.map(([u, t]) => chip(!c.stOff.includes(u), esc(t), 'data-stage="' + u + '"', 'opt')).join('') + '</div>' + addOne('sa', 'stage', 'Another stage');
  return '<section class="part" style="gap:0"><p class="hint" style="margin-bottom:16px">' + X.N + ' questions, about ' + X.mins + ' minutes. Turn off what this client does not need.</p>' + h + '</section>';
};
const answers = () => {
  const p = cur, X = ctx(p); if (!p.got) return '<section class="part"><h2>No answers yet</h2><p>When ' + esc(name(p)) + ' share' + (p.c.who == 1 || p.c.who == 2 ? '' : 's') + ' the PDF in your WhatsApp group, save it and drop it here.</p>' + dropBox() + '</section>';
  const s = p.got.s, a = s.a, r = s.hist.length - 1, prev = s.hist[r - 1], ch = r && prev && !prev.gap ? X.vdiff(prev, s.hist[r]) : [], tk = X.talk(a), gp = X.gaps(a), ul = l => '<ul>' + l.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>';
  return '<section class="part"><div class="row between"><h2>Brief R' + r + ', ' + day(s.hist[r].d) + '</h2><a class="btn line" target="_blank" rel="noopener" href="' + esc(B.link(p.c, s)) + '">Open their brief</a></div>'
    + (ch.length ? '<div class="box"><h3>Changed in R' + r + '</h3>' + ul(ch) + '</div>' : '') + (gp.length ? '<div class="box check"><h3>For you to check</h3><span class="hint">Only you see this.</span>' + ul(gp) + '</div>' : '') + (tk.length ? '<div class="box"><div class="row between"><h3>To talk about with them</h3><button class="txt" data-act="talk">Copy list</button></div>' + ul(tk) + '</div>' : '')
    + (X.stages.length ? '<div class="stages">' + X.stages.map(g => '<div class="' + (s.st[g.u] ? 'ok' : '') + '"><strong>' + esc(g.t) + '</strong>' + (s.st[g.u] ? (g.final ? 'Final, ' : 'Approved, ') + day(s.st[g.u]) : 'Open') + '</div>').join('') + '</div>' : '') + '</section>'
    + [...new Set(X.Q.map(q => q.ch))].map(c => { const w = X.Q.filter(q => q.ch == c).flatMap(q => X.rows(q, a)); if (c == 'Working together' && s.note) w.push(['Note', s.note]); return w.length ? '<section class="part"><h2>' + esc(c) + '</h2><dl class="sum">' + w.map(([l, v]) => '<div><dt>' + esc(l) + '</dt><dd>' + esc(v) + '</dd></div>').join('') + '</dl></section>' : ''; }).join('')
    + '<section class="part"><h2>Versions</h2><dl class="sum">' + s.hist.map((h, i) => h.gap ? '' : '<div><dt>R' + i + ', ' + day(h.d) + '</dt><dd>' + (i && !s.hist[i - 1].gap ? X.vdiff(s.hist[i - 1], h).map(esc).join('<br>') : i ? 'Listed in the earlier PDFs' : 'First brief') + '</dd></div>').reverse().join('') + '</dl>' + dropBox() + '</section>';
};
const TABS = { details: ['Details', details], rooms: ['Rooms', rooms], questions: ['Questions', questions], answers: ['Answers', answers] };
const body = () => { $('#form').innerHTML = TABS[tab][1](); };
const redraw = id => { const y = scrollY; body(); scrollTo(0, y); const e = id && document.getElementById(id); if (e) e.focus({ preventScroll: true }); };
const headline = () => { $('#who').textContent = name(cur); $('#stat').innerHTML = status(cur).replace('<br>', '. ').replace(/<br>/g, ' '); document.title = name(cur) + ', Brief Studio'; };
const editor = () => {
  live = false; app.innerHTML = '<a href="#" class="hint">All clients</a><div class="row between"><h1 id="who"></h1><button class="btn hide-s" data-act="share">Share with client</button></div><p class="hint state" id="stat"></p><div class="tabs" role="tablist">' + Object.entries(TABS).map(([k, [t]]) => '<button role="tab" id="t-' + k + '" data-tab="' + k + '" aria-selected="' + (k == tab) + '">' + t + '</button>').join('') + '</div><div class="ed ' + (look ? 'look ' : '') + (tab == 'answers' ? 'full' : '') + '"  id="ed"><div class="form" id="form"></div><aside class="side" aria-label="Preview"><div class="row between"><strong>What they see</strong><span class="row" style="gap:14px"><button class="txt" data-go="start">Start</button><button class="txt" data-go="end">Last page</button></span></div><div class="phone"><iframe title="Preview of the client\u2019s page" src="../index.html?preview=1"></iframe></div><p class="hint" style="margin-top:8px">Tap through it. Nothing here is saved or sent.</p></aside></div><div class="bar"><button class="btn line" data-act="look">' + (look ? 'Back to editing' : 'Preview') + '</button><button class="btn" data-act="share">Share</button></div>';
  frame = app.querySelector('iframe'); headline(); body();
};

/* ---------- studio details ---------- */
const DEF = 'Hello {name},\n\nThank you for trusting Airavarta with your {place}. Before we start designing, we\u2019d love to know {how}, so we\u2019ve made a short questionnaire just for you:\n\n{link}\n\nIt takes about {minutes} minutes and is mostly tapping. {together}A drawn room changes as you choose, and nothing is final, so go with what feels right.\n\nWhen you finish:\n1. Tap *Share the PDF on WhatsApp* and choose this chat.\n2. Send any reference pictures you\u2019ve saved here too, with the room name under each one.\n\nYour answers will be the starting point for your mood boards. If anything is unclear, just message here.\n\nWarm regards,\n{sign}\nAiravarta Architects and Interiors';
const message = p => { const X = ctx(p), w = p.c.who, map = { name: p.c.n || 'there', place: X.place, how: X.b ? 'how it should work for you' : 'how you ' + (w == 1 ? 'both ' : w == 2 ? 'all ' : '') + 'want to live in it', link: linkOf(p), minutes: X.mins, together: w == 1 || w == 2 ? 'Please sit with it together if you can. ' : '', sign: X.by }; return (DB.me.msg || DEF).replace(/\{(\w+)\}/g, (m, k) => k in map ? map[k] : m); };
const studio = () => {
  app.innerHTML = '<h1>Studio <em>details</em></h1><div style="max-width:680px;margin-top:22px"><section class="part"><h2>Sign-off</h2><p class="hint">Used for every new client. You can change it for one client in their details.</p><div class="two"><label for="m-by">Signed by<input type="text" id="m-by" data-me="by" maxlength="60" value="' + esc(DB.me.by) + '" placeholder="' + esc(B.STUDIO.by) + '"></label><label for="m-ph">Phone in the PDF<input type="text" id="m-ph" data-me="ph" maxlength="30" value="' + esc(DB.me.ph) + '" placeholder="' + esc(B.STUDIO.ph) + '"></label></div></section>'
    + '<section class="part"><h2>Message that goes with the link</h2><label for="m-msg"><span class="hint">Words in {curly brackets} are filled in for each client. Keep {link}.</span><textarea id="m-msg" data-me="msg" maxlength="1500" style="min-height:380px">' + esc(DB.me.msg || DEF) + '</textarea></label><div class="row"><button class="txt" data-act="msgreset">Back to the usual message</button></div></section>'
    + '<section class="part"><h2>Backup</h2><p>Your clients are saved only in this browser. Save a backup now and then, or to open the studio on another phone or computer.</p><div class="row"><button class="btn" data-act="backup">Save a backup</button><label class="btn line" for="restore">Open a backup<input type="file" id="restore" accept="application/json,.json" hidden></label></div></section></div>';
};

/* ---------- share ---------- */
const share = p => {
  const d = $('#share'), m = message(p); d.dataset.id = p.c.id;
  d.innerHTML = '<div class="in"><h2 id="sharet">Share with ' + esc(p.c.n || 'this client') + '</h2>' + (p.c.n ? '' : '<p class="box check">There is no client name yet, so the page will just say \u201CWelcome home\u201D.</p>') + '<label for="smsg">Message<textarea id="smsg">' + esc(m) + '</textarea></label><div class="row"><a class="btn" id="swa" target="_blank" rel="noopener" data-act="sent" autofocus>Open in WhatsApp</a><button class="btn line" data-act="cmsg">Copy message</button><button class="btn line" data-act="clink">Copy link only</button></div><p class="hint">' + (p.tel.replace(/\D/g, '').length >= 10 ? 'Opens the chat with ' + esc(p.tel) + '.' : 'WhatsApp will ask which chat or group to send it to.') + '</p><div class="row"><button class="txt" data-act="close">Close</button></div></div>';
  const href = () => { let n = p.tel.replace(/\D/g, ''); if (n.length == 10) n = '91' + n; $('#swa').href = 'https://wa.me/' + (n.length > 10 ? n : '') + '?text=' + encodeURIComponent($('#smsg').value); }; href(); $('#smsg').addEventListener('input', href); d.showModal();
};
const markSent = p => { p.shared = { d: today(), k: key(p.c) }; save(); if (cur == p) headline(); else if (!cur && $('#rows')) $('#rows').innerHTML = rowsHtml(); };
const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); return true; } catch (e) { const a = document.createElement('textarea'); a.value = t; ($('#share').open ? $('#share') : document.body).append(a); a.select(); let done = false; try { done = document.execCommand('copy'); } catch (x) { } a.remove(); toast(done ? ok : 'Could not copy. Select the text and copy it yourself.'); return done; } };
const download = (n, t, type) => { const u = URL.createObjectURL(new Blob([t], { type })), a = document.createElement('a'); a.href = u; a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); };

/* ---------- a PDF or link comes back ---------- */
const pageSetup = async page => { const h = await (await fetch('../' + page.split('/').slice(-2)[0] + '/index.html', { cache: 'no-cache' })).text(), m = h.match(/data-brief="([\w-]+)"/); return m && B.expand(B.open(m[1])); };
const receive = async text => {
  const old = /avn1-/.test(text) && !/b[12]\./.test(text), p = old ? null : B.parse(text); let c, s, page = '';
  if (p) { c = p.c; s = p.state; }
  else if (old) {
    s = B.legacy(text); page = (text.match(/https?:\/\/[^\s#]+\/brief\/[\w-]+\//) || [''])[0]; if (!s) return 'That link is not complete. Please copy the whole link.';
    const have = DB.list.find(x => x.page && x.page == page); if (have) c = have.c;
    else { try { c = await pageSetup(page); } catch (e) { } if (!c) return 'Could not read that client\u2019s page. Check your connection and try again.'; }
  }
  const own = !c && text.match(/https?:\/\/[^\s#]+\/brief\/(?!studio\/)[\w-]+\//); if (own) { page = own[0]; try { c = await pageSetup(page); } catch (e) { } }
  if (!c) return 'There is no brief in that. Choose the PDF they shared, or copy the whole link.';
  let r = DB.list.find(x => x.c.id == c.id), isNew = !r; if (!r) { r = { c, tel: '', made: today(), shared: { d: today(), k: key(c) }, got: null, page }; DB.list.unshift(r); } else if (c.v > r.c.v) r.c = c;
  if (!s) { save(); return { p: r, t: isNew ? name(r) + ' added to your clients. No answers yet.' : 'That is the link you sent. It has no answers yet.' }; }
  const X = ctx(r), n = s.hist.length, o = r.got && r.got.s, d = h => h.hist[h.hist.length - 1].d;
  if (o && (o.hist.length > n || (o.hist.length == n && (d(o) > d(s) || X.same(o.hist[n - 1], s.hist[n - 1]))))) { save(); return { p: r, t: o.hist.length > n ? 'That is R' + (n - 1) + '. You already have R' + (o.hist.length - 1) + '.' : 'You already have R' + (n - 1) + '.' }; }
  r.got = { s: { ...s, at: undefined }, d: today() }; save(); return { p: r, t: name(r) + ': R' + (n - 1) + ' is in.' };
};
const landed = r => { if (typeof r == 'string') return toast(r); toast(r.t); tab = 'answers'; look = false; if (location.hash == '#c-' + r.p.c.id) route(); else location.hash = 'c-' + r.p.c.id; };
const files = async fs => { let r = null; for (const f of fs) { try { const u = B.pdfLink(await f.arrayBuffer()); const x = await receive(u || ''); r = typeof x == 'string' && r ? r : x; if (!u) r = 'That PDF has no brief inside. Choose the one they shared from the questionnaire.'; } catch (e) { r = 'That file could not be read.'; } } if (r) landed(r); };

/* ---------- actions ---------- */
const create = from => { const c = from ? B.expand(JSON.parse(JSON.stringify(B.compact(from.c)))) : B.blank(); c.id = B.newId(); c.v = B.minutes(); if (from) { c.n = ''; c.s = ''; c.loc = ''; c.ar = 0; } else { c.by = DB.me.by == B.STUDIO.by ? '' : DB.me.by; c.ph = DB.me.ph == B.STUDIO.ph ? '' : DB.me.ph; } c.job = nextJob(); const p = { c, tel: '', made: today(), shared: null, got: null, page: '' }; DB.list.unshift(p); save(); tab = 'details'; look = false; location.hash = 'c-' + c.id; setTimeout(() => { const e = $('#f-n'); if (e) e.focus(); }, 60); };
const free = l => { let i = 20; while (l.some(x => x[0] == i)) i++; return i; };
const set = (f, v) => { const c = cur.c, usual = JSON.stringify(c.rooms) == JSON.stringify(B.usualRooms(c.ty, c.sc)); c[f] = v; if (f == 'ty') { if (B.biz(c)) c.who = 3; else if (c.who == 3) c.who = 1; } if ((f == 'ty' || f == 'sc') && usual) c.rooms = B.usualRooms(c.ty, c.sc); else if (f == 'ty' && !usual) toast('Your rooms are kept. You can reset them in the Rooms tab.'); touched(cur); headline(); redraw(document.activeElement.id); };
document.addEventListener('click', e => {
  const b = e.target.closest('button,a,summary'); if (!b) return; const D = b.dataset, act = D.act;
  if (b.matches('summary')) { const d = b.parentElement, id = +d.dataset.open; setTimeout(() => d.open ? openR.add(id) : openR.delete(id)); return; }
  if (act == 'new') return create(); if (act == 'copy') return create(DB.list.find(p => p.c.id == D.id));
  if (act == 'share') return share(D.id ? DB.list.find(p => p.c.id == D.id) : cur);
  const sp = DB.list.find(p => p.c.id == $('#share').dataset.id);
  if (act == 'sent') { markSent(sp); return; } if (act == 'close') return $('#share').close();
  if (act == 'cmsg') return copy($('#smsg').value, 'Message copied. Paste it in WhatsApp.').then(ok => ok && markSent(sp));
  if (act == 'clink') return copy(linkOf(sp), 'Link copied.').then(ok => ok && markSent(sp));
  if (act == 'backup') return download('Brief Studio backup ' + day(today()) + '.json', JSON.stringify(out()), 'application/json');
  if (act == 'msgreset') { DB.me.msg = ''; save(); studio(); return toast('The usual message is back.'); }
  if (!cur) return; const c = cur.c;
  if (D.tab) { tab = D.tab; look = false; $('#ed').classList.remove('look'); $('#ed').classList.toggle('full', tab == 'answers'); app.querySelectorAll('[role=tab]').forEach(t => t.setAttribute('aria-selected', t.dataset.tab == tab)); const k = app.querySelector('.bar [data-act=look]'); if (k) k.textContent = 'Preview'; body(); show(tab == 'rooms' ? 'rooms' : tab == 'details' ? 'start' : 'feel'); return; }
  if (D.go) return show(D.go);
  if (act == 'look') { look = !look; $('#ed').classList.toggle('full', tab == 'answers' && !look); $('#ed').classList.toggle('look', look); b.textContent = look ? 'Back to editing' : 'Preview'; scrollTo(0, 0); return; }
  if (D.set) return set(D.set, +D.v);
  if (D.bit) { c.w ^= 1 << +D.bit; b.setAttribute('aria-pressed', !!(c.w >> +D.bit & 1)); touched(cur); return headline(); }
  if (act == 'talk') return copy(ctx(cur).talk(cur.got.s.a).map(t => '- ' + t).join('\n'), 'List copied.');
  if (act == 'del') { if (D.sure) { DB.list = DB.list.filter(p => p != cur); save(); toast(name(cur) + ' deleted.'); location.hash = ''; return; } D.sure = 1; b.textContent = 'Tap again to delete ' + name(cur) + ' and their answers'; return; }
  /* rooms */
  if (D.addroom) { let u = 0; while (c.rooms.some(r => r.u == u)) u++; const k = D.addroom, same = c.rooms.filter(r => r.k == k).length; if (u > 59 || c.rooms.length > 23) return toast('That is the most rooms one brief can hold.'); c.rooms.push({ u, k, m: 0, n: same ? ROOM[k].t + ' ' + (same + 1) : '', p: '', off: [], add: [], ex: [] }); touched(cur); redraw(); const n = $('#rn-' + u); n.scrollIntoView({ block: 'center' }); if (k == 'oth' || same) { n.focus(); n.select(); } return show('rooms'); }
  if (act == 'usual') { c.rooms = B.usualRooms(c.ty, c.sc); touched(cur); redraw(); return toast('The usual rooms are back.'); }
  const rc = b.closest('[data-room]'); if (rc) {
    const r = c.rooms.find(x => x.u == +rc.dataset.room), i = c.rooms.indexOf(r);
    if (D.item) { r.m ^= 1 << +D.item; b.setAttribute('aria-pressed', !!(r.m >> +D.item & 1)); return touched(cur); }
    if (D.ex) { r.ex.splice(+D.ex, 1); touched(cur); return redraw(); }
    if (D.ropt) { const o = +D.ropt; r.off = r.off.includes(o) ? r.off.filter(x => x != o) : [...r.off, o]; b.setAttribute('aria-pressed', !r.off.includes(o)); return touched(cur); }
    if (act == 'up' || act == 'down') { const j = i + (act == 'up' ? -1 : 1);[c.rooms[i], c.rooms[j]] = [c.rooms[j], c.rooms[i]]; touched(cur); redraw(); const t = $('[data-room="' + r.u + '"] [data-act=' + act + ']'); (t.disabled ? $('#rn-' + r.u) : t).focus({ preventScroll: true }); return; }
    if (act == 'rem') { c.rooms.splice(i, 1); touched(cur); redraw(); return toast((r.n || ROOM[r.k].t) + ' removed.'); }
  }
  /* questions */
  if (D.stage) { const u = +D.stage; c.stOff = c.stOff.includes(u) ? c.stOff.filter(x => x != u) : [...c.stOff, u]; b.setAttribute('aria-pressed', !c.stOff.includes(u)); touched(cur); return show('end'); }
  const qc = b.closest('[data-q]'); if (qc) {
    const id = qc.dataset.q;
    if (act == 'qon') { const on = b.getAttribute('aria-checked') != 'true'; qPart(id).on = on; if (!on) openQ.delete(id); touched(cur); redraw('sw-' + id); return show(on ? id : 'start'); }
    if (act == 'qedit') { openQ.has(id) ? openQ.delete(id) : openQ.add(id); redraw('qe-' + id); return show(id); }
    if (act == 'qreset') { const on = qState(id).on; c.q[id] = { o: {} }; if (on != null) c.q[id].on = on; if (id == 'pal') c.pals = []; touched(cur); redraw('qe-' + id); return; }
    if (D.qopt) { const o = +D.qopt, g = gPart(id, b.closest('[data-g]').dataset.g); g.off = g.off.includes(o) ? g.off.filter(x => x != o) : [...g.off, o]; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') != 'true'); return touched(cur); }
  }
  if (act == 'cadd') { let u = 0; while (c.cq.some(x => x.u == u)) u++; c.cq.push({ u, t: 'one', h: '', p: '', o: [] }); touched(cur); return redraw('ch-' + u); }
  const cc = b.closest('[data-cq]'); if (cc) { const x = c.cq.find(y => y.u == +cc.dataset.cq); if (D.ct) x.t = D.ct; else if (D.cdel) { const o = x.o.find(y => y[0] == +D.cdel); o[1] = ''; } else if (act == 'cdel') c.cq = c.cq.filter(y => y != x); else return; touched(cur); redraw(); }
});
document.addEventListener('input', e => {
  const t = e.target, D = t.dataset; if (t.id == 'find') { find = t.value; $('#rows').innerHTML = rowsHtml(); return; }
  if (D.me) { DB.me[D.me] = t.value.trim() == DEF ? '' : t.value; return save(); } if (!cur) return; const c = cur.c;
  if (t.id == 'tel') { cur.tel = t.value.slice(0, 20); return save(); }
  if (D.f) { if (D.f == 'ar') c.ar = Math.max(0, Math.round(+t.value || 0)); else { const was = B.shortName(c.n, c.who); c[D.f] = t.value; if (D.f == 'n') { if (!c.s || c.s == was) c.s = ''; $('#f-s').placeholder = B.shortName(c.n, c.who) || 'Shah'; } } touched(cur); return headline(); }
  const rc = t.closest('[data-room]'); if (rc && D.rf) { const r = c.rooms.find(x => x.u == +rc.dataset.room), K = ROOM[r.k]; r[D.rf] = t.value.trim() == (D.rf == 'n' ? K.t : K.p) ? '' : t.value; return touched(cur); }
  const qc = t.closest('[data-q]'); if (qc && D.qf) { const id = qc.dataset.q, std = B.make({ ...c, q: {} }).all.find(q => q.id == id)[D.qf]; qPart(id)[D.qf] = t.value.trim() == std ? '' : t.value; if (D.qf == 'h') qc.querySelector('.qh strong').textContent = plain(t.value || std); return touched(cur); }
  const cc = t.closest('[data-cq]'); if (cc && D.cf) { c.cq.find(y => y.u == +cc.dataset.cq)[D.cf] = t.value; touched(cur); }
});
document.addEventListener('submit', e => {
  const f = e.target, k = f.dataset.form; if (!k) return; e.preventDefault(); const i = f.querySelector('input[type=text]'), v = i.value.trim();
  if (k == 'link') { if (v) receive(v).then(landed); return; } if (!v && k != 'pal') return; const c = cur.c, id = i.id;
  if (k == 'item' || k == 'ropt') { const r = c.rooms.find(x => x.u == +f.closest('[data-room]').dataset.room); if (k == 'item') r.ex.push(v); else r.add.push([free(r.add), v]); }
  if (k == 'qopt') { const g = gPart(f.closest('[data-q]').dataset.q, f.dataset.g); g.add.push([free(g.add), v]); }
  if (k == 'copt') { const x = c.cq.find(y => y.u == +f.closest('[data-cq]').dataset.cq); x.o.push([free(x.o), v]); }
  if (k == 'stage') c.stAdd.push([free(c.stAdd), v]);
  if (k == 'pal') c.pals.push([free(c.pals), v || 'Studio palette', +$('#pg').value, [0, 1, 2, 3, 4].map(n => $('#pc' + n).value)]);
  touched(cur); redraw(id); if (k == 'copt') { const x = c.cq.find(y => y.u == +document.getElementById(id).closest('[data-cq]').dataset.cq); if (x.h && x.o.filter(y => y[1]).length > 1) show('c' + x.u); }
});
document.addEventListener('change', async e => { const t = e.target; if (t.id == 'pdf' && t.files.length) { await files([...t.files]); t.value = ''; } if (t.id == 'restore' && t.files.length) { try { const d = take(JSON.parse(await t.files[0].text())); let n = 0; for (const p of d.list) { const h = DB.list.find(x => x.c.id == p.c.id); if (!h) { DB.list.push(p); n++; } else if (p.c.v > h.c.v || (p.got && (!h.got || p.got.s.hist.length > h.got.s.hist.length))) { Object.assign(h, p); n++; } } for (const k of ['by', 'ph', 'msg']) if (!DB.me[k]) DB.me[k] = d.me[k]; save(); studio(); toast(d.list.length ? n + (n == 1 ? ' client' : ' clients') + ' added or updated.' : 'There are no clients in that file.'); } catch (x) { toast('That is not a Brief Studio backup.'); } } });
let depth = 0; const over = on => document.querySelectorAll('[data-drop]').forEach(d => d.classList.toggle('over', on));
addEventListener('dragenter', e => { e.preventDefault(); depth++; over(true); }); addEventListener('dragover', e => e.preventDefault()); addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; over(false); } });
addEventListener('drop', e => { e.preventDefault(); depth = 0; over(false); const fs = [...e.dataTransfer.files]; if (fs.length) files(fs); else { const t = e.dataTransfer.getData('text'); if (t) receive(t).then(landed); } });

/* ---------- pages ---------- */
const route = () => {
  const h = location.hash.slice(1), m = h.match(/^c-([a-z0-9]+)$/), add = h.match(/^add\.([\w-]+)$/); frame = null;
  if (add) { try { const d = B.open(add[1]), one = take({ list: [d] }).list[0]; if (one) { const had = DB.list.find(p => p.c.id == one.c.id); if (!had) { if (one.page) one.shared = { d: one.shared ? one.shared.d : today(), k: key(one.c) }; DB.list.unshift(one); save(); toast(name(one) + ' added to your clients.'); } history.replaceState(null, '', location.pathname); location.hash = 'c-' + one.c.id; return; } } catch (e) { } toast('That link is not complete.'); }
  const was = cur; cur = m ? DB.list.find(p => p.c.id == m[1]) || null : null; if (cur && was != cur) { openR.clear(); openQ.clear(); if (!was || was != cur) tab = tab == 'answers' && cur.got ? 'answers' : cur.got ? 'answers' : 'details'; }
  const v = cur ? 'list' : h == 'studio' ? 'studio' : 'list'; document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav == v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (!cur) document.title = 'Airavarta Brief Studio'; cur ? editor() : h == 'studio' ? studio() : list(); scrollTo(0, 0);
};
addEventListener('hashchange', route); addEventListener('storage', e => { if (e.key == KEY && e.newValue) { try { DB = take(JSON.parse(e.newValue)); if (cur) cur = DB.list.find(p => p.c.id == cur.c.id) || null; if (!cur) route(); } catch (x) { } } });
route();
}
