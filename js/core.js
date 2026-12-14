/* core.js — sesi, API (cache SWR + idempoten), router hash, shell. Tanpa dependensi. */
(function (w) {
  'use strict';
  const CFG = w.APP_CONFIG || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => (w.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

  // ---------------- Sesi ----------------
  const Sess = {
    d: null,
    load() { try { this.d = JSON.parse(sessionStorage.getItem('ak_sess') || 'null'); } catch (e) { this.d = null; } return this.d; },
    save(o) { this.d = o; try { sessionStorage.setItem('ak_sess', JSON.stringify(o)); } catch (e) {} },
    patch(p) { this.save(Object.assign({}, this.d || {}, p)); },
    clear() { this.d = null; try { sessionStorage.removeItem('ak_sess'); } catch (e) {} API.mem.clear(); },
    get token() { return this.d && this.d.token; },
    get role() { return this.d && this.d.role; },
    can(a) { return !!(this.d && this.d.izin && this.d.izin.indexOf(a) > -1); }
  };

  // ---------------- API ----------------
  const API = {
    mem: new Map(), inflight: new Map(), onAuth: null,
    async call(action, data, o) {
      o = o || {};
      if (!CFG.API_URL) throw new Error('URL backend belum diisi. Buka js/config.js dan isi API_URL.');
      const reqId = o.write ? (o.reqId || uid()) : undefined;
      const body = JSON.stringify({ action: action, data: data || {}, token: Sess.token, reqId: reqId });
      let lastErr;
      for (let i = 0; i < (o.write ? 3 : 2); i++) {
        try {
          const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), o.timeout || 90000);
          const r = await fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, redirect: 'follow', signal: ctl.signal });
          clearTimeout(to);
          const j = await r.json();
          if (j.tok && Sess.d) Sess.patch({ token: j.tok });
          if (!j.success) {
            if (j.code === 'AUTH') { Sess.clear(); API.onAuth && API.onAuth('expired'); }
            if (j.code === 'GANTI_SANDI') { Sess.patch({ wajibGanti: true }); API.onAuth && API.onAuth('ganti'); }
            const e = new Error(j.message || 'Terjadi kesalahan.'); e.code = j.code; e.res = j; throw e;
          }
          if (o.write) API.mem.clear();
          return j;
        } catch (e) {
          if (e.res || e.name === 'SyntaxError') throw e;
          lastErr = e; await new Promise(r => setTimeout(r, 600 * (i + 1)));
        }
      }
      throw new Error(navigator.onLine === false ? 'Anda sedang offline. Periksa sambungan internet.' : 'Tidak dapat terhubung ke server. Coba lagi.');
    },
    write(action, data, o) { return this.call(action, data, Object.assign({ write: true }, o)); },
    // Baca dengan cache stale-while-revalidate. cb(data, dariCache)
    read(action, data, cb, o) {
      o = o || {}; const key = (Sess.d ? Sess.d.id : '') + '|' + action + '|' + JSON.stringify(data || {}), now = Date.now(), hit = this.mem.get(key);
      if (hit && cb) cb(hit.v, true);
      if (hit && now - hit.t < (o.ttl === undefined ? 30000 : o.ttl) && !o.force) return Promise.resolve(hit.v);
      if (this.inflight.has(key)) { return this.inflight.get(key).then(v => { if (cb && !(hit && JSON.stringify(hit.v) === JSON.stringify(v))) cb(v, false); return v; }); }
      const p = this.call(action, data, o).then(j => {
        const prev = hit && JSON.stringify(hit.v); this.mem.set(key, { t: Date.now(), v: j.data }); this.inflight.delete(key);
        if (cb && prev !== JSON.stringify(j.data)) cb(j.data, false); else if (cb && !hit) cb(j.data, false);
        return j.data;
      }, e => { this.inflight.delete(key); throw e; });
      this.inflight.set(key, p); return p;
    },
    prefetch(action, data, o) { return this.read(action, data, null, o).catch(() => {}); },
    warm() { if (CFG.API_URL) fetch(CFG.API_URL + '?w=tick', { method: 'GET', mode: 'no-cors' }).catch(() => {}); }
  };

  // ---------------- Router ----------------
  const Pages = {};   // viewId -> { mount(root, ctx), unmount() }
  const Router = {
    routes: [], cur: null, curView: null, shellKind: null, viewCache: new Map(), styleEl: null, token: 0,
    define(path, def) { const names = []; const rx = new RegExp('^' + path.replace(/:([a-z]+)/gi, (m, n) => { names.push(n); return '([^/]+)'; }) + '$'); this.routes.push(Object.assign({ path: path, rx: rx, names: names }, def)); },
    parse() {
      const h = (location.hash || '').replace(/^#/, '') || '/', q = h.indexOf('?'), p = (q > -1 ? h.slice(0, q) : h).replace(/\/+$/, '') || '/', qs = {};
      if (q > -1) h.slice(q + 1).split('&').forEach(x => { const kv = x.split('='); if (kv[0]) qs[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); });
      for (const r of this.routes) { const m = r.rx.exec(p); if (m) { const params = {}; r.names.forEach((n, i) => params[n] = decodeURIComponent(m[i + 1])); return { route: r, params: params, query: qs, path: p }; } }
      return { route: null, params: {}, query: qs, path: p };
    },
    go(hash, replace) { const h = '#' + hash.replace(/^#/, ''); if (location.hash === h) { this.render(); return; } if (replace) location.replace(h); else location.hash = h; },
    home() { const r = Sess.role; return !r ? '/masuk' : r === 'SW' ? '/beranda' : r === 'KS' ? '/ringkasan' : '/dashboard'; },
    async loadView(id) {
      if (this.viewCache.has(id)) return this.viewCache.get(id);
      const r = await fetch('views/' + id + '.html'); if (!r.ok) throw new Error('Tampilan ' + id + ' gagal dimuat.');
      const t = await r.text(); this.viewCache.set(id, t); return t;
    },
    prefetchViews(ids) { const run = () => ids.forEach(i => this.loadView(i).catch(() => {})); if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 1500 }); else setTimeout(run, 300); },
    async render() {
      const tk = ++this.token, m = this.parse();
      if (this.curCtl && this.curCtl.unmount) { try { this.curCtl.unmount(); } catch (e) {} } this.curCtl = null;
      if (!m.route) { this.go(this.home(), true); return; }
      const r = m.route;
      if (r.publik || r.bare) { if (r.bare && !Sess.token) { this.go('/masuk', true); return; } Shell.clear(); if (r.body) document.body.className = r.body; }
      else {
        if (!Sess.token) { this.go('/masuk', true); return; }
        if (Sess.d.wajibGanti && r.path !== '/ganti-sandi') { this.go('/ganti-sandi', true); return; }
        if (r.roles && r.roles.indexOf(Sess.role) < 0) { this.go(this.home(), true); return; }
        if (r.izin && !Sess.can(r.izin)) { UI.toast('Anda tidak memiliki akses ke halaman tersebut.', 'error'); this.go(this.home(), true); return; }
        if (r.shell) { await Shell.ensure(Sess.role === 'KS' ? 'ks' : r.shell); if (tk !== this.token) return; }
      }
      const host = (r.publik || r.bare) ? $('#app') : $('#viewport');
      if (!host) return;
      Shell.setActive(r.nav || r.path, r.title);
      let html; try { html = await this.loadView(r.view); } catch (e) { host.innerHTML = '<div class="p-8 text-center text-error">' + esc(e.message) + '</div>'; return; }
      if (tk !== this.token) return;
      if (this.styleEl) this.styleEl.remove(); this.styleEl = null;
      const sm = /^<style data-view="[^"]*">([\s\S]*?)<\/style>/.exec(html);
      if (sm) { this.styleEl = document.createElement('style'); this.styleEl.textContent = sm[1]; document.head.appendChild(this.styleEl); html = html.slice(sm[0].length); }
      host.innerHTML = html; w.scrollTo(0, 0);
      document.title = (r.title ? r.title + ' — ' : '') + (CFG.NAMA || 'Administrasi Kesiswaan');
      const page = Pages[r.view];
      if (page) { const ctx = { params: m.params, query: m.query, root: host, sess: Sess.d, go: (h) => Router.go(h), view: r.view, alive: () => tk === Router.token }; this.curCtl = page; try { await page.mount(host, ctx); } catch (e) { console.error(e); UI.toast(e.message || 'Gagal memuat halaman.', 'error'); } }
      Shell.closeDrawer();
    },
    start() { w.addEventListener('hashchange', () => this.render()); this.render(); }
  };

  // ---------------- Shell ----------------
  const ADMIN_NAV = { 'Dashboard': '/dashboard', 'Data Siswa': '/siswa', 'Verifikasi': '/verifikasi', 'Impor Data': '/impor', 'Data Kelas': '/kelas', 'Data Guru': '/guru', 'Rombel': '/rombel', 'Kenaikan Kelas': '/kenaikan', 'Kelulusan': '/kelulusan', 'Klaper': '/klaper', 'Cetak Buku Induk': '/induk', 'Mutasi': '/mutasi', 'Absensi': '/absen', 'Cetak Dokumen': '/dokumen', 'Rekap': '/rekap', 'Laporan': '/laporan', 'Riwayat Perubahan': '/riwayat', 'Tahun Pelajaran': '/tahun', 'Pengaturan': '/pengaturan', 'Akun': '/akun' };
  const NAV_IZIN = { '/dashboard': 'dashboard', '/siswa': 'siswa', '/verifikasi': 'verifikasi', '/impor': 'impor', '/kelas': 'kelas', '/guru': 'guru_lihat', '/rombel': 'rombel', '/kenaikan': 'kenaikan', '/kelulusan': 'kelulusan', '/klaper': 'klaper', '/induk': 'buku_induk', '/mutasi': 'mutasi', '/absen': 'absensi', '/dokumen': 'cetak_dokumen', '/rekap': 'rekap', '/laporan': 'laporan', '/riwayat': 'riwayat', '/tahun': 'tahun', '/pengaturan': 'pengaturan', '/akun': 'akun', '/notifikasi': 'notif_lihat', '/crm': 'crm' };
  const KS_NAV = { 'Ringkasan': '/ringkasan', 'Dashboard': '/ringkasan', 'Rekap': '/rekap', 'Laporan': '/laporan', 'Rekap Jumlah Siswa': '/rekap' };
  const SW_NAV = { 'Daftar Ulang': '/beranda', 'Berkas': '/berkas', 'Cetak Dokumen Saya': '/cetak-saya' };
  const Shell = {
    cache: {}, act: '', inact: '', kind: null,
    async ensure(kind) {
      if (this.kind === kind && $('#viewport')) return;
      const html = this.cache[kind] || (this.cache[kind] = await (await fetch('shells/' + kind + '.html')).text());
      const cls = { admin: 'bg-surface text-on-surface font-body-md text-body-md antialiased', ks: 'bg-background text-on-background antialiased', siswa: 'bg-surface text-on-surface min-h-screen antialiased' }[kind];
      document.body.className = cls; $('#app').innerHTML = html; this.kind = kind; this.decorate(kind);
    },
    clear() { this.kind = null; document.body.className = 'bg-surface text-on-surface antialiased'; $('#app').innerHTML = ''; },
    sample(root, map) { const wk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = wk.nextNode())) { const t = n.nodeValue.trim(); if (map[t] !== undefined) n.nodeValue = n.nodeValue.replace(t, map[t]); } },
    decorate(kind) {
      const s = Sess.d || {}, ini = (s.nama || '?').split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase();
      const hdr = $('header'); if (!hdr) return;
      const peran = kind === 'siswa' ? 'Siswa' : (s.peran || { SA: 'Super Admin', AD: 'Admin', ST: 'Staf Kesiswaan', KS: 'Kepala Sekolah' }[s.role] || '');
      this.sample(hdr, { 'BS': ini, 'Budi Santoso': s.nama || '', 'Admin': peran, 'Kepala Sekolah': peran, 'TP 2026/2027': 'TP ' + (s.tp || ''), 'Portal Siswa — SMA Negeri 1 Kamal': 'Portal Siswa — ' + (CFG.SEKOLAH || '') });
      if (kind === 'siswa') { this.sample(hdr, { 'NISN: 0084512390': 'NISN: ' + (s.id || ''), 'NISN: 0084512930': 'NISN: ' + (s.id || '') }); this.bindSiswa(hdr); }
      else this.bindStaff(kind);
      const bd = $('#mobile-backdrop') || $('body > div.fixed.inset-0'); if (bd) { bd.id = 'mobile-backdrop'; bd.onclick = () => Shell.closeDrawer(); }
    },
    bindStaff(kind) {
      const nav = $('aside nav'), map = kind === 'ks' ? KS_NAV : ADMIN_NAV; if (!nav) return;
      const links = $$('a', nav), cur = links.filter(a => a.getAttribute('aria-current') === 'page')[0], oth = links.filter(a => a !== cur)[0];
      this.act = cur ? cur.className : ''; this.inact = oth ? oth.className : '';
      links.forEach(a => {
        const lb = (a.querySelector('span:last-child') || a).textContent.trim(), path = map[lb];
        a.removeAttribute('aria-current');
        if (path) { a.setAttribute('href', '#' + path); a.dataset.route = path; if (kind === 'admin' && NAV_IZIN[path] && !Sess.can(NAV_IZIN[path])) a.remove(); }
        else if (/Keluar/.test(lb)) { a.setAttribute('href', '#'); a.addEventListener('click', e => { e.preventDefault(); Shell.logout(); }); }
        else if (lb === 'Rekap' || lb === 'Laporan') { /* di KS sudah dipetakan */ }
        a.addEventListener('mouseenter', () => { const r = Router.routes.filter(x => x.path === a.dataset.route)[0]; if (r) Router.loadView(r.view).catch(() => {}); });
      });
      if (kind === 'admin') this.extraNav(nav);
      $$('nav > div', nav).forEach(g => { if (!g.querySelector('a')) g.remove(); });
      const mb = $('[aria-label="Buka menu"]'); if (mb) mb.onclick = () => Shell.toggleDrawer();
    },
    extraNav(nav) {
      const peng = $$('a', nav).filter(a => a.dataset.route === '/pengaturan')[0];
      if (peng && Sess.can('akun') && !$$('a', nav).some(a => a.dataset.route === '/akun')) { const a = peng.cloneNode(true), sp = a.querySelectorAll('span'); a.dataset.route = '/akun'; a.setAttribute('href', '#/akun'); sp[0].textContent = 'manage_accounts'; sp[0].setAttribute('data-icon', 'manage_accounts'); sp[sp.length - 1].textContent = 'Akun'; a.className = this.inact; peng.after(a); }
      const ref = $$('a', nav).filter(a => a.dataset.route === '/laporan')[0]; if (!ref) return;
      [['/notifikasi', 'forum', 'WhatsApp & Email', 'notif_lihat'], ['/crm', 'contacts', 'CRM Kontak', 'crm']].reverse().forEach(x => {
        if (!Sess.can(x[3])) return; const a = ref.cloneNode(true); a.dataset.route = x[0]; a.setAttribute('href', '#' + x[0]); const sp = a.querySelectorAll('span'); sp[0].textContent = x[1]; sp[0].setAttribute('data-icon', x[1]); sp[sp.length - 1].textContent = x[2]; a.className = this.inact; ref.after(a);
      });
    },
    bindSiswa(hdr) {
      const nav = $('nav[aria-label="Navigasi Utama"]', hdr); if (nav) $$('a', nav).forEach(a => { const p = SW_NAV[a.textContent.trim()]; if (p) { a.setAttribute('href', '#' + p); a.dataset.route = p; } });
      const b = $('#avatarMenuBtn'), d = $('#avatarDropdown'); if (b && d) { b.onclick = e => { e.stopPropagation(); d.classList.toggle('hidden'); }; document.addEventListener('click', () => d.classList.add('hidden')); }
      $$('a,button', d || document.body).forEach(a => { const t = a.textContent.trim(); if (/^(.*\s)?Keluar$/.test(t)) { a.onclick = e => { e.preventDefault(); Shell.logout(); }; } if (/Ganti Kata Sandi|Ubah Kata Sandi/i.test(t)) { a.onclick = e => { e.preventDefault(); Router.go('/ganti-sandi'); }; } });
    },
    setActive(path, title) {
      if (!this.act) { $$('header nav a').forEach(a => { const on = a.dataset.route === path; a.classList.toggle('font-semibold', on); }); return; }
      $$('aside nav a').forEach(a => { const on = a.dataset.route === path; a.className = on ? this.act : this.inact; if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    },
    toggleDrawer() { const s = $('#sidebar'); if (!s) return; const open = s.classList.contains('-translate-x-full'); s.classList.toggle('-translate-x-full', !open); const b = $('#mobile-backdrop'); if (b) { b.classList.toggle('hidden', !open); b.classList.toggle('lg:hidden', true); } },
    closeDrawer() { const s = $('#sidebar'); if (s && !s.classList.contains('-translate-x-full')) { s.classList.add('-translate-x-full'); const b = $('#mobile-backdrop'); if (b) b.classList.add('hidden'); } },
    logout(msg) { API.call('auth.saya').catch(() => {}); Sess.clear(); this.kind = null; Router.go('/masuk'); if (msg) UI.toast(msg, 'info'); }
  };
  w.toggleMobileSidebar = () => Shell.toggleDrawer();
  API.onAuth = (why) => { if (why === 'expired') { Shell.kind = null; UI.toast('Sesi berakhir. Silakan masuk kembali.', 'info'); Router.go('/masuk'); } else if (why === 'ganti') Router.go('/ganti-sandi'); };

  // Batas waktu tidak aktif (sisi klien; server juga memeriksa)
  let lastAct = Date.now(); ['click', 'keydown', 'touchstart', 'scroll'].forEach(e => w.addEventListener(e, () => { lastAct = Date.now(); }, { passive: true }));
  setInterval(() => { if (Sess.token && Date.now() - lastAct > 30 * 60000) { Sess.clear(); Shell.kind = null; Router.go('/masuk'); UI.toast('Sesi berakhir karena tidak aktif.', 'info'); } }, 30000);
  w.addEventListener('online', () => { const b = $('#offline-bar'); if (b) b.remove(); }); w.addEventListener('offline', () => { if ($('#offline-bar')) return; const b = document.createElement('div'); b.id = 'offline-bar'; b.className = 'fixed top-0 inset-x-0 z-[100] bg-tertiary-fixed text-on-tertiary-fixed-variant text-center text-label-md font-label-md py-1.5'; b.textContent = 'Anda sedang offline. Perubahan tidak akan tersimpan sampai tersambung kembali.'; document.body.appendChild(b); });

  w.Core = { $, $$, esc, uid, Sess, API, Router, Shell, Pages, CFG };
})(window);
