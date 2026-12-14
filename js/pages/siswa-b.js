/* pages/siswa-b.js — Unggah Berkas (w_08), Tinjau & Kirim (w_09), Konfirmasi Tahunan (w_10), Cetak Dokumen Saya (w_11) */
(function () {
  'use strict';
  const { $, $$, esc, Sess, API, Router, Pages } = Core, F = UI.F;
  const J = ['KK', 'AKTA', 'KIP', 'FOTO'], NAMA = { KK: 'Kartu Keluarga', AKTA: 'Akta kelahiran', KIP: 'Kartu KIP', FOTO: 'Foto' };
  // ================= BERKAS =================
  Pages['berkas'] = {
    mount(root, ctx) {
      const secs = $$('main section', root).slice(0, 4); let D = null;
      const picker = jenis => { const f = document.createElement('input'); f.type = 'file'; f.accept = jenis === 'FOTO' ? 'image/jpeg,image/png' : 'application/pdf'; f.onchange = () => { if (f.files[0]) kirim(jenis, f.files[0]); }; f.click(); };
      window.triggerUpload = k => picker(k.toUpperCase());
      async function kirim(jenis, file) {
        const sec = secs[J.indexOf(jenis)], zone = $$('div', sec).find(d => /Seret/.test(d.textContent) && d.children.length >= 2);
        try {
          let b64, mime = file.type;
          if (jenis === 'FOTO') { if (!/^image\/(jpeg|png)$/.test(file.type)) throw new Error('Foto harus berformat JPG atau PNG.'); const bl = await UI.fotoPotret(file); b64 = await UI.b64(bl); mime = 'image/jpeg'; }
          else { if (file.type !== 'application/pdf') throw new Error('Berkas harus berformat PDF.'); if (file.size > 2 * 1048576) throw new Error('Ukuran berkas maksimal 2 MB.'); b64 = await UI.b64(file); }
          UI.loading(sec, true); await API.write('berkas.unggah', { jenis: jenis, mime: mime, b64: b64, nama: file.name }, { timeout: 120000 }); UI.toast('Berkas berhasil diunggah.'); await muat(true);
        } catch (e) { UI.toast(e.message, 'error'); } finally { UI.loading(sec, false); }
      }
      secs.forEach((sec, i) => { const z = $$('div', sec).find(d => /Seret|Area Potong/.test(d.textContent) && !d.querySelector('div > div > div')); ['dragover', 'drop'].forEach(ev => sec.addEventListener(ev, e => { e.preventDefault(); if (ev === 'drop' && e.dataTransfer.files[0]) kirim(J[i], e.dataTransfer.files[0]); })); });
      const draw = d => {
        if (!ctx.alive()) return; D = d; const lock = ['Dikirim', 'Terverifikasi'].indexOf(d.siswa.status_data) > -1 && d.siswa.unlocked !== 'YA';
        secs.forEach((sec, i) => {
          const j = J[i], b = d.berkas[j], ps = $$('p', sec), fn = ps.find(p => /\.(pdf|jpg|jpeg|png)\s*$/i.test(p.textContent) || /Belum Diunggah/i.test(p.textContent)); if (!fn) return;
          const meta = fn.nextElementSibling, row = fn.closest('.flex.items-center.justify-between') || fn.parentElement.parentElement.parentElement, acts = row && row.lastElementChild;
          fn.textContent = b ? b.nama_file : 'Belum diunggah'; if (meta) meta.textContent = b ? F.ukuran(b.ukuran) + ' • Diunggah ' + F.tgl((b.tgl_unggah || '').slice(0, 10)) : (j === 'KIP' ? 'Wajib diunggah jika nomor KIP diisi' : 'Belum ada berkas'); 
          if (acts && acts !== row.firstElementChild) { const bd = acts.querySelector('span'); const btns = $$('button', acts); if (bd && !b) bd.style.display = 'none'; else if (bd) { bd.style.display = ''; bd.outerHTML = UI.badge(b.status); } btns.forEach(x => { x.style.display = b ? '' : 'none'; if (/Pratinjau/.test(x.textContent)) x.onclick = async () => { try { const p = await pratinjau(j); UI.modal({ judul: NAMA[j], body: p.html, lebar: 'max-w-3xl', tanpaTombol: true }); } catch (e) { UI.toast(e.message, 'error'); } }; if (/Ganti/.test(x.textContent)) { x.disabled = lock && !(b && b.status === 'Ditolak'); x.onclick = () => picker(j); } }); }
          const note = $$('div', sec).find(x => /Catatan Penolakan|Dokumen sesuai/.test(x.textContent) && x.children.length <= 3); if (note) { if (b && b.status === 'Ditolak') { note.style.display = ''; note.querySelector('p').innerHTML = '<span class="font-semibold">Catatan Penolakan:</span> ' + esc(b.catatan); } else note.style.display = 'none'; }
          $$('button', sec).filter(x => /Pilih Berkas/.test(x.textContent)).forEach(x => { x.disabled = lock && !(b && b.status === 'Ditolak'); x.onclick = () => picker(j); });
        });
        const st = $$('main > section', root).slice(-1)[0] || root, p = $$('p', st).find(x => /^Status/.test(x.textContent.trim())); const kurang = ['KK', 'AKTA', 'FOTO'].filter(j => !d.berkas[j]).map(j => NAMA[j]); if (p) p.textContent = kurang.length ? 'Status berkas: belum lengkap — ' + kurang.join(', ') + ' belum diunggah.' : 'Status berkas: semua berkas wajib sudah diunggah.';
      };
      async function pratinjau(j) { const r = await API.call('berkas.pratinjau', { jenis: j }), d = r.data, src = 'data:' + d.mime + ';base64,' + d.b64; return { html: d.mime === 'application/pdf' ? '<iframe src="' + src + '" class="w-full h-[70vh] rounded-lg border border-outline-variant"></iframe>' : '<img src="' + src + '" class="max-h-[70vh] mx-auto rounded-lg" alt="' + esc(d.nama) + '">' }; }
      const muat = force => API.read('du.get', {}, draw, { ttl: 4000, force: !!force });
      muat().catch(e => UI.toast(e.message, 'error'));
      $$('button', root).forEach(b => { if (/Lanjut|Tinjau/.test(b.textContent)) b.onclick = () => Router.go('/tinjau'); });
    }
  };
  // ================= TINJAU & KIRIM =================
  Pages['tinjau'] = {
    mount(root, ctx) {
      let D = null;
      const draw = d => {
        if (!ctx.alive()) return; D = d; const s = d.siswa, o = d.ortu, bm = d.berkas, w = d.peringatan, ul = $('section ul', root), sec1 = $('section', root.querySelector('main'));
        const peringatan = $$('section', root)[0]; if (w.length) { peringatan.classList.remove('hidden'); ul.innerHTML = w.map(x => '<li>' + esc(x.pesan) + '</li>').join(''); } else peringatan.classList.add('hidden');
        const accs = $$('#accordion-container > div', root), ringkas = {
          A: () => '', B: () => [s.alamat_siswa].filter(Boolean).join('') || '-', C: () => 'Golongan darah: ' + (s.gol_siswa || '-') + ', Tinggi badan: ' + (s.tbadan_siswa || '-') + ' cm, Berat badan: ' + (s.bbadan_siswa || '-') + ' kg.', D: () => 'Asal sekolah: ' + (s.asalsekolah_siswa || '-') + ', Lama belajar: ' + (s.lamabelajar_siswa || '-') + ' tahun.',
          E: () => 'Nama: ' + ((o.ayah || {}).nama || '-') + ', Pekerjaan: ' + ((o.ayah || {}).pekerjaan || '-') + '. Status: ' + ((o.ayah || {}).status || '-'), F: () => 'Nama: ' + ((o.ibu || {}).nama || '-') + ', Pekerjaan: ' + ((o.ibu || {}).pekerjaan || '-') + '. Status: ' + ((o.ibu || {}).status || '-'), G: () => (o.wali || {}).nama ? 'Nama: ' + o.wali.nama + ', Pekerjaan: ' + (o.wali.pekerjaan || '-') : 'Tidak ada (mengikuti orang tua kandung).', H: () => [s.kesenian_siswa, s.olahraga_siswa, s.organisasi_siswa, s.lainnya_siswa].filter(x => x && x !== '-').join(', ') || '-' };
        accs.forEach((a, i) => { const k = 'ABCDEFGH'[i], body = a.lastElementChild; if (k === 'A') { $$('dl > div', body).forEach(r => { const l = r.querySelector('dt').textContent.trim(), dd = r.querySelector('dd'); dd.textContent = l === 'Nama Lengkap' ? s.nama_siswa : l === 'NISN' ? s.nisn : l === 'NIK' ? (s.nik_siswa ? s.nik_siswa.slice(0, 6) + '******' + s.nik_siswa.slice(-4) : '-') : dd.textContent; }); } else { const p = body.querySelector('p'); if (p) p.textContent = ringkas[k](); } const lnk = a.querySelector('a'); if (lnk) { lnk.setAttribute('href', '#' + ['/langkah/a', '/langkah/b', '/langkah/c', '/langkah/d', '/langkah/efg?p=ayah', '/langkah/efg?p=ibu', '/langkah/efg?p=wali', '/langkah/h'][i]); lnk.onclick = null; } });
        const bsec = $$('section', root).find(x => /Kelengkapan Berkas/.test(x.textContent)); if (bsec) $$('div > div', bsec).forEach(r => { const lb = r.firstElementChild && r.firstElementChild.textContent, j = /Keluarga/.test(lb) ? 'KK' : /Akta/.test(lb) ? 'AKTA' : /KIP/.test(lb) ? 'KIP' : /Foto/.test(lb) ? 'FOTO' : null; if (!j || !r.lastElementChild) return; const ada = !!bm[j]; r.lastElementChild.innerHTML = '<span class="material-symbols-outlined text-base">' + (ada ? 'check_circle' : j === 'KIP' ? 'remove' : 'error') + '</span> ' + (ada ? 'Terunggah' : j === 'KIP' ? 'Tidak diunggah' : 'Belum diunggah'); });
        const cb = $('#consent-checkbox', root); cb.checked = !!d.persetujuan && ['Dikirim', 'Terverifikasi'].indexOf(s.status_data) > -1; const btn = $$('button', root).find(b => /Kirim/.test(b.textContent) && !/Tinjau/.test(b.textContent) && b.id !== 'open-modal-btn');
        const kirimBlok = ['Dikirim', 'Terverifikasi'].indexOf(s.status_data) > -1 && s.unlocked !== 'YA'; cb.disabled = kirimBlok; if (btn) { btn.disabled = kirimBlok; btn.querySelector('span:last-child') && null; if (kirimBlok) { btn.classList.add('opacity-60'); } else btn.classList.remove('opacity-60'); }
        $('#open-modal-btn', root).onclick = e => { e.preventDefault(); UI.modal({ judul: 'Pernyataan Persetujuan Data (versi ' + d.pil.pernyataan.versi + ')', body: '<p>' + esc(d.pil.pernyataan.teks) + '</p>', ok: 'Tutup', tanpaTombol: false, batal: 'Tutup' }); };
        if (btn) btn.onclick = async () => {
          if (!cb.checked) return UI.toast('Centang pernyataan persetujuan terlebih dahulu.', 'error');
          await UI.run(btn, async () => { try { await API.write('du.kirim', { setuju: true }); UI.toast('Daftar ulang berhasil dikirim.'); Router.go('/beranda'); } catch (e) { if (e.code === 'VALIDASI' && e.res.galat) { const peta = { A: '/langkah/a', B: '/langkah/b', C: '/langkah/c', D: '/langkah/d', EFG: '/langkah/efg', BERKAS: '/berkas', H: '/langkah/h' }, nm = { A: 'Keterangan Diri', B: 'Tempat Tinggal', C: 'Kesehatan', D: 'Pendidikan', EFG: 'Ayah, Ibu, Wali', BERKAS: 'Berkas', H: 'Kegemaran' }, g = {}; e.res.galat.forEach(x => { (g[x.bagian] = g[x.bagian] || []).push(x.pesan); }); UI.modal({ judul: 'Data belum lengkap', body: '<p class="mb-3">Lengkapi hal berikut sebelum mengirim:</p>' + Object.keys(g).map(k => '<div class="mb-3"><a href="#' + peta[k] + '" data-tutup class="font-label-lg text-primary hover:underline">' + nm[k] + ' (' + g[k].length + ')</a><ul class="list-disc pl-5 text-body-sm mt-1">' + g[k].slice(0, 4).map(m => '<li>' + esc(m) + '</li>').join('') + (g[k].length > 4 ? '<li>…</li>' : '') + '</ul></div>').join(''), tanpaTombol: true }); } else throw e; } }, 'Mengirim…');
        };
      };
      API.read('du.get', {}, draw, { ttl: 3000 }).catch(e => UI.toast(e.message, 'error'));
    }
  };
  // ================= KONFIRMASI TAHUNAN =================
  window.toggleEdit = function () {};
  Pages['konfirmasi'] = {
    mount(root, ctx) {
      let D = null, ubah = { siswa: {}, ortu: {} }, adaUbah = false;
      const rows = () => $$('div', root).filter(r => r.children.length === 2 && r.lastElementChild.querySelector('button[onclick^="toggleEdit"]'));
      const draw = d => {
        if (!ctx.alive()) return; D = d; const s = d.siswa, orang = ['ayah', 'ibu', 'wali'].map(p => d.ortu[p]).find(x => x && x.nama) || {}; const rs = rows();
        const val = [[(s.jalan_siswa || '') + (s.rt_siswa ? ', RT ' + s.rt_siswa : '') + (s.rw_siswa ? ' / RW ' + s.rw_siswa : '') + (s.desa_siswa ? ', ' + s.desa_siswa : '') + (s.kecamatan_siswa ? ', Kec. ' + s.kecamatan_siswa : '') + (s.kabupaten_siswa ? ', ' + s.kabupaten_siswa : '') + (s.provinsi_siswa ? ', ' + s.provinsi_siswa : '') + (s.kodepos_siswa ? ' ' + s.kodepos_siswa : ''), 'alamat'], [s.hp_siswa, 'hp'], [orang.alamat, 'o_alamat'], [orang.nohp, 'o_nohp'], [orang.pekerjaan, 'o_pekerjaan'], [orang.penghasilan, 'o_penghasilan']];
        rs.forEach((r, i) => { const v = val[i]; if (!v) return; r.firstElementChild.lastElementChild.textContent = v[0] || '-'; r.dataset.k = v[1]; const b = r.lastElementChild.querySelector('button'); b.onclick = () => edit(r, v[1], v[0]); });
        const sub = $('h1 + p', root); if (sub) sub.textContent = 'Periksa data berikut untuk tahun pelajaran ' + d.tp + '. Perubahan nama, NISN, tanggal lahir, NIK, KK, dan akta hanya dapat dilakukan staf.';
        const btns = $$('footer button', root); btns[1].onclick = () => UI.run(btns[1], async () => { await API.write('konf.simpan', { semuaBenar: true }); UI.toast('Terima kasih, data dikonfirmasi.'); Router.go('/beranda'); }, 'Menyimpan…'); btns[0].onclick = () => { if (!adaUbah) return UI.toast('Klik "Ubah" pada data yang perlu diperbarui terlebih dahulu.', 'info'); UI.run(btns[0], async () => { await API.write('konf.simpan', { semuaBenar: false, siswa: ubah.siswa, ortu: { ayah: ubah.ortu, ibu: {}, wali: {} } }); UI.toast('Perubahan data tersimpan.'); Router.go('/beranda'); }, 'Menyimpan…'); };
        if (!d.perlu) { const b = document.createElement('div'); b.className = 'mb-4 p-3 rounded-lg bg-primary-fixed text-primary font-body-md text-body-md'; b.textContent = 'Konfirmasi untuk tahun pelajaran ' + d.tp + ' belum diperlukan atau sudah Anda lakukan.'; root.querySelector('div').prepend(b); }
      };
      function edit(r, k, awal) {
        if (k === 'alamat') { const s = D.siswa; UI.modal({ judul: 'Ubah alamat', lebar: 'max-w-xl', body: '<div class="grid grid-cols-2 gap-3">' + [['jalan_siswa', 'Jalan/dusun'], ['rt_siswa', 'RT'], ['rw_siswa', 'RW'], ['desa_siswa', 'Desa/kelurahan'], ['kecamatan_siswa', 'Kecamatan'], ['kabupaten_siswa', 'Kabupaten/kota'], ['provinsi_siswa', 'Provinsi'], ['kodepos_siswa', 'Kode pos']].map(f => '<div><label class="block text-label-md mb-1">' + f[1] + '</label><input data-f="' + f[0] + '" value="' + esc(s[f[0]] || '') + '" class="' + UI.INPUT + '"></div>').join('') + '</div>', onOk: m => { $$('[data-f]', m).forEach(i => { ubah.siswa[i.dataset.f] = i.value; s[i.dataset.f] = i.value; }); adaUbah = true; r.firstElementChild.lastElementChild.textContent = $$('[data-f]', m).map(i => i.value).filter(Boolean).join(', '); } }); return; }
        const v = r.firstElementChild.lastElementChild, inp = document.createElement('input'); inp.className = UI.INPUT; inp.value = awal || ''; v.replaceChildren(inp); inp.focus(); inp.onblur = () => { const x = inp.value.trim(); v.textContent = x || '-'; adaUbah = true; if (k === 'hp') ubah.siswa.hp_siswa = x; else ubah.ortu[k.replace('o_', '')] = x; };
      }
      API.read('konf.get', {}, draw, { ttl: 5000 }).catch(e => UI.toast(e.message, 'error'));
    }
  };
  // ================= CETAK DOKUMEN SAYA =================
  Pages['cetak-saya'] = {
    mount(root, ctx) {
      let kode = 'BIODATA', V = null; const bB = $('#doc-btn-biodata', root), bP = $('#doc-btn-pernyataan', root), ACT = bB.className, INA = bP.className, cB = $('#doc-content-biodata', root), cP = $('#doc-content-pernyataan', root);
      const pick = k => { kode = k; bB.className = k === 'BIODATA' ? ACT : INA; bP.className = k === 'BIODATA' ? INA : ACT; cB.classList.toggle('hidden', k !== 'BIODATA'); cP.classList.toggle('hidden', k === 'BIODATA'); };
      window.selectDocument = n => pick(n === 'biodata' ? 'BIODATA' : 'SURAT_PERNYATAAN'); bB.onclick = () => pick('BIODATA'); bP.onclick = () => pick('SURAT_PERNYATAAN'); pick('BIODATA');
      const draw = r => {
        if (!ctx.alive()) return; V = r; const v = r.v, tr0 = $('tbody tr', cB), tb = tr0.parentElement; const sec = [['Keterangan Diri', [['Nama lengkap', 'nama_siswa'], ['Nama panggilan', 'panggilan_siswa'], ['Jenis kelamin', 'jkl_siswa'], ['NISN', 'nisn_siswa'], ['Tempat, tanggal lahir', 'ttl_siswa'], ['No. akta lahir', 'noakte_siswa'], ['Agama', 'agama_siswa'], ['Kewarganegaraan', 'wn_siswa'], ['No. KK', 'nokk_siswa'], ['NIK', 'nik_siswa'], ['Anak ke', 'anakke_siswa'], ['Saudara kandung', 'saudarakandung_siswa'], ['Saudara tiri', 'saudaratiri_siswa'], ['Saudara angkat', 'saudaraangkat_siswa'], ['Yatim/piatu', 'yatim_siswa'], ['Bahasa sehari-hari', 'bahasa_siswa']]], ['Tempat Tinggal', [['Alamat', 'alamat_siswa'], ['No. HP', 'hp_siswa'], ['Tinggal dengan', 'tinggal_siswa'], ['Jarak ke sekolah', 'jarak_siswa'], ['Transportasi', 'moda_siswa']]], ['Kesehatan', [['Golongan darah', 'gol_siswa'], ['Penyakit', 'penyakit_siswa'], ['Kelainan jasmani', 'kelainan_siswa'], ['Tinggi badan (cm)', 'tbadan_siswa'], ['Berat badan (kg)', 'bbadan_siswa']]], ['Pendidikan Sebelumnya', [['Asal sekolah', 'asalsekolah_siswa'], ['No. STTB', 'nosttb_siswa'], ['Tanggal STTB', 'tglsttb_siswa'], ['Lama belajar (tahun)', 'lamabelajar_siswa'], ['Pindahan dari', 'pindahdari_siswa'], ['Alasan pindah', 'pindahalasan_siswa']]]];
        [['Ayah', 'ayah'], ['Ibu', 'ibu'], ['Wali', 'wali']].forEach(p => sec.push(['Data ' + p[0], [['Nama', 'nama' + p[1] + '_siswa'], ['NIK', 'nik' + p[1] + '_siswa'], ['Tempat, tanggal lahir', 'ttl' + p[1] + '_siswa'], ['Agama', 'agama' + p[1] + '_siswa'], ['Pendidikan', 'pendidikan' + p[1] + '_siswa'], ['Pekerjaan', 'pekerjaan' + p[1] + '_siswa'], ['Penghasilan', 'penghasilan' + p[1] + '_siswa'], ['Alamat', 'alamat' + p[1] + '_siswa'], ['No. HP', 'nohp' + p[1] + '_siswa'], ['Status', 'hidup' + p[1] + '_siswa']]]));
        sec.push(['Kegemaran', [['Kesenian', 'kesenian_siswa'], ['Olah raga', 'olahraga_siswa'], ['Organisasi', 'organisasi_siswa'], ['Lainnya', 'lainnya_siswa']]]);
        let n = 0; const frag = document.createDocumentFragment(); sec.forEach((s, si) => { const h = tr0.cloneNode(true); const tds = h.children; h.innerHTML = '<td colspan="4" class="pt-2 font-semibold">' + String.fromCharCode(65 + si) + '. ' + esc(s[0].toUpperCase()) + '</td>'; frag.appendChild(h); s[1].forEach(f => { const t = tr0.cloneNode(true); t.children[0].textContent = ++n + '.'; t.children[1].textContent = f[0]; t.children[3].textContent = v[f[1]] || '-'; frag.appendChild(t); }); }); tb.replaceChildren(frag);
        const nm = $$('p', cP).find(p => /Ahmad Fajar/.test(p.textContent)); $$('td', cP).forEach(td => { if (/Ahmad Fajar Pratama/.test(td.textContent)) td.textContent = v.nama_siswa; }); $$('#paper-sheet p').forEach(p => { if (/Ahmad Fajar Pratama/.test(p.textContent)) p.textContent = v.nama_siswa; else if (/^NISN\./.test(p.textContent.trim())) p.textContent = 'NISN. ' + v.nisn_siswa; else if (/^Kamal, \d/.test(p.textContent.trim())) p.textContent = v.tanggal_siswa; else if (/^TAHUN PELAJARAN/.test(p.textContent.trim())) p.textContent = 'TAHUN PELAJARAN ' + (v.tahunpelajaran_siswa || '').replace(/\s/g, ''); else if (/^PEMERINTAH|^DINAS/.test(p.textContent)) null; else if (/^SMA NEGERI 1 KAMAL$/.test(p.textContent.trim())) p.textContent = v.nama_sekolah.toUpperCase(); });
        const foto = $$('span', cB).find(x => /Pas Foto/.test(x.textContent)); if (foto && r.foto && !foto._f) { foto._f = 1; API.call('berkas.pratinjau', { jenis: 'FOTO' }).then(x => { const bx = foto.parentElement; bx.innerHTML = '<img src="data:' + x.data.mime + ';base64,' + x.data.b64 + '" alt="Pas foto" class="w-full h-full object-cover">'; }).catch(() => {}); }
        const info = $$('div', root).find(x => /Format Kertas/.test(x.textContent) && x.children.length === 2); const w = (r.peringatan || []); if (r.status === 'Belum mulai' || r.galat > 0) { const m = $('#action-bar', root); if (m && !$('#info-draf', root)) { const b = document.createElement('div'); b.id = 'info-draf'; b.className = 'mx-4 mb-2 p-2.5 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed-variant text-body-sm font-body-sm'; b.textContent = 'Catatan: data Anda belum lengkap, sehingga dokumen masih menampilkan isian kosong (-).'; m.after(b); } }
      };
      API.read('dok.data', {}, r => draw(r), { ttl: 10000 }).catch(e => UI.toast(e.message, 'error'));
      const [bc, bd] = $$('#action-bar button', root);
      bc.onclick = () => { const el = $('#paper-sheet', root); UI.cetak(el.outerHTML, '@page{size:215mm 330mm;margin:0}body{margin:0;background:#fff}#paper-sheet{box-shadow:none!important;margin:0!important;width:215mm!important}'); };
      bd.onclick = () => UI.run(bd, async () => { const r = await API.call('dok.cetak', { kode: kode, format: 'pdf' }); UI.unduhHasil(r.data); }, 'Membuat PDF…');
    }
  };
})();
