/* ui.js — komponen UI (class diambil dari desain Stitch), pemformat, mesin isi-tabel. */
(function (w) {
  'use strict';
  const { $, $$, esc } = w.Core;
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const F = {
    tgl(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? (+m[3]) + ' ' + BULAN[+m[2] - 1] + ' ' + m[1] : ''; },
    tglP(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? (+m[3]) + ' ' + BLN[+m[2] - 1] + ' ' + m[1] : ''; },
    dmy(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; },
    waktu(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso || ''); return m ? (+m[3]) + ' ' + BLN[+m[2] - 1] + ' ' + m[1] + ', ' + m[4] + '.' + m[5] + ' WIB' : (iso || ''); },
    num(n) { return Number(n || 0).toLocaleString('id-ID'); },
    ukuran(b) { b = Number(b || 0); return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; },
    today() { const d = new Date(Date.now() + 7 * 3600e3); return d.toISOString().slice(0, 10); },
    bulanNama(i) { return BULAN[i - 1]; }
  };
  const B = 'inline-flex items-center px-2.5 py-0.5 rounded-full font-label-md text-label-md ';
  const BADGE = {
    ok: B + 'bg-secondary-container text-on-secondary-container', info: B + 'bg-primary-fixed text-primary', netral: B + 'bg-surface-container-high text-on-surface-variant',
    warn: B + 'bg-tertiary-fixed text-on-tertiary-fixed-variant', bad: B + 'bg-error-container text-on-error-container'
  };
  const STATUS = { 'Terverifikasi': 'ok', 'Dikirim': 'info', 'Draft': 'netral', 'Perlu perbaikan': 'bad', 'Belum mulai': 'netral', 'Aktif': 'ok', 'Nonaktif': 'netral', 'Menunggu': 'warn', 'Ditolak': 'bad', 'Lulus': 'ok', 'Mutasi keluar': 'netral', 'Naik': 'ok', 'Tinggal kelas': 'warn', 'Belum': 'warn', 'Ada': 'ok', 'Selesai': 'ok', 'Berjalan': 'info', 'Terkirim': 'ok', 'Gagal': 'bad', 'Dibatalkan': 'netral', 'Terdaftar': 'ok', 'Tidak terdaftar': 'bad', 'Belum dicek': 'netral', 'Batal': 'netral', 'Ditutup': 'netral', 'Direncanakan': 'info' };
  const badge = (t, k) => '<span class="' + BADGE[k || STATUS[t] || 'netral'] + '">' + esc(t) + '</span>';

  const BTN = {
    primary: 'inline-flex items-center justify-center gap-2 bg-primary-container hover:bg-primary text-on-primary rounded-lg px-4 py-2.5 font-label-lg text-label-lg transition-colors shadow-sm',
    secondary: 'inline-flex items-center justify-center gap-2 border border-outline-variant text-on-surface hover:bg-surface-container-low rounded-lg px-4 py-2.5 font-label-lg text-label-lg transition-colors',
    danger: 'inline-flex items-center justify-center gap-2 bg-error hover:opacity-90 text-on-error rounded-lg px-4 py-2.5 font-label-lg text-label-lg transition-colors'
  };
  const INPUT = 'w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-fixed';

  const UI = {
    F, badge, BTN, INPUT, BADGE,
    ico(n, cls) { return '<span class="material-symbols-outlined ' + (cls || '') + '">' + n + '</span>'; },
    toast(msg, type) {
      let root = $('#toast-root'); if (!root) { root = document.createElement('div'); root.id = 'toast-root'; root.className = 'fixed bottom-6 right-4 sm:right-6 z-[90] flex flex-col gap-2 items-end pointer-events-none'; document.body.appendChild(root); }
      const el = document.createElement('div'), k = type === 'error' ? 'bg-error-container text-on-error-container' : type === 'info' ? 'bg-primary-fixed text-primary' : 'bg-secondary-container text-on-secondary-container';
      el.className = 'pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-md font-label-lg text-label-lg max-w-sm ' + k; el.setAttribute('role', 'status');
      el.innerHTML = '<span class="material-symbols-outlined">' + (type === 'error' ? 'error' : type === 'info' ? 'info' : 'check_circle') + '</span><span>' + esc(msg) + '</span>';
      root.appendChild(el); setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 320); }, type === 'error' ? 6000 : 3200);
    },
    // modal({judul, body(html), ok, batal, bahaya, lebar, onOk(modalEl)->Promise|false}) -> Promise<boolean>
    modal(o) {
      return new Promise(res => {
        const ov = document.createElement('div'); ov.className = 'fixed inset-0 z-[70] flex items-center justify-center p-4 bg-on-surface/40'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
        ov.innerHTML = '<div class="w-full ' + (o.lebar || 'max-w-md') + ' max-h-[90vh] flex flex-col bg-surface-container-lowest rounded-xl shadow-lg border border-outline-variant">' +
          '<div class="px-6 pt-5 pb-3 flex items-start justify-between gap-4"><h3 class="font-headline-sm text-headline-sm text-on-surface">' + esc(o.judul || '') + '</h3><button type="button" data-x class="p-1 rounded-full hover:bg-surface-container-low text-on-surface-variant" aria-label="Tutup"><span class="material-symbols-outlined">close</span></button></div>' +
          '<div class="px-6 pb-4 overflow-y-auto font-body-md text-body-md text-on-surface-variant" data-body>' + (o.body || '') + '</div>' +
          (o.tanpaTombol ? '' : '<div class="px-6 py-4 border-t border-outline-variant/60 flex justify-end gap-3"><button type="button" data-batal class="' + BTN.secondary + '">' + esc(o.batal || 'Batal') + '</button><button type="button" data-ok class="' + (o.bahaya ? BTN.danger : BTN.primary) + '">' + esc(o.ok || 'Simpan') + '</button></div>') + '</div>';
        const close = v => { ov.remove(); document.removeEventListener('keydown', esc_); res(v); }, esc_ = e => { if (e.key === 'Escape') close(false); };
        document.addEventListener('keydown', esc_); document.body.appendChild(ov);
        ov.addEventListener('click', async e => {
          if (e.target === ov || e.target.closest('[data-x],[data-batal]')) return close(false);
          const ok = e.target.closest('[data-ok]'); if (!ok) return;
          if (o.onOk) { ok.disabled = true; ok.classList.add('opacity-60'); try { const r = await o.onOk(ov); if (r === false) { ok.disabled = false; ok.classList.remove('opacity-60'); return; } } catch (er) { UI.toast(er.message || 'Gagal.', 'error'); ok.disabled = false; ok.classList.remove('opacity-60'); return; } }
          close(true);
        });
        if (o.onOpen) o.onOpen(ov); const f = ov.querySelector('input,select,textarea'); if (f && !o.tanpaFokus) f.focus();
      });
    },
    confirm(judul, pesan, o) { o = o || {}; return UI.modal({ judul: judul, body: '<p>' + esc(pesan) + '</p>', ok: o.ok || 'Ya, lanjutkan', bahaya: o.bahaya, onOk: o.onOk }); },
    // Isian alasan wajib. -> Promise<string|null>
    alasan(judul, label, o) {
      o = o || {}; let val = null;
      return UI.modal({ judul: judul, body: (o.info ? '<p class="mb-3">' + esc(o.info) + '</p>' : '') + '<label class="block font-label-lg text-label-lg text-on-surface mb-1.5">' + esc(label || 'Alasan') + '</label><textarea data-alasan rows="3" class="' + INPUT + '"></textarea><p data-err class="hidden mt-1 text-error font-body-sm text-body-sm">Wajib diisi.</p>', ok: o.ok || 'Simpan', bahaya: o.bahaya, onOk: m => { const v = m.querySelector('[data-alasan]').value.trim(); if (!v) { m.querySelector('[data-err]').classList.remove('hidden'); return false; } val = v; if (o.onOk) return o.onOk(v); } }).then(ok => ok ? val : null);
    },
    busy(btn, on, txt) { if (!btn) return; if (on) { btn._h = btn.innerHTML; btn.disabled = true; btn.classList.add('opacity-70'); btn.innerHTML = '<span class="material-symbols-outlined animate-spin">progress_activity</span> ' + esc(txt || 'Memproses…'); } else { btn.disabled = false; btn.classList.remove('opacity-70'); if (btn._h !== undefined) btn.innerHTML = btn._h; } },
    async run(btn, fn, txt) { UI.busy(btn, true, txt); try { return await fn(); } catch (e) { UI.toast(e.message || 'Gagal.', 'error'); return undefined; } finally { UI.busy(btn, false); } },
    loading(el, on) { if (!el) return; el.classList.toggle('animate-pulse', !!on); el.classList.toggle('pointer-events-none', !!on); el.style.opacity = on ? '.6' : ''; },
    debounce(fn, ms) { let t; return function () { const a = arguments, c = this; clearTimeout(t); t = setTimeout(() => fn.apply(c, a), ms || 300); }; },
    // ---- teks ----
    setText(root, sel, t) { const e = typeof sel === 'string' ? $(sel, root) : sel; if (e) e.textContent = t == null ? '' : t; return e; },
    leaf(td, t) { let e = td, n = 0; while (e.firstElementChild && n++ < 6) { const c = [...e.children].find(x => x.textContent.trim() !== '' && !x.matches('img,svg')) || e.firstElementChild; if (!c) break; e = c; } e.textContent = t == null ? '' : t; return e; },
    // Mesin isi-tabel: gandakan baris contoh desain. cols[i] : string | (item, td, tr) => string | {html} | undefined
    rows(tbody, items, cols, o) {
      o = o || {}; if (!tbody) return; const first = tbody.firstElementChild; if (!tbody._tpl && first) tbody._tpl = first.cloneNode(true); const tpl = tbody._tpl; if (!tpl) return;
      const frag = document.createDocumentFragment();
      if (!items.length) { const n = tpl.children.length, tr = document.createElement('tr'); tr.innerHTML = '<td colspan="' + n + '" class="px-4 py-10 text-center text-on-surface-variant font-body-md text-body-md">' + esc(o.kosong || 'Belum ada data.') + '</td>'; tbody.replaceChildren(tr); return; }
      items.forEach((it, i) => {
        const tr = tpl.cloneNode(true); tr.removeAttribute('data-sample');
        cols.forEach((c, ci) => { const td = tr.children[ci]; if (!td || c === undefined || c === null) return; const v = typeof c === 'function' ? c(it, td, tr, i) : c; if (v === undefined) return; if (v && typeof v === 'object' && 'html' in v) td.innerHTML = v.html; else UI.leaf(td, v); });
        if (o.onRow) o.onRow(it, tr, i); frag.appendChild(tr);
      });
      tbody.replaceChildren(frag);
    },
    // Pagination sederhana pada penampung (bilah bawah tabel)
    pager(host, st, onPage) {
      if (!host) return; const pages = Math.max(1, Math.ceil(st.total / st.per)); const dari = st.total ? (st.hal - 1) * st.per + 1 : 0, ke = Math.min(st.total, st.hal * st.per);
      host.innerHTML = '<div class="flex items-center justify-between gap-3 flex-wrap"><span class="font-body-sm text-body-sm text-on-surface-variant tabular-nums">Menampilkan ' + F.num(dari) + '–' + F.num(ke) + ' dari ' + F.num(st.total) + '</span><div class="flex items-center gap-1.5"><button data-p="prev" ' + (st.hal <= 1 ? 'disabled' : '') + ' class="px-3 py-1.5 rounded-lg border border-outline-variant font-label-md text-label-md disabled:opacity-40 hover:bg-surface-container-low">Sebelumnya</button><span class="px-2 font-label-md text-label-md tabular-nums">' + st.hal + ' / ' + pages + '</span><button data-p="next" ' + (st.hal >= pages ? 'disabled' : '') + ' class="px-3 py-1.5 rounded-lg border border-outline-variant font-label-md text-label-md disabled:opacity-40 hover:bg-surface-container-low">Berikutnya</button></div></div>';
      host.onclick = e => { const b = e.target.closest('[data-p]'); if (b && !b.disabled) onPage(st.hal + (b.dataset.p === 'next' ? 1 : -1)); };
    },
    // Paginasi bernomor mengikuti desain (tombol bulat). nav = elemen <nav>, info = elemen teks "Menampilkan …"
    pagerNum(nav, info, st, onPage) {
      const pages = Math.max(1, Math.ceil(st.total / st.per)), dari = st.total ? (st.hal - 1) * st.per + 1 : 0, ke = Math.min(st.total, st.hal * st.per);
      if (info) info.textContent = 'Menampilkan ' + dari + '-' + ke + ' dari ' + F.num(st.total);
      if (!nav) return; const set = new Set([1, 2, pages - 1, pages, st.hal - 1, st.hal, st.hal + 1]), arr = [...set].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b); let h = '', prev = 0;
      const on = 'w-8 h-8 rounded-full flex items-center justify-center bg-primary-container text-on-primary-container font-label-md text-label-md font-semibold', off = 'w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container font-label-md text-label-md transition-colors';
      arr.forEach(n => { if (prev && n - prev > 1) h += '<span class="px-1 text-on-surface-variant">…</span>'; h += '<button type="button" data-n="' + n + '" class="' + (n === st.hal ? on : off) + '">' + n + '</button>'; prev = n; });
      nav.innerHTML = h; nav.onclick = e => { const b = e.target.closest('[data-n]'); if (b) onPage(+b.dataset.n); };
    },
    // Isi <select> dari array [{v,t}] / string
    opts(sel, arr, ph) { if (!sel) return; const cur = sel.value; sel.innerHTML = (ph !== undefined ? '<option value="">' + esc(ph) + '</option>' : '') + arr.map(x => typeof x === 'string' ? '<option value="' + esc(x) + '">' + esc(x) + '</option>' : '<option value="' + esc(x.v) + '">' + esc(x.t) + '</option>').join(''); if (cur) sel.value = cur; },
    // ---- form ----
    fill(root, obj) { Object.keys(obj || {}).forEach(k => { const e = root.querySelector('#' + CSS.escape(k) + ',[name="' + k + '"]'); if (!e) return; if (e.type === 'checkbox') e.checked = !!obj[k]; else if (e.type === 'radio') { const r = root.querySelector('[name="' + k + '"][value="' + obj[k] + '"]'); if (r) r.checked = true; } else e.value = obj[k] == null ? '' : obj[k]; }); },
    // ---- berkas ----
    b64(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(file); }); },
    fotoPotret(file, W, H) { return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = W || 450; c.height = H || 600; const x = c.getContext('2d'), r = Math.max(c.width / img.width, c.height / img.height), sw = c.width / r, sh = c.height / r; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, c.width, c.height); c.toBlob(b => b ? res(b) : rej(new Error('Gagal memproses foto.')), 'image/jpeg', 0.86); }; img.onerror = () => rej(new Error('Berkas bukan gambar yang valid.')); img.src = URL.createObjectURL(file); }); },
    download(b64, nama, mime) { const bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); const u = URL.createObjectURL(new Blob([a], { type: mime || 'application/octet-stream' })), l = document.createElement('a'); l.href = u; l.download = nama; document.body.appendChild(l); l.click(); setTimeout(() => { l.remove(); URL.revokeObjectURL(u); }, 4000); },
    unduhHasil(h) { if (h && h.b64) UI.download(h.b64, h.nama, h.mime); },
    // ZIP tanpa kompresi (store). files: [{nama, b64}] -> Blob
    zip(files) {
      const enc = new TextEncoder(), T = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })(), crc = a => { let c = 0xFFFFFFFF; for (let i = 0; i < a.length; i++) c = T[(c ^ a[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
      const parts = [], cen = []; let off = 0; const u16 = n => [n & 255, (n >> 8) & 255], u32 = n => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255];
      files.forEach(f => { const bin = atob(f.b64), d = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) d[i] = bin.charCodeAt(i); const nm = enc.encode(f.nama), c = crc(d); const h = new Uint8Array([0x50, 0x4b, 3, 4, 20, 0, 0, 8, 0, 0, 0, 0, 0x21, 0, ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(nm.length), 0, 0]); parts.push(h, nm, d); cen.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0, 20, 0, 0, 8, 0, 0, 0, 0, 0x21, 0, ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(nm.length), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(off)]), nm); off += h.length + nm.length + d.length; });
      let cs = 0; cen.forEach(x => { cs += x.length; }); const end = new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(cs), ...u32(off), 0, 0]);
      return new Blob(parts.concat(cen, [end]), { type: 'application/zip' });
    },
    unduhBlob(blob, nama) { const u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = nama; document.body.appendChild(l); l.click(); setTimeout(() => { l.remove(); URL.revokeObjectURL(u); }, 4000); },
    // cetak lewat iframe tersembunyi (HTML + CSS @page)
    cetak(html, css) {
      const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
      const d = f.contentDocument; d.open(); const base = location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, ''); d.write('<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="' + base + 'css/tw.css"><link rel="stylesheet" href="' + base + 'css/app.css"><style>' + css + '</style></head><body>' + html + '</body></html>'); d.close();
      setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { UI.toast('Gagal membuka dialog cetak.', 'error'); } setTimeout(() => f.remove(), 60000); }, 400);
    },
    // delegasi event dengan pembersihan otomatis
    on(root, ev, sel, fn) { const h = e => { const t = e.target.closest(sel); if (t && root.contains(t)) fn(e, t); }; root.addEventListener(ev, h); return () => root.removeEventListener(ev, h); },
    galat(e, root) { UI.toast(e && e.message || 'Terjadi kesalahan.', 'error'); },
    stat(root, labelRe, val) { // ubah angka kartu statistik berdasarkan teks labelnya
      $$('p,span,div', root).forEach(el => {
        if (el.children.length || !labelRe.test(el.textContent.replace(/\s+/g, ' ').trim())) return;
        let card = el.parentElement, num = null;
        for (let i = 0; i < 4 && card && !num; i++, card = card.parentElement) num = [...card.querySelectorAll('p,span,div')].find(x => x.children.length === 0 && /^[\d.,\s%]+$/.test(x.textContent.trim()));
        if (num) num.textContent = val;
      });
    }
  };
  w.UI = UI;
})(window);
