/* routes.js — tabel rute (path → tampilan, shell, peran/izin) */
(function () {
  'use strict';
  const R = Core.Router, A = ['SA', 'AD', 'ST'], BODY_LOGIN = 'bg-background text-on-background font-body-md text-body-md min-h-screen py-10 px-4 sm:px-6', BODY_GANTI = 'bg-surface text-on-surface font-body-md antialiased min-h-screen flex flex-col items-center justify-center p-4 sm:p-6';
  R.define('/masuk', { view: 'masuk', publik: true, body: BODY_LOGIN, title: 'Masuk' });
  R.define('/ganti-sandi', { view: 'ganti-sandi', publik: false, shell: null, body: BODY_GANTI, title: 'Buat Kata Sandi Baru', roles: null, bare: true });
  // siswa
  const S = (p, v, t, nav) => R.define(p, { view: v, shell: 'siswa', roles: ['SW'], title: t, nav: nav || '/beranda' });
  S('/beranda', 'beranda', 'Daftar Ulang'); S('/langkah/a', 'langkah-a', 'Keterangan Diri'); S('/langkah/b', 'langkah-b', 'Tempat Tinggal'); S('/langkah/c', 'langkah-c', 'Kesehatan'); S('/langkah/d', 'langkah-d', 'Pendidikan Sebelumnya');
  S('/langkah/h', 'langkah-h', 'Kegemaran'); S('/langkah/efg', 'langkah-efg', 'Ayah, Ibu, dan Wali'); S('/berkas', 'berkas', 'Unggah Berkas', '/berkas'); S('/tinjau', 'tinjau', 'Tinjau dan Kirim'); S('/konfirmasi', 'konfirmasi', 'Konfirmasi Data Tahunan'); S('/cetak-saya', 'cetak-saya', 'Cetak Dokumen Saya', '/cetak-saya');
  // admin
  const D = (p, v, t, izin, nav) => R.define(p, { view: v, shell: 'admin', roles: A.concat(['KS']), izin: izin, title: t, nav: nav || p });
  D('/dashboard', 'dashboard', 'Dashboard', 'dashboard'); D('/siswa', 'siswa', 'Data Siswa', 'siswa'); D('/siswa/:nisn', 'siswa-detail', 'Detail Siswa', 'siswa', '/siswa'); D('/verifikasi', 'verifikasi', 'Verifikasi', 'verifikasi');
  D('/impor', 'impor', 'Impor Data Siswa', 'impor'); D('/kelas', 'kelas', 'Data Kelas', 'kelas'); D('/kelas-salin', 'kelas-salin', 'Salin Kelas', 'kelas', '/kelas'); D('/guru', 'guru', 'Data Guru', 'guru_lihat');
  D('/rombel', 'rombel', 'Rombel', 'rombel'); D('/rombel-tambah', 'rombel-tambah', 'Tambah Siswa ke Kelas', 'rombel', '/rombel'); D('/kenaikan', 'kenaikan', 'Kenaikan Kelas', 'kenaikan'); D('/kelulusan', 'kelulusan', 'Kelulusan', 'kelulusan');
  D('/klaper', 'klaper', 'Klaper', 'klaper'); D('/klaper-cetak', 'klaper-cetak', 'Cetak Klaper', 'klaper', '/klaper');
  D('/mutasi', 'mutasi-masuk', 'Mutasi Masuk', 'mutasi'); D('/mutasi-keluar', 'mutasi-keluar', 'Mutasi Keluar', 'mutasi', '/mutasi'); D('/mutasi-cetak', 'mutasi-cetak', 'Cetak Mutasi', 'mutasi', '/mutasi');
  D('/induk', 'induk', 'Cetak Buku Induk', 'buku_induk'); D('/induk-massal', 'induk-massal', 'Buku Induk Massal', 'buku_induk', '/induk'); D('/induk-lengkapi', 'induk-lengkapi', 'Lengkapi Buku Induk', 'buku_induk', '/induk'); D('/induk-riwayat', 'induk-riwayat', 'Riwayat Cetak & Kalibrasi', 'buku_induk', '/induk');
  D('/absen', 'absen', 'Cetak Absen', 'absensi'); D('/dokumen', 'dokumen', 'Cetak Dokumen', 'cetak_dokumen'); D('/rekap', 'rekap', 'Rekap Jumlah Siswa', 'rekap'); D('/rekap-kategori', 'rekap-kategori', 'Rekap Menurut Kategori', 'rekap', '/rekap');
  D('/laporan', 'laporan', 'Laporan', 'laporan'); D('/riwayat', 'riwayat', 'Riwayat Perubahan Data', 'riwayat'); D('/tahun', 'tahun', 'Tahun Pelajaran', 'tahun'); D('/pengaturan', 'pengaturan', 'Pengaturan Aplikasi', 'pengaturan'); D('/akun', 'akun', 'Manajemen Akun', 'akun');
  D('/notifikasi', 'notifikasi', 'WhatsApp & Email', 'notif_lihat'); D('/crm', 'crm', 'CRM Kontak', 'crm');
  R.define('/ringkasan', { view: 'dashboard-ks', shell: 'ks', roles: ['KS', 'SA'], izin: 'dashboard_ks', title: 'Ringkasan', nav: '/ringkasan' });
})();
