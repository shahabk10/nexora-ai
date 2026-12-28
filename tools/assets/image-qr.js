/* Image compressor + QR generator — browser-side, unlimited. */
(function () {
  const { $, fmtBytes, download, status, esc, filePicker, renderFileList } = NX;
  const tool = document.body.dataset.tool;
  const st = $("#status");

  if (tool === "image-compressor") {
    let files = [], results = [];
    const refresh = () => { renderFileList($("#list"), files, refresh); $("#go").disabled = !files.length; };
    filePicker($("#drop"), $("#file"), fs => {
      files = files.concat(fs.filter(f => /^image\//.test(f.type)));
      refresh();
      status(st, files.length ? files.length + " image(s) ready. Adjust quality, then compress." : "Please choose image files.", files.length ? "" : "err");
    });
    $("#quality").oninput = e => $("#qval").textContent = e.target.value + "%";
    async function compressOne(f) {
      const bmp = await createImageBitmap(f);
      const maxW = +$("#maxw").value || 0;
      const s = maxW && bmp.width > maxW ? maxW / bmp.width : 1;
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
      const x = c.getContext("2d");
      if ($("#format").value === "image/jpeg") { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); }
      x.drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, $("#format").value, +$("#quality").value / 100));
      const ext = { "image/jpeg": "jpg", "image/webp": "webp", "image/png": "png" }[$("#format").value];
      return { blob, name: f.name.replace(/\.[^.]+$/, "") + "-compressed." + ext, before: f.size, url: URL.createObjectURL(blob) };
    }
    $("#go").onclick = async () => {
      $("#go").disabled = true; status(st, "Compressing in your browser…");
      try {
        results = [];
        for (const f of files) results.push(await compressOne(f));
        const out = $("#out"); out.innerHTML = "";
        let tb = 0, ta = 0;
        results.forEach(r => {
          tb += r.before; ta += r.blob.size;
          const pct = Math.max(0, Math.round((1 - r.blob.size / r.before) * 100));
          const d = document.createElement("div"); d.className = "ocard";
          d.innerHTML = `<b>${esc(r.name)}</b><br>${fmtBytes(r.before)} → ${fmtBytes(r.blob.size)} (${pct}% smaller)<div class="btnrow"><button class="btn small" type="button">Download</button></div>`;
          d.querySelector("button").onclick = () => download(r.blob, r.name);
          out.appendChild(d);
        });
        if (results.length > 1) {
          const b = document.createElement("button"); b.className = "btn"; b.textContent = "Download all as ZIP";
          b.onclick = async () => {
            const zip = new JSZip(); results.forEach(r => zip.file(r.name, r.blob));
            download(await zip.generateAsync({ type: "blob" }), "compressed-images.zip");
          };
          out.appendChild(b);
        }
        const prev = $("#preview");
        prev.innerHTML = `<img alt="Compressed preview" src="${results[0].url}">`; prev.hidden = false;
        status(st, `Done — total ${fmtBytes(tb)} → ${fmtBytes(ta)}.`, "ok");
      } catch (e) { status(st, "Compression failed: " + e.message, "err"); }
      $("#go").disabled = false;
    };
  }

  if (tool === "qr-code-generator") {
    const canvas = $("#qr");
    const escWifi = s => s.replace(/([\\;,:"])/g, "\\$1");
    function content() {
      const type = $("#type").value, v = $("#text").value.trim();
      if (type === "wifi") {
        const ssid = $("#ssid").value.trim(), pass = $("#wpass").value;
        if (!ssid) return "";
        return pass ? `WIFI:T:WPA;S:${escWifi(ssid)};P:${escWifi(pass)};;`
                    : `WIFI:T:nopass;S:${escWifi(ssid)};;`;
      }
      if (!v) return "";
      if (type === "email") return "mailto:" + v.replace(/^mailto:/i, "");
      if (type === "phone") return "tel:" + v.replace(/[^+0-9]/g, "");
      if (type === "url" && !/^https?:\/\//i.test(v)) return "https://" + v;
      return v;
    }
    function draw() {
      const data = content();
      $("#wififields").hidden = $("#type").value !== "wifi";
      $("#textwrap").hidden = $("#type").value === "wifi";
      if (!data) {
        const x = canvas.getContext("2d");
        x.fillStyle = "#ffffff"; x.fillRect(0, 0, canvas.width, canvas.height);
        $("#go").disabled = true;
        status(st, $("#type").value === "wifi" ? "Enter your Wi-Fi name to generate the QR code." : "Type something to generate your QR code.");
        return;
      }
      try {
        const qr = qrcode(0, "M"); qr.addData(data); qr.make();
        const n = qr.getModuleCount(), quiet = 4, total = n + quiet * 2;
        const target = +$("#size").value;
        const cell = Math.max(1, Math.floor(target / total));
        const size = cell * total;
        canvas.width = size; canvas.height = size;
        const x = canvas.getContext("2d");
        x.fillStyle = $("#bg").value; x.fillRect(0, 0, size, size);
        x.fillStyle = $("#fg").value;
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
          if (qr.isDark(r, c)) x.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
        $("#go").disabled = false;
        status(st, "QR code ready — scan it with your phone camera to test, then download the PNG.", "ok");
      } catch (e) { $("#go").disabled = true; status(st, "That text is too long for one QR code. Shorten it and try again.", "err"); }
    }
    ["type", "text", "ssid", "wpass", "size", "fg", "bg"].forEach(id => {
      $("#" + id).addEventListener("input", draw); $("#" + id).addEventListener("change", draw);
    });
    const gen = $("#gen"); if (gen) gen.onclick = draw;
    $("#go").onclick = () => canvas.toBlob(b => download(b, "qr-code.png"), "image/png");
    draw();
  }
})();
