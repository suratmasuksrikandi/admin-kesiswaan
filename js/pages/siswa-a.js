/* pages/siswa-a.js — Beranda Daftar Ulang (w_03) dan Langkah A–H (w_04…w_07) */
(function () {
  'use strict';
  const { $, $$, esc, Sess, API, Router, Pages } = Core, F = UI.F;
  const ORDER = ['a', 'b', 'c', 'd', 'efg', 'h'], ROUTE = { a: '/langkah/a', b: '/langkah/b', c: '/langkah/c', d: '/langkah/d', efg: '/langkah/efg', h: '/langkah/h' };
  const STEPLBL = { A: ['/langkah/a'], B: ['/langkah/b'], C: ['/langkah/c'], D: ['/langkah/d'], E: ['/langkah/efg?p=ayah'], F: ['/langkah/efg?p=ibu'], G: ['/langkah/efg?p=wali'], H: ['/langkah/h'] };
  const JK = { 'Laki-laki': 'L', 'Perempuan': 'P', 'L': 'L', 'P': 'P' };
  // pemetaan: id/name elemen -> kunci server. {k, jk:true (radio L/P)}
  const MAP = {
    a: { nama_lengkap: 'nama_siswa', nama_panggilan: 'panggilan_siswa', jenis_kelamin: { k: 'jkl_siswa', jk: 1 }, tempat_lahir: 'tmplahir_siswa', akta_lahir: 'noakte_siswa', agama: 'agama_siswa', kewarganegaraan: 'wn_siswa', no_kk: 'nokk_siswa', nik: 'nik_siswa', anak_ke: 'anakke_siswa', saudara_kandung: 'saudarakandung_siswa', saudara_tiri: 'saudaratiri_siswa', saudara_angkat: 'saudaraangkat_siswa', status_yatim: 'yatim_siswa', bahasa: 'bahasa_siswa', no_kip: 'nokip_siswa', kebutuhan_khusus: 'kebutuhan_siswa' },
    b: { jalan: 'jalan_siswa', rt: 'rt_siswa', rw: 'rw_siswa', provinsi: 'provinsi_siswa', kabupaten: 'kabupaten_siswa', kecamatan: 'kecamatan_siswa', desa: 'desa_siswa', kodepos: 'kodepos_siswa', telepon: 'hp_siswa', jarak: 'jarak_siswa', tinggal_dengan: 'tinggal_siswa', transportasi: 'moda_siswa' },
    c: { golongan_darah: 'gol_siswa', tinggi_badan: 'tbadan_siswa', berat_badan: 'bbadan_siswa', penyakit: 'penyakit_siswa', kelainan_jasmani: 'kelainan_siswa' },
    d: { 'asal-sekolah': 'asalsekolah_siswa', 'nomor-ijazah': 'nosttb_siswa', 'tanggal-ijazah': 'tglsttb_siswa', 'lama-belajar': 'lamabelajar_siswa', 'pindahan-sekolah': 'pindahdari_siswa', 'alasan-pindah': 'pindahalasan_siswa' },
    h: { kesenian: 'kesenian_siswa', olahraga: 'olahraga_siswa', organisasi: 'organisasi_siswa', lain_lain: 'lainnya_siswa' }
  };
  const CAP = { a: 'A', b: 'B', c: 'C', d: 'D', h: 'H' };
  function ctl(root, key) { const byId = root.querySelector('[id="' + key + '"]'); if (byId && byId.type !== 'radio') return [byId]; const g = $$('[name="' + key + '"]', root); return g.length ? g : (byId ? [byId] : []); }
  function getVal(els, spec) { const e = els[0]; let v; if (e.type === 'radio') { const c = els.filter(x => x.checked)[0]; v = c ? c.value : ''; } else if (e.type === 'checkbox') v = e.checked ? 'YA' : ''; else v = e.value; if (spec && spec.jk) v = JK[v] || ''; return v; }
  function setVal(els, spec, v) { const e = els[0]; v = v == null ? '' : v; if (spec && spec.jk) v = v === 'L' ? 'Laki-laki' : v === 'P' ? 'Perempuan' : ''; if (e.type === 'radio') { const norm = x => String(x).toLowerCase().replace(/\s+/g, ''); let hit = els.find(x => norm(x.value) === norm(v)); els.forEach(x => { x.checked = x === hit; }); } else if (e.type === 'checkbox') e.checked = !!v; else if (e.tagName === 'SELECT') { if (v && ![...e.options].some(o => o.value === v || o.text === v)) e.add(new Option(v, v)); e.value = v; } else e.value = v; }
  function errAt(root, el, msg) {
    const g = el.closest('div:has(> label), div') || el.parentElement; let box = (el._errBox); if (!msg) { if (box) box.remove(); el._errBox = null; el.classList.remove('border-error'); return; }
    if (!box) { box = document.createElement('p'); box.className = 'mt-1 flex items-center gap-1 text-error font-body-sm text-body-sm'; box.dataset.err = '1'; const grp = el.type === 'radio' ? el.closest('div').parentElement : (el.parentElement.querySelector('.material-symbols-outlined') && el.parentElement !== g ? el.parentElement.parentElement : el.parentElement); grp.appendChild(box); el._errBox = box; }
    box.innerHTML = '<span class="material-symbols-outlined text-base">error</span>' + esc(msg); if (el.type !== 'radio') el.classList.add('border-error');
  }
  async function simpanStatus(el, kind, t) { if (!el) return; const ic = el.firstElementChild, tx = el.lastElementChild; if (kind === 'saving') { ic.textContent = 'sync'; tx.textContent = 'Menyimpan…'; } else if (kind === 'ok') { ic.textContent = 'cloud_done'; tx.textContent = 'Draf tersimpan ' + t; } else { ic.textContent = 'cloud_off'; tx.textContent = 'Gagal menyimpan — coba lagi'; } }
  const jam = () => new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
  const kunciInfo = (root, msg) => { if ($('#banner-kunci', root)) return; const m = $('section', root) || root, b = document.createElement('div'); b.id = 'banner-kunci'; b.className = 'mb-4 flex items-start gap-2.5 p-3 rounded-lg bg-primary-fixed text-primary font-body-md text-body-md'; b.innerHTML = '<span class="material-symbols-outlined">lock</span><span>' + esc(msg) + '</span>'; m.insertBefore(b, m.firstChild); };

  function stepper(root, aktif) {
    const links = $$('aside ol a', root), map = ['/langkah/a', '/langkah/b', '/langkah/c', '/langkah/d', '/langkah/efg?p=ayah', '/langkah/efg?p=ibu', '/langkah/efg?p=wali', '/langkah/h']; links.forEach((a, i) => { a.setAttribute('href', '#' + map[i]); });
    const sub = $('aside p + p', root); if (sub) sub.textContent = 'Langkah ' + (aktif) + ' dari 8';
  }
  // ---------- Formulir langkah sederhana (A, B, C, D, H) ----------
  function stepSimple(step) {
    return {
      async mount(root, ctx) {
        const map = MAP[step], bag = CAP[step]; let S = null, dirty = {}, timer = null, locked = false, perb = {};
        stepper(root, ORDER.indexOf(step) + (step === 'h' ? 3 : step === 'efg' ? 5 : 1));
        $$('p', root).forEach(p => { const sp = p.firstElementChild; if (sp && /^(error|warning)$/.test(sp.textContent.trim())) p.remove(); }); $$('div', root).forEach(d => { const sp = d.firstElementChild; if (sp && d.children.length === 2 && /^warning$/.test(sp.textContent.trim())) d.remove(); });
        const st = $('#draft-status', root) || $('[id*=draft]', root);
        const apply = d => {
          S = d; const s = d.siswa; locked = ['Dikirim', 'Terverifikasi'].indexOf(s.status_data) > -1 && s.unlocked !== 'YA'; perb = {}; (d.catatan || []).forEach(c => { perb[c.kode] = c.catatan; });
          Object.keys(map).forEach(id => { const spec = map[id], k = typeof spec === 'string' ? spec : spec.k, els = ctl(root, id); if (!els.length) return; if (!els[0]._f || !dirty[k]) setVal(els, spec, s[k]); els[0]._f = 1; const ro = ['nisn', 'tanggal_lahir'].indexOf(id) > -1; const kunci = locked || (s.status_data === 'Perlu perbaikan' && s.unlocked !== 'YA' && !(k in perb)); els.forEach(e => { e.disabled = kunci || e.readOnly; if (!ro && kunci) e.classList.add('opacity-70'); }); });
          const n = ctl(root, 'nisn')[0]; if (n) n.value = s.nisn; const t = ctl(root, 'tanggal_lahir')[0]; if (t) t.value = F.dmy(s.tgllahir_siswa);
          if (locked) kunciInfo(root, s.status_data === 'Terverifikasi' ? 'Data Anda sudah terverifikasi dan dikunci. Hubungi staf kesiswaan bila ada yang perlu diubah.' : 'Data sudah dikirim dan sedang menunggu verifikasi.'); else if (s.status_data === 'Perlu perbaikan') kunciInfo(root, 'Perbaiki isian yang ditandai oleh staf, lalu kirim ulang dari halaman Tinjau dan Kirim.');
          if (s.diubah && /^\d{4}-\d{2}-\d{2}T(\d{2}):(\d{2})/.test(s.diubah)) simpanStatus(st, 'ok', s.diubah.slice(11, 16).replace(':', '.')); else if (st) simpanStatus(st, 'ok', '—');
          tampilGalat(d);
        };
        const tampilGalat = d => {
          const galat = {}; (d.galat || []).forEach(g => { galat[g.kode] = g.pesan; }); const warn = {}; (d.peringatan || []).forEach(g => { warn[g.kode] = g.pesan; });
          Object.keys(map).forEach(id => { const spec = map[id], k = typeof spec === 'string' ? spec : spec.k, els = ctl(root, id); if (!els.length) return; const touched = els[0]._t || perb[k]; errAt(root, els[0], perb[k] ? 'Catatan staf: ' + perb[k] : (touched && galat[k]) || (warn[k] && els[0].value ? warn[k] : '')); });
        };
        const kumpul = () => { const o = {}; Object.keys(dirty).forEach(k => { o[k] = dirty[k]; }); return o; };
        const simpan = async (diam) => {
          clearTimeout(timer); const data = kumpul(); if (!Object.keys(data).length && diam) return; dirty = {}; simpanStatus(st, 'saving');
          try { const r = await API.write('du.simpan', { bagian: bag, data: data }); simpanStatus(st, 'ok', jam()); API.read('du.get', {}, d => { if (ctx.alive()) apply(d); }, { force: true }); if (!diam) UI.toast('Draf tersimpan.'); } catch (e) { simpanStatus(st, 'err'); Object.assign(dirty, data); UI.toast(e.message, 'error'); throw e; }
        };
        root.addEventListener('input', e => { const id = e.target.name && map[e.target.name] ? e.target.name : e.target.id; const spec = map[id]; if (!spec || e.target.disabled) return; const k = typeof spec === 'string' ? spec : spec.k; const els = ctl(root, id); dirty[k] = getVal(els, spec); els[0]._t = 1; clearTimeout(timer); timer = setTimeout(() => simpan(true).catch(() => {}), 1000); });
        root.addEventListener('change', e => { if (e.target.type === 'radio' || e.target.tagName === 'SELECT') e.target.dispatchEvent(new Event('input', { bubbles: true })); });
        // tombol
        const idx = ORDER.indexOf(step), nextRoute = idx < ORDER.length - 1 ? ROUTE[ORDER[idx + 1]] : '/berkas', prevRoute = idx > 0 ? ROUTE[ORDER[idx - 1]] : '/beranda';
        $$('button', root).forEach(b => { const t = b.textContent.replace(/\s+/g, ' ').trim(); if (/Simpan Draf/.test(t)) b.onclick = () => UI.run(b, () => simpan(false), 'Menyimpan…'); else if (/Sebelumnya/.test(t)) b.onclick = async () => { try { await simpan(true); } catch (e) {} Router.go(prevRoute); }; else if (/^(Lanjut|Simpan dan Lanjut)/.test(t)) b.onclick = async () => { $$('input,select,textarea', root).forEach(x => { x._t = 1; }); try { await simpan(true); } catch (e) { return; } const d = (await API.call('du.get', {})).data; apply(d); const bagErr = (d.galat || []).filter(g => g.bagian === bag); if (bagErr.length && !locked) { UI.toast('Masih ada ' + bagErr.length + ' isian yang perlu dilengkapi pada bagian ini. Anda tetap dapat melanjutkan.', 'info'); } Router.go(nextRoute); }; });
        $$('form', root).forEach(f => f.addEventListener('submit', e => e.preventDefault()));
        await specialInit(step, root, ctx, () => S, dirty);
        API.read('du.get', {}, d => { if (ctx.alive()) apply(d); }, { ttl: 5000 }).catch(e => UI.toast(e.message, 'error'));
      },
      unmount() { }
    };
  }
  // inisialisasi khusus per langkah (wilayah bertingkat, asal sekolah, KIP)
  async function specialInit(step, root, ctx, getS, dirty) {
    if (step === 'b') {
      const lv = [['provinsi', ['provinsi']], ['kabupaten', ['provinsi']], ['kecamatan', ['provinsi', 'kabupaten']], ['desa', ['provinsi', 'kabupaten', 'kecamatan']]];
      const el = n => $('#' + n, root) || $('[name="' + n + '"]', root);
      const muat = async (level) => { const sel = el(level); if (!sel) return; const q = { level: level }; (lv.find(x => x[0] === level)[1]).forEach(p => { q[p] = el(p) ? el(p).value : ''; }); if (level !== 'provinsi' && !q[lv.find(x => x[0] === level)[1].slice(-1)[0]]) return; try { const r = await API.call('ref.wilayah', q); const cur = sel.value; if (!r.data.length) { if (sel.tagName === 'SELECT') { const inp = document.createElement('input'); inp.type = 'text'; inp.id = sel.id; inp.name = sel.name; inp.className = sel.className; inp.placeholder = 'Ketik ' + level; inp.value = cur; sel.replaceWith(inp); } return; } if (sel.tagName === 'SELECT') { sel.innerHTML = '<option value="">Pilih ' + level + '</option>' + r.data.map(x => '<option>' + esc(x) + '</option>').join(''); if (cur && r.data.indexOf(cur) < 0) sel.add(new Option(cur, cur)); sel.value = cur; } } catch (e) {} };
      const kids = { provinsi: ['kabupaten', 'kecamatan', 'desa'], kabupaten: ['kecamatan', 'desa'], kecamatan: ['desa'] };
      root.addEventListener('change', e => { const n = e.target.id || e.target.name; if (kids[n]) { kids[n].forEach(k => { const x = el(k); if (x && x.tagName === 'SELECT') x.value = ''; }); muat(kids[n][0]); } });
      API.read('du.get', {}, async d => { await muat('provinsi'); const s = d.siswa; ['provinsi', 'kabupaten', 'kecamatan', 'desa'].forEach(n => { const x = el(n); if (x && s[n + '_siswa']) { if (x.tagName === 'SELECT' && ![...x.options].some(o => o.value === s[n + '_siswa'])) x.add(new Option(s[n + '_siswa'], s[n + '_siswa'])); x.value = s[n + '_siswa']; } }); if (s.provinsi_siswa) await muat('kabupaten'); if (s.kabupaten_siswa) await muat('kecamatan'); if (s.kecamatan_siswa) await muat('desa'); ['provinsi', 'kabupaten', 'kecamatan', 'desa'].forEach(n => { const x = el(n); if (x && s[n + '_siswa']) x.value = s[n + '_siswa']; }); }, { ttl: 60000 });
    }
    if (step === 'd') {
      const inp = $('#asal-sekolah', root); if (inp) { const dl = document.createElement('datalist'); dl.id = 'dl-sekolah'; inp.setAttribute('list', 'dl-sekolah'); inp.after(dl); inp.addEventListener('input', UI.debounce(async () => { try { const r = await API.call('ref.sekolah', { q: inp.value }); dl.innerHTML = r.data.map(n => '<option value="' + esc(n) + '">').join(''); } catch (e) {} }, 300)); API.call('ref.sekolah', { q: '' }).then(r => { dl.innerHTML = r.data.map(n => '<option value="' + esc(n) + '">').join(''); }).catch(() => {}); }
      const tb = $$('button', root).filter(b => /Tambah sekolah baru/.test(b.textContent))[0]; if (tb) tb.onclick = () => { inp.focus(); UI.toast('Ketik nama sekolah Anda pada kolom Asal sekolah; sekolah baru akan ditambahkan otomatis.', 'info'); };
    }
    if (step === 'a') { const k = $('#no_kip', root); const nik = $('#nik', root); if (nik) nik.addEventListener('input', () => { nik.value = nik.value.replace(/\D/g, '').slice(0, 16); }); ['no_kk'].forEach(i => { const e = $('#' + i, root); if (e) e.addEventListener('input', () => { e.value = e.value.replace(/\D/g, '').slice(0, 16); }); }); }
  }
  ['a', 'b', 'c', 'd', 'h'].forEach(s => { Pages['langkah-' + s] = stepSimple(s); });

  // ---------- Langkah E/F/G (ayah, ibu, wali) ----------
  Pages['langkah-efg'] = {
    async mount(root, ctx) {
      stepper(root, 5); let peran = ['ayah', 'ibu', 'wali'].indexOf(ctx.query.p) > -1 ? ctx.query.p : 'ayah', S = null, O = { ayah: {}, ibu: {}, wali: {} }, timer = null, locked = false, perb = {};
      const st = $('#draft-status', root) || $('[id*=draft]', root), tabs = $$('button', root).filter(b => /^(Ayah|Ibu|Wali)$/.test(b.textContent.trim())), ACT = tabs[0].className, INA = tabs[1].className;
      const F_ = { status: 'status_ayah', nama: 'nama_ayah', nik: 'nik_ayah', tempat: 'tempat_lahir', tanggal: 'tanggal_lahir', agama: 'agama', wn: 'kewarganegaraan', pendidikan: 'pendidikan', pekerjaan: 'pekerjaan', penghasilan: 'penghasilan', nohp: 'nomor_hp', alamat: 'alamat_lengkap' };
      const cb = $$('input[type=checkbox]', root)[0];
      const el = k => ctl(root, F_[k]);
      const isi = () => { const o = O[peran] || {}; Object.keys(F_).forEach(k => { const els = el(k); if (els.length) setVal(els, null, o[k]); }); if (cb) cb.checked = o.sama_alamat === 'YA'; ctl(root, 'tanggal_lahir').forEach(x => { x.value = o.tanggal || ''; }); tabs.forEach((t, i) => { t.className = ['ayah', 'ibu', 'wali'][i] === peran ? ACT : INA; }); kunci(); };
      const kunci = () => { const o = O[peran] || {}, s = o.status; const tutup = s === 'Tidak diketahui'; ['nama', 'nik', 'tempat', 'tanggal', 'agama', 'wn', 'pendidikan', 'alamat'].forEach(k => el(k).forEach(x => { x.disabled = locked || tutup; })); ['pekerjaan', 'penghasilan', 'nohp'].forEach(k => el(k).forEach(x => { x.disabled = locked || tutup || s === 'Meninggal dunia'; })); el('status').forEach(x => { x.disabled = locked; }); if (cb) cb.disabled = locked; };
      const tampil = d => { const g = {}; (d.galat || []).forEach(x => { g[x.kode] = x.pesan; }); Object.keys(F_).forEach(k => { const e = el(k)[0]; if (e) errAt(root, e, perb[peran + '.' + k] ? 'Catatan staf: ' + perb[peran + '.' + k] : (e._t && g[peran + '.' + k]) || ''); }); };
      const apply = d => { S = d; locked = ['Dikirim', 'Terverifikasi'].indexOf(d.siswa.status_data) > -1 && d.siswa.unlocked !== 'YA'; perb = {}; (d.catatan || []).forEach(c => { perb[c.kode] = c.catatan; }); ['ayah', 'ibu', 'wali'].forEach(p => { O[p] = Object.assign({}, d.ortu[p], O['_d_' + p] || {}); }); isi(); tampil(d); if (locked) kunciInfo(root, 'Data sudah dikirim dan terkunci.'); };
      const dirty = { ayah: {}, ibu: {}, wali: {} };
      const simpan = async quiet => { clearTimeout(timer); const data = {}; let ada = false; ['ayah', 'ibu', 'wali'].forEach(p => { if (Object.keys(dirty[p]).length) { data[p] = dirty[p]; ada = true; } }); if (!ada && quiet) return; dirty.ayah = {}; dirty.ibu = {}; dirty.wali = {}; simpanStatus(st, 'saving'); try { await API.write('du.simpan', { bagian: 'EFG', data: data }); simpanStatus(st, 'ok', jam()); if (!quiet) UI.toast('Draf tersimpan.'); API.read('du.get', {}, d => { if (ctx.alive()) { ['ayah', 'ibu', 'wali'].forEach(p => { O[p] = d.ortu[p]; }); S = d; tampil(d); if (d.yatimUsulan && d.yatimUsulan !== d.siswa.yatim_siswa && !d.siswa.yatim_siswa) UI.toast('Status yatim/piatu pada Langkah A diusulkan: ' + d.yatimUsulan, 'info'); } }, { force: true }); } catch (e) { simpanStatus(st, 'err'); UI.toast(e.message, 'error'); throw e; } };
      root.addEventListener('input', e => { const k = Object.keys(F_).find(x => F_[x] === (e.target.name || e.target.id)) || (e.target === cb ? 'sama_alamat' : null); if (!k || e.target.disabled) return; const els = k === 'sama_alamat' ? [cb] : el(k); let v = getVal(els, null); if (k === 'sama_alamat') { v = cb.checked ? 'YA' : ''; if (cb.checked && S) { const al = S.siswa.alamat_siswa; O[peran].alamat = al; setVal(el('alamat'), null, al); dirty[peran].alamat = al; } } if (k === 'nik' || k === 'nohp') { v = v.replace(/\D/g, ''); if (e.target.value !== v) e.target.value = v; } O[peran][k] = v; dirty[peran][k] = v; els[0]._t = 1; if (k === 'status') kunci(); clearTimeout(timer); timer = setTimeout(() => simpan(true).catch(() => {}), 1000); });
      root.addEventListener('change', e => { if (e.target.type === 'radio' || e.target.tagName === 'SELECT' || e.target.type === 'checkbox' || e.target.type === 'date') e.target.dispatchEvent(new Event('input', { bubbles: true })); });
      tabs.forEach((t, i) => { t.onclick = () => { peran = ['ayah', 'ibu', 'wali'][i]; isi(); if (S) tampil(S); }; });
      const pindah = async r => { try { await simpan(true); } catch (e) {} Router.go(r); };
      $$('button', root).forEach(b => { const t = b.textContent.replace(/\s+/g, ' ').trim(); if (/Simpan Draf/.test(t)) b.onclick = () => UI.run(b, () => simpan(false), 'Menyimpan…'); else if (/Sebelumnya/.test(t)) b.onclick = () => { const i = ['ayah', 'ibu', 'wali'].indexOf(peran); if (i > 0) { simpan(true).catch(() => {}); peran = ['ayah', 'ibu', 'wali'][i - 1]; isi(); } else pindah('/langkah/d'); }; else if (/^Lanjut/.test(t)) b.onclick = () => { $$('input,select,textarea', root).forEach(x => { x._t = 1; }); const i = ['ayah', 'ibu', 'wali'].indexOf(peran); if (i < 2) { simpan(true).catch(() => {}); peran = ['ayah', 'ibu', 'wali'][i + 1]; isi(); if (S) tampil(S); } else pindah('/langkah/h'); }; });
      $$('form', root).forEach(f => f.addEventListener('submit', e => e.preventDefault()));
      API.read('du.get', {}, d => { if (ctx.alive()) apply(d); }, { ttl: 5000 }).catch(e => UI.toast(e.message, 'error'));
    }
  };

  // ================= BERANDA =================
  Pages['beranda'] = {
    mount(root, ctx) {
      const s0 = Sess.d; const h1 = $('h1', root), badge = h1.nextElementSibling;
      const draw = d => {
        if (!ctx.alive()) return; const s = d.siswa, pct = Number(s.persen_kelengkapan || 0);
        h1.textContent = 'Halo, ' + s.nama_siswa; if (badge) badge.outerHTML = UI.badge(s.status_data || 'Belum mulai');
        $$('span', root).forEach(x => { if (/^NISN:/.test(x.textContent.trim())) x.textContent = 'NISN: ' + s.nisn; else if (/^\s*Tahun Pelajaran/.test(x.textContent)) x.textContent = 'Tahun Pelajaran ' + d.pil.tp; else if (/^Kelengkapan data/.test(x.textContent.trim())) x.textContent = 'Kelengkapan data ' + pct + '%'; else if (/^\d+%$/.test(x.textContent.trim()) && !x.closest('li')) x.textContent = pct + '%'; });
        const bar = $('[style*="width"]', root); if (bar) bar.style.width = pct + '%';
        // bagian A–H
        const g = {}; (d.galat || []).forEach(x => { g[x.bagian] = (g[x.bagian] || 0) + 1; }); const gk = {}; (d.galat || []).forEach(x => { if (/^(ayah|ibu|wali)\./.test(x.kode)) gk[x.kode.split('.')[0]] = 1; });
        const ok = { A: !g.A, B: !g.B, C: !g.C, D: !g.D, E: d.ortu.ayah && !!d.ortu.ayah.status && !gk.ayah, F: d.ortu.ibu && !!d.ortu.ibu.status && !gk.ibu, G: !gk.wali, H: !!(s.kesenian_siswa || s.olahraga_siswa || s.organisasi_siswa || s.lainnya_siswa) };
        if (s.status_data === 'Belum mulai' || !s.status_data) Object.keys(ok).forEach(k => { ok[k] = false; });
        const items = $$('section', root)[2] ? $$('section', root).filter(x => /Biodata A sampai H/.test(x.textContent))[0] : null;
        if (items) { const rows = $$('.flex.items-center', items).filter(r => /^(check_circle|radio_button_unchecked)\s*Bagian/.test(r.textContent.replace(/\s+/g, ' ').trim()) || /Bagian [A-H]$/.test(r.textContent.trim())); const doneCls = rows.find(r => r.firstElementChild.textContent.trim() === 'check_circle'), undoneCls = rows.find(r => r.firstElementChild.textContent.trim() === 'radio_button_unchecked'); const cDone = doneCls ? doneCls.firstElementChild.className : '', cUn = undoneCls ? undoneCls.firstElementChild.className : '', rDone = doneCls ? doneCls.className : '', rUn = undoneCls ? undoneCls.className : ''; let n = 0; rows.forEach(r => { const k = r.textContent.trim().slice(-1), i = r.firstElementChild, o = ok[k]; if (o) n++; i.textContent = o ? 'check_circle' : 'radio_button_unchecked'; if (cDone && cUn) i.className = o ? cDone : cUn; if (rDone && rUn) r.className = o ? rDone : rUn; r.style.cursor = 'pointer'; r.onclick = () => Router.go(STEPLBL[k][0]); }); const cnt = $$('span', items).find(x => /Selesai/.test(x.textContent)); if (cnt) cnt.textContent = n + '/8 Selesai'; }
        // berkas
        const bm = d.berkas, lst = $('ul', root); if (lst && !lst._c) { const l0 = $$('li', lst); lst._c = { okT: l0[0].lastElementChild.className, noT: l0[2].lastElementChild.className, okI: l0[0].querySelector('.material-symbols-outlined').className, noI: l0[2].querySelector('.material-symbols-outlined').className }; } if (lst) $$('li', lst).forEach(li => { const lb = li.textContent; const j = /KK|Kartu Keluarga/.test(lb) ? 'KK' : /Akta/.test(lb) ? 'AKTA' : /KIP/.test(lb) ? 'KIP' : 'FOTO', b = bm[j], ic = li.querySelector('.material-symbols-outlined'), tx = li.lastElementChild, on = ic.className, ada = !!b; ic.className = ada ? lst._c.okI : lst._c.noI; tx.className = ada ? lst._c.okT : lst._c.noT; ic.textContent = ada ? 'check_circle' : 'radio_button_unchecked'; tx.textContent = !ada ? (j === 'FOTO' ? 'Belum diunggah' : 'Belum ada') : b.status === 'Terverifikasi' ? 'Terverifikasi' : b.status === 'Ditolak' ? 'Ditolak' : 'Terunggah'; if (ada && b.status === 'Ditolak') ic.textContent = 'error'; });
        // persetujuan
        const sec3 = $$('section', root).filter(x => /Persetujuan Data/.test(x.textContent))[0]; if (sec3) { const bd = $$('span', sec3).find(x => /disetujui/i.test(x.textContent) && !x.closest('p')); const info = sec3.lastElementChild; if (d.persetujuan && ['Dikirim', 'Terverifikasi'].indexOf(s.status_data) > -1) { if (bd) bd.textContent = 'Disetujui ' + F.tglP((d.persetujuan.waktu || '').slice(0, 10)); if (info) info.lastElementChild.textContent = 'Pernyataan versi ' + d.persetujuan.versi + ' telah Anda setujui.'; } else if (info) info.lastElementChild.textContent = (d.galat || []).length ? 'Lengkapi biodata dan berkas terlebih dahulu (' + d.galat.length + ' isian/berkas belum lengkap).' : 'Semua data lengkap. Lanjutkan ke Tinjau dan Kirim.'; }
        // langkah berikut
        const nextRoute = s.status_data === 'Terverifikasi' || s.status_data === 'Dikirim' ? '/tinjau' : (!ok.A ? '/langkah/a' : !ok.B ? '/langkah/b' : !ok.C ? '/langkah/c' : !ok.D ? '/langkah/d' : !(ok.E && ok.F && ok.G) ? '/langkah/efg' : !ok.H ? '/langkah/h' : ['KK', 'AKTA', 'FOTO'].some(j => !bm[j]) ? '/berkas' : '/tinjau');
        $$('button', root).forEach(b => { const t = b.textContent.replace(/\s+/g, ' ').trim(); if (/^Lanjutkan/.test(t)) b.onclick = () => Router.go(nextRoute); else if (/Unggah/.test(t)) b.onclick = () => Router.go('/berkas'); });
        // banner perbaikan / konfirmasi tahunan
        $('#banner-perbaikan', root) && $('#banner-perbaikan', root).remove();
        const main = $('main', root); if (s.status_data === 'Perlu perbaikan' && d.catatan.length) { const b = document.createElement('div'); b.id = 'banner-perbaikan'; b.className = 'mb-4 p-4 rounded-xl bg-error-container text-on-error-container'; b.innerHTML = '<p class="font-label-lg text-label-lg mb-2 flex items-center gap-2"><span class="material-symbols-outlined">edit_note</span>Daftar ulang Anda perlu diperbaiki</p><ul class="list-disc pl-6 font-body-md text-body-md space-y-1">' + d.catatan.map(c => '<li><b>' + esc(Forms.LBL[String(c.kode).split('.').pop()] || c.kode) + ':</b> ' + esc(c.catatan) + '</li>').join('') + '</ul>'; main.insertBefore(b, main.firstChild); }
        if (d.konfirmasi) { const b = document.createElement('div'); b.id = 'banner-perbaikan'; b.className = 'mb-4 p-4 rounded-xl bg-primary-fixed text-primary flex items-center justify-between gap-3 flex-wrap'; b.innerHTML = '<span class="font-label-lg text-label-lg flex items-center gap-2"><span class="material-symbols-outlined">event_repeat</span>Konfirmasi data tahun pelajaran ' + esc(d.pil.tp) + ' diperlukan.</span><a href="#/konfirmasi" class="' + UI.BTN.primary + '">Konfirmasi sekarang</a>'; main.insertBefore(b, main.firstChild); }
        // alur status
        const order = ['Belum mulai', 'Draft', 'Dikirim', 'Terverifikasi'], idx = s.status_data === 'Perlu perbaikan' ? 2 : Math.max(0, order.indexOf(s.status_data || 'Belum mulai')); $$('section', root).filter(x => /Status Daftar Ulang/.test(x.textContent))[0] && $$('section', root).filter(x => /Status Daftar Ulang/.test(x.textContent))[0].querySelectorAll('p').forEach(p => { const n = order.indexOf(p.textContent.trim()); if (n > -1) { const box = p.closest('div.flex'); if (box) box.style.opacity = n > idx ? '.45' : '1'; } });
      };
      API.read('du.get', {}, draw, { ttl: 5000 }).catch(e => UI.toast(e.message, 'error'));
    }
  };
})();
