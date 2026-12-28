/* Nexora AI free tools — shared helpers. Everything runs in the visitor's browser. */
window.NX = (function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  function fmtBytes(n) {
    if (!n && n !== 0) return "";
    if (n < 1024) return n + " B";
    if (n < 1048576) return (n / 1024).toFixed(1) + " KB";
    return (n / 1048576).toFixed(2) + " MB";
  }
  function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  function status(el, msg, kind) {
    if (!el) return;
    el.textContent = msg || "";
    el.className = "status" + (kind ? " " + kind : "");
  }
  async function copyText(t, btn) {
    try { await navigator.clipboard.writeText(t); }
    catch (e) {
      const ta = document.createElement("textarea"); ta.value = t;
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    if (btn) { const o = btn.textContent; btn.textContent = "Copied ✓"; setTimeout(() => btn.textContent = o, 1600); }
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  /* Render an element to a multi-page A4 PDF (html2canvas + jsPDF, both local). */
  async function elementToPdf(el, filename) {
    const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: "#ffffff", logging: false });
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
    const pw = 210, ph = 297, margin = 0;
    const imgW = pw - margin * 2;
    const pageCanvasH = Math.floor(canvas.width * (ph / pw));
    let y = 0, first = true;
    while (y < canvas.height) {
      const sliceH = Math.min(pageCanvasH, canvas.height - y);
      const c = document.createElement("canvas"); c.width = canvas.width; c.height = sliceH;
      c.getContext("2d").drawImage(canvas, 0, y, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
      if (!first) pdf.addPage();
      pdf.addImage(c.toDataURL("image/jpeg", 0.92), "JPEG", margin, margin, imgW, imgW * sliceH / canvas.width);
      y += sliceH; first = false;
    }
    download(pdf.output("blob"), filename);
  }
  function filePicker(dropEl, inputEl, onFiles) {
    dropEl.addEventListener("click", () => inputEl.click());
    inputEl.addEventListener("change", () => { onFiles(Array.from(inputEl.files)); inputEl.value = ""; });
    ["dragover", "dragenter"].forEach(ev => dropEl.addEventListener(ev, e => { e.preventDefault(); dropEl.classList.add("over"); }));
    ["dragleave", "drop"].forEach(ev => dropEl.addEventListener(ev, e => { e.preventDefault(); dropEl.classList.remove("over"); }));
    dropEl.addEventListener("drop", e => onFiles(Array.from(e.dataTransfer.files)));
  }
  function renderFileList(el, files, onChange) {
    el.innerHTML = "";
    files.forEach((f, i) => {
      const d = document.createElement("div"); d.className = "fitem";
      d.innerHTML = `<span class="nm">${i + 1}. ${esc(f.name)}</span><span>${fmtBytes(f.size)}</span>`;
      const mk = (label, title, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.title = title; b.onclick = fn; return b; };
      if (onChange) {
        d.appendChild(mk("↑", "Move up", () => { if (i > 0) { [files[i - 1], files[i]] = [files[i], files[i - 1]]; onChange(); } }));
        d.appendChild(mk("↓", "Move down", () => { if (i < files.length - 1) { [files[i + 1], files[i]] = [files[i], files[i + 1]]; onChange(); } }));
        d.appendChild(mk("✕", "Remove", () => { files.splice(i, 1); onChange(); }));
      }
      el.appendChild(d);
    });
  }
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  return { $, $$, fmtBytes, download, status, copyText, esc, elementToPdf, filePicker, renderFileList, pick, shuffle };
})();
