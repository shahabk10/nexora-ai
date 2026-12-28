/* PDF tools — 100% browser-side with pdf-lib / pdf.js / mammoth (open source, vendored). */
(function () {
  const { $, fmtBytes, download, status, esc, elementToPdf, filePicker, renderFileList } = NX;
  const tool = document.body.dataset.tool;
  const st = $("#status");
  const base = n => n.replace(/\.[^.]+$/, "");

  if (tool === "word-to-pdf") {
    let file = null;
    filePicker($("#drop"), $("#file"), fs => {
      file = fs.find(f => /\.docx$/i.test(f.name)) || null;
      if (!file) return status(st, "Please choose a .docx Word file. Old .doc files are not supported — open it in Word and save as .docx first.", "err");
      status(st, "Selected: " + file.name + " (" + fmtBytes(file.size) + "). Press Convert to PDF.");
      $("#go").disabled = false;
    });
    $("#go").onclick = async () => {
      if (!file) return;
      $("#go").disabled = true; status(st, "Converting in your browser…");
      try {
        const buf = await file.arrayBuffer();
        const res = await mammoth.convertToHtml({ arrayBuffer: buf });
        const prev = $("#preview");
        prev.innerHTML = '<div class="docprev" id="docprev">' + res.value + "</div>";
        prev.hidden = false;
        await new Promise(r => setTimeout(r, 60));
        await elementToPdf($("#docprev"), base(file.name) + ".pdf");
        status(st, "Done — your PDF has downloaded. Text, headings, lists, tables and images are kept; complex page layout (columns, text boxes, exact fonts) may look slightly different from Word.", "ok");
      } catch (e) { status(st, "Could not convert this file: " + e.message, "err"); }
      $("#go").disabled = false;
    };
  }

  if (tool === "merge-pdf") {
    let files = [];
    const refresh = () => { renderFileList($("#list"), files, refresh); $("#go").disabled = files.length < 2; };
    filePicker($("#drop"), $("#file"), fs => {
      files = files.concat(fs.filter(f => /\.pdf$/i.test(f.name) || f.type === "application/pdf"));
      refresh();
      status(st, files.length ? files.length + " PDF(s) ready. Use ↑ ↓ to set the order, then merge." : "Please choose PDF files.", files.length ? "" : "err");
    });
    $("#go").onclick = async () => {
      $("#go").disabled = true; status(st, "Merging in your browser…");
      try {
        const { PDFDocument } = PDFLib;
        const out = await PDFDocument.create();
        let pages = 0;
        for (const f of files) {
          const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
          const copied = await out.copyPages(src, src.getPageIndices());
          copied.forEach(p => out.addPage(p)); pages += copied.length;
        }
        const bytes = await out.save();
        download(new Blob([bytes], { type: "application/pdf" }), "merged.pdf");
        status(st, `Done — ${files.length} files merged into one PDF with ${pages} pages (${fmtBytes(bytes.length)}).`, "ok");
      } catch (e) { status(st, "Merge failed: " + e.message, "err"); }
      $("#go").disabled = false;
    };
  }

  if (tool === "split-pdf") {
    let file = null, pageCount = 0;
    filePicker($("#drop"), $("#file"), async fs => {
      file = fs.find(f => /\.pdf$/i.test(f.name)) || null;
      if (!file) return status(st, "Please choose a PDF file.", "err");
      try {
        const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        pageCount = doc.getPageCount();
        status(st, `${file.name} has ${pageCount} page(s). Enter pages like 1-3,5 or split every page.`);
        $("#go").disabled = false; $("#goall").disabled = false;
      } catch (e) { status(st, "Could not read this PDF: " + e.message, "err"); }
    });
    function parseRanges(txt, total) {
      const out = [];
      for (const part of txt.split(",")) {
        const m = part.trim().match(/^(\d+)\s*(?:-\s*(\d+))?$/);
        if (!m) throw new Error("Use a format like 1-3,5,8");
        let a = +m[1], b = m[2] ? +m[2] : a;
        if (a < 1 || b > total || a > b) throw new Error(`Pages must be between 1 and ${total}.`);
        for (let i = a; i <= b; i++) if (!out.includes(i - 1)) out.push(i - 1);
      }
      return out;
    }
    $("#go").onclick = async () => {
      try {
        const idx = parseRanges($("#ranges").value, pageCount);
        const src = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        const out = await PDFLib.PDFDocument.create();
        (await out.copyPages(src, idx)).forEach(p => out.addPage(p));
        const bytes = await out.save();
        download(new Blob([bytes], { type: "application/pdf" }), base(file.name) + "-pages.pdf");
        status(st, `Done — extracted ${idx.length} page(s) into a new PDF.`, "ok");
      } catch (e) { status(st, e.message, "err"); }
    };
    $("#goall").onclick = async () => {
      $("#goall").disabled = true; status(st, "Splitting every page…");
      try {
        const src = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        const zip = new JSZip();
        for (let i = 0; i < pageCount; i++) {
          const out = await PDFLib.PDFDocument.create();
          (await out.copyPages(src, [i])).forEach(p => out.addPage(p));
          zip.file(`${base(file.name)}-page-${i + 1}.pdf`, await out.save());
        }
        download(await zip.generateAsync({ type: "blob" }), base(file.name) + "-split.zip");
        status(st, `Done — ${pageCount} single-page PDFs downloaded as one ZIP.`, "ok");
      } catch (e) { status(st, "Split failed: " + e.message, "err"); }
      $("#goall").disabled = false;
    };
  }

  if (tool === "compress-pdf") {
    let file = null;
    filePicker($("#drop"), $("#file"), fs => {
      file = fs.find(f => /\.pdf$/i.test(f.name)) || null;
      if (!file) return status(st, "Please choose a PDF file.", "err");
      status(st, "Selected: " + file.name + " (" + fmtBytes(file.size) + "). Choose a mode and press Compress.");
      $("#go").disabled = false;
    });
    $("#quality").oninput = e => $("#qval").textContent = e.target.value + "%";
    $("#go").onclick = async () => {
      $("#go").disabled = true;
      try {
        const buf = await file.arrayBuffer();
        let bytes, note;
        if ($("#mode").value === "smart") {
          status(st, "Compressing (keeping text selectable)…");
          const doc = await PDFLib.PDFDocument.load(buf, { ignoreEncryption: true });
          bytes = await doc.save({ useObjectStreams: true });
          note = "Smart mode keeps text selectable. PDFs that are already optimized may shrink only a little — use Strong mode for scanned/image PDFs.";
        } else {
          status(st, "Compressing pages as images… this can take a few seconds.");
          pdfjsLib.GlobalWorkerOptions.workerSrc = "../assets/vendor/pdf.worker.min.js";
          const pdf = await pdfjsLib.getDocument({ data: buf.slice(0) }).promise;
          const out = await PDFLib.PDFDocument.create();
          const q = +$("#quality").value / 100;
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const vp0 = page.getViewport({ scale: 1 });
            const scale = Math.min(2, 1500 / vp0.width);
            const vp = page.getViewport({ scale });
            const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
            await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
            const jpg = await new Promise(r => c.toBlob(r, "image/jpeg", q));
            const img = await out.embedJpg(await jpg.arrayBuffer());
            const p = out.addPage([vp0.width, vp0.height]);
            p.drawImage(img, { x: 0, y: 0, width: vp0.width, height: vp0.height });
            status(st, `Compressing page ${i} of ${pdf.numPages}…`);
          }
          bytes = await out.save({ useObjectStreams: true });
          note = "Strong mode rebuilds pages as images, so text is no longer selectable — best for scanned PDFs and photos.";
        }
        download(new Blob([bytes], { type: "application/pdf" }), base(file.name) + "-compressed.pdf");
        const pct = Math.max(0, Math.round((1 - bytes.length / file.size) * 100));
        status(st, `Done — ${fmtBytes(file.size)} → ${fmtBytes(bytes.length)} (${pct}% smaller).\n${note}`, "ok");
      } catch (e) { status(st, "Compression failed: " + e.message, "err"); }
      $("#go").disabled = false;
    };
  }

  if (tool === "image-to-pdf") {
    let files = [];
    const refresh = () => { renderFileList($("#list"), files, refresh); $("#go").disabled = !files.length; };
    filePicker($("#drop"), $("#file"), fs => {
      files = files.concat(fs.filter(f => /^image\//.test(f.type)));
      refresh();
      status(st, files.length ? files.length + " image(s) ready. Set the order with ↑ ↓, then create the PDF." : "Please choose image files (JPG, PNG, WebP).", files.length ? "" : "err");
    });
    async function toJpegBytes(f) {
      const bmp = await createImageBitmap(f);
      const c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height;
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0);
      const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.92));
      return { bytes: await blob.arrayBuffer(), w: bmp.width, h: bmp.height };
    }
    $("#go").onclick = async () => {
      $("#go").disabled = true; status(st, "Building your PDF…");
      try {
        const out = await PDFLib.PDFDocument.create();
        const fit = $("#pagesize").value === "fit";
        for (const f of files) {
          const { bytes, w, h } = await toJpegBytes(f);
          const img = await out.embedJpg(bytes);
          if (fit) {
            const p = out.addPage([w * 0.75, h * 0.75]);
            p.drawImage(img, { x: 0, y: 0, width: w * 0.75, height: h * 0.75 });
          } else {
            const A4 = [595.28, 841.89], land = w > h;
            const pw = land ? A4[1] : A4[0], ph = land ? A4[0] : A4[1], m = 28;
            const s = Math.min((pw - 2 * m) / w, (ph - 2 * m) / h);
            const p = out.addPage([pw, ph]);
            p.drawImage(img, { x: (pw - w * s) / 2, y: (ph - h * s) / 2, width: w * s, height: h * s });
          }
        }
        const bytes = await out.save();
        download(new Blob([bytes], { type: "application/pdf" }), "images.pdf");
        status(st, `Done — ${files.length} image(s) converted into a ${files.length}-page PDF (${fmtBytes(bytes.length)}).`, "ok");
      } catch (e) { status(st, "Conversion failed: " + e.message, "err"); }
      $("#go").disabled = false;
    };
  }
})();
