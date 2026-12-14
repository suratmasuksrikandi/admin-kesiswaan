/* pages/admin-a.js — Dashboard (w_12) dan Data Siswa (w_13) */
(function () {
  'use strict';
  const { $, $$, esc, Sess, API, Router, Pages } = Core, F = UI.F;
  const NIL = v => (v === undefined || v === null || v === '') ? '-' : v;
  // ================= DASHBOARD =================
  Pages['dashboard'] = {
    mount(root, ctx) {
      const stat = (re, v) => UI.stat(root, re, v);
      const draw = d => {
        if (!ctx.alive()) return;
        stat(/^Siswa Aktif$/, F.num(d.total.JM)); stat(/^Laki-laki$/, F.num(d.total.L)); stat(/^Perempuan$/, F.num(d.total.P)); stat(/^Jumlah Kelas$/, F.num(d.jumlahKelas)); stat(/^Menunggu\s+Verifikasi$/, F.num(d.menungguVerifikasi)); stat(/^Berkas Belum\s+Lengkap$/, F.num(d.berkasBelumLengkap));
        // batang per kelas
        const cap = root.querySelector('.h-48.flex.items-end'); if (cap) {
          const maks = Math.max.apply(null, d.kelas.map(k => k.JM).concat([1])); cap.previousElementSibling.querySelector('p').textContent = d.kelas.length ? 'Distribusi rombel ' + d.kelas[0].nama + ' s.d. ' + d.kelas[d.kelas.length - 1].nama : 'Belum ada kelas';
          cap.innerHTML = d.kelas.length ? d.kelas.map(k => '<div class="flex-1 flex flex-col items-center gap-1 group min-w-0"><div class="w-full bg-primary-container rounded-t-sm group-hover:bg-primary transition-colors" style="height:' + Math.max(3, Math.round(k.JM / maks * 128)) + 'px" title="' + esc(k.nama) + ': ' + k.JM + ' siswa"></div><span class="text-label-sm font-label-sm text-on-surface-variant truncate max-w-full">' + esc(k.nama) + '</span></div>').join('') : '<p class="m-auto text-on-surface-variant font-body-md text-body-md">Belum ada kelas.</p>';
        }
        // donat
        const T = d.total.JM || 0, pl = T ? Math.round(d.total.L * 100 / T) : 0, don = root.querySelector('[style*="conic-gradient"]');
        if (don) { don.style.background = T ? 'conic-gradient(#5B8DB8 0% ' + pl + '%, #6FBF9D ' + pl + '% 100%)' : '#e1e8f0'; don.querySelector('.tabular-nums').textContent = F.num(T); const lg = don.parentElement.querySelectorAll('.space-y-3 > div'); if (lg[0]) { lg[0].querySelector('.text-label-md').textContent = 'Laki-laki (' + pl + '%)'; lg[0].querySelector('.text-body-sm').textContent = F.num(d.total.L) + ' siswa'; } if (lg[1]) { lg[1].querySelector('.text-label-md').textContent = 'Perempuan (' + (T ? 100 - pl : 0) + '%)'; lg[1].querySelector('.text-body-sm').textContent = F.num(d.total.P) + ' siswa'; } }
        // garis mutasi
        const svg = root.querySelector('svg.overflow-visible'); if (svg) {
          const mx = Math.max.apply(null, d.tren.map(t => Math.max(t.masuk, t.keluar)).concat([5])), pts = k => d.tren.map((t, i) => (10 + i * (345 / 11)).toFixed(1) + ',' + (100 - (t[k] / mx) * 80).toFixed(1)).join(' '), pl2 = svg.querySelectorAll('polyline');
          if (pl2[0]) pl2[0].setAttribute('points', pts('masuk')); if (pl2[1]) pl2[1].setAttribute('points', pts('keluar'));
          const lab = svg.parentElement.querySelectorAll('.justify-between span'); d.tren.forEach((t, i) => { if (lab[i]) lab[i].textContent = t.label; });
          const sub = svg.closest('.rounded-xl').querySelector('h2 + p'); if (sub) sub.textContent = 'Periode ' + d.tren[0].label + ' s.d. ' + d.tren[11].label + ' (TP ' + d.tp + ')';
        }
        // tabel menunggu verifikasi
        const tb = root.querySelector('tbody'); if (tb) {
          UI.rows(tb, d.terbaru, [it => ({ html: '<span class="font-semibold text-on-surface">' + esc(it.nama) + '</span>' }), it => it.kelas, it => F.tgl((it.waktu || '').slice(0, 10)) || '-', (it, td) => { td.innerHTML = '<button type="button" data-nisn="' + esc(it.nisn) + '" class="px-3 py-1.5 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-low font-label-md text-label-md transition-colors">Periksa</button>'; }], { kosong: 'Tidak ada daftar ulang yang menunggu.' });
          const sub = tb.closest('.rounded-xl').querySelector('h2 + p, h2 ~ p'); if (sub) sub.textContent = d.menungguVerifikasi + ' menunggu — ' + d.terbaru.length + ' terbaru';
        }
        // konfirmasi tahunan
        $$('.space-y-4 > div, .space-y-5 > div', root).forEach(row => { const lbl = row.textContent.match(/Kelas (XII|XI|X)\b/); if (!lbl) return; const k = d.konfTingkat[lbl[1]] || { persen: 0 }, sp = row.querySelectorAll('span'); if (sp[1]) sp[1].textContent = k.persen + '%'; const bar = row.querySelector('[style*="width"]'); if (bar) bar.style.width = k.persen + '%'; });
        $$('p', root).forEach(p => { if (/Terakhir diperbarui/.test(p.textContent)) p.textContent = 'Terakhir diperbarui: ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.') + ' WIB'; });
      };
      API.read('dash', {}, draw, { ttl: 20000 }).catch(e => UI.toast(e.message, 'error'));
      UI.on(root, 'click', '[data-nisn]', (e, b) => Router.go('/verifikasi?nisn=' + b.dataset.nisn));
      $$('a', root).forEach(a => { if (/Lihat Semua/.test(a.textContent)) a.setAttribute('href', '#/verifikasi'); });
      const AC = { 'Impor Data': '/impor', 'Tambah Siswa Pindahan': '/mutasi', 'Cetak Buku Induk': '/induk', 'Cetak Absen': '/absen' };
      $$('button,a', root).forEach(b => { const p = AC[b.textContent.replace(/[a-z_]+\s/, m => m.length > 14 ? '' : '').trim()] || AC[(b.querySelector('span:last-child') || b).textContent.trim()]; if (p) b.addEventListener('click', e => { e.preventDefault(); Router.go(p); }); });
    }
  };
  // ================= DATA SISWA =================
  Pages['siswa'] = {
    mount(root, ctx) {
      const st = { hal: 1, per: 25, q: '', filter: {}, urut: 'nama' }, sel = $$('select', root), inp = $('input[type=text]', root), tb = $('tbody', root), nav = $('nav[aria-label="Paginasi"]', root), info = nav.parentElement.firstElementChild;
      const [sAng, sKel, sSts, sSis] = sel; let rows = [];
      $('#selection-bar', root).classList.add('hidden');
      const load = () => { UI.loading(tb, true); return API.read('siswa.daftar', { q: st.q, filter: st.filter, hal: st.hal, per: st.per, urut: st.urut }, d => { if (!ctx.alive()) return; UI.loading(tb, false); draw(d); }, { ttl: 15000 }).catch(e => { UI.loading(tb, false); UI.toast(e.message, 'error'); }); };
      const draw = d => {
        rows = d.baris;
        if (d.opsi && !sAng._f) { sAng._f = 1; UI.opts(sAng, d.opsi.angkatan.map(a => ({ v: a, t: a + '/' + (+a + 1) })), 'Semua Angkatan'); UI.opts(sKel, d.opsi.kelas.map(k => ({ v: k.id, t: k.nama })), 'Semua Kelas'); sSis.innerHTML = '<option value="Aktif">Aktif</option><option value="Lulus">Lulus</option><option value="Mutasi keluar">Mutasi</option><option value="">Semua</option>'; }
        UI.rows(tb, d.baris, [() => undefined, (it, td, tr, i) => (st.hal - 1) * st.per + i + 1, it => it.nisn, it => NIL(it.nis), it => it.nama, it => it.jkl, it => NIL(it.kelas), it => it.nik || '-', it => ({ html: UI.badge(it.status) }), (it, td) => { const bar = td.querySelector('[style*="width"]'); bar.style.width = it.persen + '%'; bar.className = 'h-full rounded-full ' + (it.persen >= 90 ? 'bg-secondary' : it.persen >= 60 ? 'bg-primary-container' : 'bg-tertiary-fixed-dim'); td.querySelector('span').textContent = it.persen + '%'; return undefined; }, (it, td) => { const a = $$('a', td); a[0].href = '#/siswa/' + it.nisn; a[1].href = '#/siswa/' + it.nisn + '?edit=1'; return undefined; }], { kosong: 'Tidak ada siswa yang cocok dengan pencarian.', onRow: (it, tr) => { const c = $('input[type=checkbox]', tr); c.checked = false; c.dataset.nisn = it.nisn; } });
        UI.pagerNum(nav, info, d, n => { st.hal = n; load(); }); const t = $('#select-all', root); if (t) t.checked = false; window.updateSelectionBar();
        const sub = $('h1 + p', root); if (sub) sub.textContent = 'Kelola data induk siswa, verifikasi daftar ulang, dan kelengkapan berkas — ' + F.num(d.ringkas.total) + ' siswa.';
      };
      const reset = () => { st.hal = 1; load(); };
      inp.addEventListener('input', UI.debounce(() => { st.q = inp.value.trim(); reset(); }, 350));
      sAng.onchange = () => { st.filter.angkatan = sAng.value; reset(); }; sKel.onchange = () => { st.filter.kelas = sKel.value; reset(); }; sSts.onchange = () => { st.filter.status = sSts.value; reset(); }; sSis.onchange = () => { st.filter.siswa = sSis.value; reset(); };
      st.filter.siswa = 'Aktif';
      root.addEventListener('chip', e => { const chips = $$('button[data-active]', root); st.filter.peringatan = chips[0].dataset.active === 'true'; st.filter.berkasKurang = chips[1].dataset.active === 'true'; reset(); });
      const btns = $$('main > div:first-child button, .flex.items-center.gap-3 button', root);
      $$('button', root).forEach(b => { const t = b.textContent; if (/Impor Data/.test(t) && !b.closest('table')) b.onclick = () => Router.go('/impor'); else if (/^\s*download\s*Ekspor\s*$/.test(t.replace(/\s+/g, ' ')) || t.trim().endsWith('Ekspor')) b.onclick = () => UI.run(b, async () => { const r = await API.call('laporan.ekspor', { jenis: 'siswa', format: 'xlsx' }); UI.unduhHasil(r.data); }, 'Menyiapkan…'); else if (/Ekspor Terpilih/.test(t)) b.onclick = () => { const ns = $$('tbody input:checked', root).map(c => c.dataset.nisn), pil = rows.filter(r => ns.indexOf(r.nisn) > -1), csv = ['NISN;NIS;Nama;L/P;Kelas;Status'].concat(pil.map(r => [r.nisn, r.nis, r.nama, r.jkl, r.kelas, r.status].join(';'))).join('\n'); UI.download(btoa(unescape(encodeURIComponent('\ufeff' + csv))), 'siswa_terpilih.csv', 'text/csv'); }; });
      tb.addEventListener('change', e => { if (e.target.type === 'checkbox') window.updateSelectionBar(); });
      load();
    }
  };
})();
