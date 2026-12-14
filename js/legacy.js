/* legacy.js — fungsi global yang dirujuk atribut onclick bawaan markup Stitch */
(function () {
  'use strict';
  window.toggleChip = function (b) { b.setAttribute('data-active', b.getAttribute('data-active') === 'true' ? 'false' : 'true'); b.dispatchEvent(new CustomEvent('chip', { bubbles: true })); };
  window.toggleSection = function (id) { const e = document.getElementById(id), ic = document.getElementById('icon-' + id); if (!e) return; e.classList.toggle('hidden'); if (ic) ic.textContent = e.classList.contains('hidden') ? 'expand_more' : 'expand_less'; };
  window.toggleAllRows = function (c) { document.querySelectorAll('tbody input[type=checkbox]').forEach(x => { x.checked = c.checked; }); window.updateSelectionBar(); };
  window.updateSelectionBar = function () { const n = document.querySelectorAll('tbody input[type=checkbox]:checked').length, bar = document.getElementById('selection-bar'), c = document.getElementById('selection-count'); if (c) c.textContent = n + ' siswa dipilih:'; if (bar) bar.classList.toggle('hidden', n === 0); };
  ['toggleFlag', 'selectDocTab', 'toggleNik', 'closeModal', 'openModal', 'switchTab'].forEach(n => { if (!window[n]) window[n] = function () {}; });
})();
