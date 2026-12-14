/* forms.js — definisi isian siswa (sama dengan PRD 5A) & penyusun formulir untuk modal staf */
(function (w) {
  'use strict';
  const { esc } = Core;
  const T = (k, l, t, o) => ({ k: k, l: l, t: t || 'text', o: o });
  const SEC = [
    { id: 'A', judul: 'A. Keterangan Diri', f: [T('nama_siswa', 'Nama lengkap'), T('panggilan_siswa', 'Nama panggilan'), T('jkl_siswa', 'Jenis kelamin', 'select', 'jkl'), T('tmplahir_siswa', 'Tempat lahir'), T('tgllahir_siswa', 'Tanggal lahir', 'date'), T('noakte_siswa', 'No. akta lahir'), T('agama_siswa', 'Agama', 'select', 'agama'), T('wn_siswa', 'Kewarganegaraan', 'select', 'wn'), T('nokk_siswa', 'No. KK', 'num16'), T('nik_siswa', 'NIK', 'num16'), T('anakke_siswa', 'Anak ke', 'number'), T('saudarakandung_siswa', 'Saudara kandung', 'number'), T('saudaratiri_siswa', 'Saudara tiri', 'number'), T('saudaraangkat_siswa', 'Saudara angkat', 'number'), T('yatim_siswa', 'Yatim/piatu', 'select', 'yatim'), T('bahasa_siswa', 'Bahasa sehari-hari'), T('nokip_siswa', 'Nomor KIP'), T('kebutuhan_siswa', 'Kebutuhan khusus', 'select', 'kebutuhan')] },
    { id: 'B', judul: 'B. Tempat Tinggal', f: [T('jalan_siswa', 'Jalan/dusun'), T('rt_siswa', 'RT'), T('rw_siswa', 'RW'), T('desa_siswa', 'Desa/kelurahan'), T('kecamatan_siswa', 'Kecamatan'), T('kabupaten_siswa', 'Kabupaten/kota'), T('provinsi_siswa', 'Provinsi'), T('kodepos_siswa', 'Kode pos'), T('hp_siswa', 'No. HP', 'tel'), T('tinggal_siswa', 'Tinggal dengan', 'select', 'tinggal'), T('jarak_siswa', 'Jarak ke sekolah (km)', 'number'), T('moda_siswa', 'Moda transportasi', 'select', 'moda')] },
    { id: 'C', judul: 'C. Kesehatan', f: [T('gol_siswa', 'Golongan darah', 'select', 'gol'), T('penyakit_siswa', 'Penyakit'), T('kelainan_siswa', 'Kelainan jasmani'), T('tbadan_siswa', 'Tinggi badan (cm)', 'number'), T('bbadan_siswa', 'Berat badan (kg)', 'number')] },
    { id: 'D', judul: 'D. Pendidikan Sebelumnya', f: [T('asalsekolah_siswa', 'Asal sekolah'), T('nosttb_siswa', 'No. STTB'), T('tglsttb_siswa', 'Tanggal STTB', 'date'), T('lamabelajar_siswa', 'Lama belajar (tahun)', 'number'), T('pindahdari_siswa', 'Pindahan dari'), T('pindahalasan_siswa', 'Alasan pindah')] },
    { id: 'H', judul: 'H. Kegemaran', f: [T('kesenian_siswa', 'Kesenian'), T('olahraga_siswa', 'Olah raga'), T('organisasi_siswa', 'Organisasi'), T('lainnya_siswa', 'Lainnya')] }
  ];
  const ORTU = [T('status', 'Status hidup', 'select', 'statusOrtu'), T('nama', 'Nama'), T('nik', 'NIK', 'num16'), T('tempat', 'Tempat lahir'), T('tanggal', 'Tanggal lahir', 'date'), T('agama', 'Agama', 'select', 'agama'), T('wn', 'Kewarganegaraan', 'select', 'wn'), T('pendidikan', 'Pendidikan', 'select', 'pendidikan'), T('pekerjaan', 'Pekerjaan'), T('penghasilan', 'Penghasilan', 'select', 'penghasilan'), T('alamat', 'Alamat'), T('nohp', 'No. HP', 'tel')];
  const LBL = {}; SEC.forEach(s => s.f.forEach(f => { LBL[f.k] = f.l; })); ORTU.forEach(f => { LBL[f.k] = f.l; });
  const IN = UI.INPUT;
  function input(f, id, val, opsi) {
    const v = val == null ? '' : val; let el;
    if (f.t === 'select') el = '<select id="' + id + '" class="' + IN + '"><option value="">— pilih —</option>' + ((opsi && opsi[f.o]) || []).map(o => '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>';
    else el = '<input id="' + id + '" class="' + IN + '" type="' + (f.t === 'date' ? 'date' : f.t === 'number' ? 'text' : 'text') + '" value="' + esc(v) + '"' + (f.t === 'num16' ? ' inputmode="numeric" maxlength="16"' : f.t === 'tel' ? ' inputmode="tel"' : f.t === 'number' ? ' inputmode="decimal"' : '') + '>';
    return '<div><label for="' + id + '" class="block font-label-md text-label-md text-on-surface-variant mb-1">' + esc(f.l) + '</label>' + el + '</div>';
  }
  const Forms = {
    SEC: SEC, ORTU: ORTU, LBL: LBL,
    // HTML formulir lengkap siswa + ortu (id: s_<kode>, o_<peran>_<kode>)
    siswaHtml(d, opsi) {
      let h = '';
      SEC.forEach(s => { h += '<h4 class="font-label-lg text-label-lg text-primary mt-4 mb-2">' + esc(s.judul) + '</h4><div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' + s.f.map(f => input(f, 's_' + f.k, d.siswa[f.k], opsi)).join('') + '</div>'; });
      [['ayah', 'E. Ayah'], ['ibu', 'F. Ibu'], ['wali', 'G. Wali']].forEach(p => { h += '<h4 class="font-label-lg text-label-lg text-primary mt-4 mb-2">' + p[1] + '</h4><div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' + ORTU.map(f => input(f, 'o_' + p[0] + '_' + f.k, (d.ortu[p[0]] || {})[f.k], opsi)).join('') + '</div>'; });
      return h;
    },
    bacaSiswa(root) {
      const siswa = {}, ortu = { ayah: {}, ibu: {}, wali: {} };
      SEC.forEach(s => s.f.forEach(f => { const e = root.querySelector('#s_' + f.k); if (e) siswa[f.k] = e.value; }));
      ['ayah', 'ibu', 'wali'].forEach(p => ORTU.forEach(f => { const e = root.querySelector('#o_' + p + '_' + f.k); if (e) ortu[p][f.k] = e.value; }));
      return { siswa: siswa, ortu: ortu };
    }
  };
  w.Forms = Forms;
})(window);
