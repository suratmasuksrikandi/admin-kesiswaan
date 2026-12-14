/* pages/auth.js — Masuk & Wajib Ganti Kata Sandi (tampilan: w_01, w_02) */
(function () {
  'use strict';
  const { $, $$, esc, Sess, API, Router } = Core;
  window.togglePassword = function (id, icon) { const i = document.getElementById(id), e = document.getElementById(icon); if (!i) return; const show = i.type === 'password'; i.type = show ? 'text' : 'password'; if (e) e.textContent = show ? 'visibility_off' : 'visibility'; };
  const ALERT = 'flex items-start gap-2.5 p-3 rounded-lg border font-body-md text-body-md ';
  function alertBox(root, kind, msg) {
    let a = $('#login-alert', root);
    if (!msg) { if (a) a.remove(); return; }
    if (!a) { a = document.createElement('div'); a.id = 'login-alert'; a.setAttribute('role', 'alert'); const f = $('form', root); f.insertBefore(a, f.firstElementChild); }
    a.className = ALERT + (kind === 'lock' ? 'bg-error-container border-error/30 text-on-error-container' : 'bg-error-container border-error/30 text-on-error-container');
    a.innerHTML = '<span class="material-symbols-outlined text-lg shrink-0">' + (kind === 'lock' ? 'lock' : 'error') + '</span><span>' + esc(msg) + '</span>';
  }
  function afterLogin(d) {
    Sess.save({ token: d.token, role: d.role, nama: d.nama, id: d.role === 'SW' ? d.nisn : d.email, tp: d.tp, izin: d.izin || [], wajibGanti: !!d.wajibGanti, peran: d.peran || '' });
    API.warm();
    const ids = d.role === 'SW' ? ['beranda', 'langkah-a', 'langkah-b', 'langkah-c', 'langkah-d', 'langkah-h', 'langkah-efg', 'berkas', 'tinjau', 'konfirmasi', 'cetak-saya'] : d.role === 'KS' ? ['dashboard-ks'] : ['dashboard', 'siswa', 'siswa-detail', 'verifikasi', 'kelas', 'rombel', 'rekap', 'laporan', 'mutasi-masuk', 'klaper', 'pengaturan', 'akun'];
    Router.prefetchViews(ids);
    if (d.wajibGanti) Router.go('/ganti-sandi'); else Router.go(Router.home());
    if (d.role === 'SW') API.prefetch('du.get', {}); else if (d.role === 'KS') API.prefetch('dash.ks', {}); else if ((d.izin || []).indexOf('dashboard') > -1) API.prefetch('dash', {});
  }
  Core.Pages['masuk'] = {
    mount(root) {
      if (Sess.token) { Router.go(Router.home(), true); return; }
      const tS = $('#tab-siswa', root), tF = $('#tab-staf', root), fN = $('#field-nisn', root), fE = $('#field-email', root), pw = $('#password', root), lbl = $('#label-password', root), help = $('#helper-password', root), form = $('form', root);
      const ACT = tS.className, INA = tF.className; let mode = 'siswa';
      const sw = m => { mode = m; tS.className = m === 'siswa' ? ACT : INA; tF.className = m === 'siswa' ? INA : ACT; fN.classList.toggle('hidden', m !== 'siswa'); fE.classList.toggle('hidden', m === 'siswa'); lbl.textContent = m === 'siswa' ? 'Kata Sandi / Tanggal Lahir (untuk login pertama)' : 'Kata Sandi'; help.classList.toggle('hidden', m !== 'siswa'); alertBox(root, '', ''); (m === 'siswa' ? $('#nisn', root) : $('#email', root)).focus(); };
      window.switchTab = sw; tS.onclick = () => sw('siswa'); tF.onclick = () => sw('staf');
      const em = localStorage.getItem('ak_email'); if (em) $('#email', root).value = em;
      $('#nisn', root).addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10); });
      const btn = $('button[type=submit]', root), btnH = btn.innerHTML;
      form.addEventListener('submit', async ev => {
        ev.preventDefault(); alertBox(root, '', '');
        const nisn = $('#nisn', root).value.trim(), email = $('#email', root).value.trim(), sandi = pw.value;
        if (mode === 'siswa' && nisn.length !== 10) return alertBox(root, 'err', 'NISN harus 10 digit.');
        if (mode === 'staf' && !email) return alertBox(root, 'err', 'Email wajib diisi.'); if (!sandi) return alertBox(root, 'err', 'Kata sandi wajib diisi.');
        btn.disabled = true; btn.classList.add('opacity-70'); btn.innerHTML = '<span class="material-symbols-outlined animate-spin-slow">progress_activity</span> Memproses…';
        try {
          const r = await API.call(mode === 'siswa' ? 'auth.loginSiswa' : 'auth.loginStaf', mode === 'siswa' ? { nisn: nisn, sandi: sandi } : { email: email, sandi: sandi });
          if (mode === 'staf') localStorage.setItem('ak_email', email); afterLogin(r.data);
        } catch (e) {
          alertBox(root, e.code === 'LOCK' ? 'lock' : 'err', e.message);
          if (e.code === 'LOCK') { $$('input', form).forEach(i => i.disabled = true); btn.disabled = true; setTimeout(() => { $$('input', form).forEach(i => i.disabled = false); btn.disabled = false; btn.classList.remove('opacity-70'); }, Math.min(15, (e.res && e.res.menit) || 15) * 60000); }
          else { btn.disabled = false; pw.value = ''; pw.focus(); }
          btn.classList.remove('opacity-70'); btn.innerHTML = btnH;
        }
      });
      $$('a', form).forEach(a => a.addEventListener('click', e => e.preventDefault()));
      (Core.Sess.d ? null : $('#nisn', root)).focus();
    }
  };
  Core.Pages['ganti-sandi'] = {
    mount(root) {
      const n = $('#new-password', root), c = $('#confirm-password', root), form = $('#password-form', root), bars = $$('.h-1\\.5', root).slice(0, 4), lab = bars.length ? bars[0].parentElement.nextElementSibling.firstElementChild : null, rules = $$('.bg-surface-container-low .flex.items-start', root);
      n.value = ''; c.value = ''; if (!Sess.token) return Router.go('/masuk', true);
      const mark = (row, ok) => { if (!row) return; const ic = row.querySelector('.material-symbols-outlined'); ic.textContent = ok ? 'check_circle' : 'radio_button_unchecked'; ic.classList.toggle('text-secondary', ok); ic.classList.toggle('text-outline', !ok); ic.style.fontVariationSettings = ok ? "'FILL' 1" : ''; };
      const nilai = () => { const v = n.value, a = v.length >= 8, b = /[A-Za-z]/.test(v) && /\d/.test(v), cc = v.length > 0 && v === c.value; let sc = (a ? 1 : 0) + (b ? 1 : 0) + (v.length >= 12 ? 1 : 0) + (/[^A-Za-z0-9]/.test(v) ? 1 : 0); if (!a) sc = Math.min(sc, 1); return { a: a, b: b, c: cc, sc: sc }; };
      const upd = () => {
        const x = nilai(); bars.forEach((el, i) => { el.className = 'h-1.5 rounded-full ' + (i < x.sc ? (x.sc <= 1 ? 'bg-error' : x.sc === 2 ? 'bg-tertiary-fixed-dim' : 'bg-secondary') : 'bg-surface-container-high'); });
        if (lab) { lab.textContent = !n.value ? '' : x.sc <= 1 ? 'Lemah' : x.sc === 2 ? 'Sedang' : 'Kuat'; }
        mark(rules[0], x.a); mark(rules[1], x.b); if (rules[2]) mark(rules[2], x.c);
        const ok = x.a && x.b && x.c, sb = $('button[type=submit]', form); sb.disabled = !ok; sb.className = ok ? 'w-full bg-primary-container text-on-primary hover:bg-primary font-label-lg text-label-lg py-2.5 px-4 rounded-lg transition-colors cursor-pointer' : 'w-full bg-surface-container-high text-outline font-label-lg text-label-lg py-2.5 px-4 rounded-lg cursor-not-allowed transition-colors';
      };
      n.addEventListener('input', upd); c.addEventListener('input', upd); upd();
      const btn = $('button[type=submit]', form) || $('button:not([type=button])', form);
      form.addEventListener('submit', async e => {
        e.preventDefault(); const x = nilai(); if (!x.a || !x.b) return UI.toast('Kata sandi minimal 8 karakter dan memuat huruf serta angka.', 'error'); if (n.value !== c.value) return UI.toast('Konfirmasi kata sandi tidak sama.', 'error');
        await UI.run(btn, async () => { const r = await API.write('auth.ganti', { lama: '', baru: n.value, ulang: c.value }); Sess.patch({ token: r.data.token, wajibGanti: false }); UI.toast('Kata sandi berhasil diganti.'); Router.go(Router.home()); }, 'Menyimpan…');
      });
    }
  };
})();
