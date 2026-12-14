/* bukuinduk.js — mengisi lembar Buku Induk (markup desain #paper-sheet) dengan data nyata + penyesuaian baris/huruf (PRD 5N) */
(function (w) {
  'use strict';
  const { $, $$, esc, API, Router } = Core;
  const BI = {
    tpl: null,
    async template() { if (this.tpl) return this.tpl; const h = await Router.loadView('induk'), d = document.createElement('div'); d.innerHTML = h.replace(/^<style[^>]*>[\s\S]*?<\/style>/, ''); const sh = $('#paper-sheet', d); sh.removeAttribute('id'); this.tpl = sh.outerHTML; return this.tpl; },
    // isi satu elemen lembar; L = data dari induk.data; cfg = {foto:'kosong'|'berkas', batas, cap}
    fill(sheet, L, cfg) {
      cfg = cfg || {}; const v = L.v, batas = cfg.batas || {}; let terpotong = 0;
      $$('div', sheet).forEach(r => { r.style.visibility = ''; [...r.classList].forEach(c => { if (/^bg-(tertiary|error|yellow)/.test(c)) r.classList.remove(c); }); }); $$('span', sheet).forEach(s => { s.style.fontSize = ''; });
      $$('div', sheet).forEach(r => { const sp = r.children; if (sp.length !== 4 || sp[0].tagName !== 'SPAN') return; const k = sp[0].textContent.trim().replace(/\.$/, ''); if (!(k in v) || !k) return; let val = v[k]; if (Array.isArray(val)) { const a = val; if (k === '55') { sp[3].textContent = a.map(x => x.tahun).join(' / '); const n1 = r.nextElementSibling, n2 = n1 && n1.nextElementSibling; if (n1) n1.lastElementChild.textContent = a.map(x => x.kelas).join(' / '); if (n2) n2.lastElementChild.textContent = a.map(x => x.pemberi).join(' / '); } return; } sp[3].textContent = val === undefined || val === '' ? '' : val; });
      // baris lanjutan (alamat/penyakit/kelainan yang punya baris kosong penyambung)
      $$('div', sheet).forEach(r => { const sp = r.children; if (sp.length === 4 && sp[0].textContent.trim() === '' && sp[1].textContent.trim() === '' && sp[3].textContent.trim() === '') r.style.visibility = 'hidden'; if (sp.length === 1 && /Kec\. /.test(sp[0].textContent)) sp[0].textContent = ''; });
      const al = $$('div', sheet).find(r => r.firstElementChild && r.firstElementChild.textContent.trim() === '13.'); if (al) { const nx = al.parentElement.nextElementSibling; }
      const nis = $('#sheet-nis', sheet) || $$('span', sheet).find(s => /^\d{4}$/.test(s.textContent.trim())); const ns = $$('span', sheet).filter(s => s.previousElementSibling && s.previousElementSibling.textContent.trim() === ':' && /NOMOR INDUK/.test(s.parentElement.textContent)); if (ns[0]) ns[0].textContent = L.nis || ''; if (ns[1]) ns[1].textContent = L.nisn; sheet.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
      // foto
      const frames = $$('div', sheet).filter(d => d.querySelector(':scope > div > span') && /3 x 4 cm/.test(d.textContent) && d.children.length === 2 && d.querySelector('p')); const keys = ['b1', 'b2', 'b3', 'b4'];
      frames.slice(0, 4).forEach((f, i) => { const box = f.firstElementChild; if (box._ph === undefined) box._ph = box.innerHTML; else box.innerHTML = box._ph; box.style.opacity = L.bingkai[keys[i]] ? '1' : '.35'; if (cfg.foto === 'berkas' && L.foto && L.foto[keys[i]]) { box.innerHTML = '<img src="' + L.foto[keys[i]] + '" alt="" style="width:100%;height:100%;object-fit:cover">'; if (cfg.cap) box.style.position = 'relative', box.insertAdjacentHTML('beforeend', '<img src="' + cfg.cap + '" alt="" style="position:absolute;right:0;bottom:0;width:55%;opacity:.8">'); } });
      // penyesuaian baris/huruf
      const min = ((batas.huruf_min || 7) * 96) / 72, base = parseFloat(sheet.style.fontSize) || 10.5;
      const KEYMAP = { '13': 'alamat', '19': 'penyakit', '20': 'kelainan', '56b': 'alasan' };
      $$('div', sheet).forEach(r => { const sp = r.children; if (sp.length !== 4) return; const k = sp[0].textContent.trim().replace(/\.$/, ''), cf = batas[KEYMAP[k]] || batas.default || { baris: 1, huruf: 10 }, el = sp[3]; if (!el.textContent) return; el.style.fontSize = ''; const lh = parseFloat(getComputedStyle(el).lineHeight) || base * 1.35; let guard = 0; const lines = () => Math.round(el.getBoundingClientRect().height / lh) || 1; el.style.display = 'block'; if (!el.isConnected) return; while (lines() > cf.baris && guard++ < 12) { const cur = parseFloat(getComputedStyle(el).fontSize); if (cur - 0.4 < min) break; el.style.fontSize = (cur - 0.4) + 'px'; } if (lines() > cf.baris) { let t = el.textContent; while (t.length > 4 && lines() > cf.baris) { t = t.slice(0, -2); el.textContent = t + '…'; } terpotong++; } });
      return terpotong;
    },
    css: '@page{size:215mm 330mm;margin:0}html,body{margin:0;background:#fff}.sheet{width:215mm;height:330mm;page-break-after:always;overflow:hidden;box-sizing:border-box}.sheet>div{box-shadow:none!important;margin:0!important;width:100%!important;min-height:100%!important}',
    cetakCatatan(i, tot, nis) { return '<div style="position:absolute;bottom:2mm;left:6mm;font-size:6pt;color:#555">NIS ' + esc(nis || '-') + ' • lembar ' + i + '/' + tot + '</div>'; }
  };
  w.BI = BI;
})(window);
