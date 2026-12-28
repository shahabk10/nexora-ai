/* Invoice builder — live preview, PDF download, all in browser. */
(function () {
  const { $, status, esc, elementToPdf } = NX;
  const tool = document.body.dataset.tool;
  const st = $("#status");
  const lines = s => s.split("\n").map(x => x.trim()).filter(Boolean);


  if (tool === "invoice-generator") {
    const tbody = $("#items");
    function addRow(desc = "", qty = 1, price = "") {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td><input type="text" class="d" placeholder="Service / item" value="${esc(desc)}"></td>
        <td style="width:76px"><input type="number" class="q" min="0" step="any" value="${qty}"></td>
        <td style="width:110px"><input type="number" class="p" min="0" step="any" placeholder="0.00" value="${price}"></td>
        <td style="width:44px"><button type="button" class="btn small alt" title="Remove">✕</button></td>`;
      tr.querySelector("button").onclick = () => { tr.remove(); render(); };
      tr.querySelectorAll("input").forEach(i => i.addEventListener("input", render));
      tbody.appendChild(tr);
    }
    function money(n) { return $("#currency").value + " " + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
    function render() {
      let sub = 0; const rows = [];
      tbody.querySelectorAll("tr").forEach(tr => {
        const d = tr.querySelector(".d").value.trim(), q = parseFloat(tr.querySelector(".q").value) || 0, p = parseFloat(tr.querySelector(".p").value) || 0;
        sub += q * p; if (d || p) rows.push([d, q, p]);
      });
      const tax = sub * (parseFloat($("#tax").value) || 0) / 100;
      const disc = sub * (parseFloat($("#discount").value) || 0) / 100;
      const total = sub + tax - disc;
      $("#invoice").innerHTML = `
        <div style="font-family:Inter,system-ui,sans-serif;color:#17203a;line-height:1.55">
          <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap">
            <div><h2 style="margin:0;color:#2563eb;font-size:27px">INVOICE</h2>
            <div style="color:#5b6b8c;font-size:13.5px">#${esc($("#number").value || "001")} · Issued ${esc($("#date").value)}${$("#due").value ? " · Due " + esc($("#due").value) : ""}</div></div>
            <div style="text-align:right"><b>${esc($("#business").value || "Your Business")}</b><div style="color:#5b6b8c;font-size:13.5px;white-space:pre-line">${esc($("#bcontact").value)}</div></div>
          </div>
          <div style="margin-top:20px"><span style="color:#5b6b8c;font-size:12.5px;font-weight:700;letter-spacing:1px">BILLED TO</span><br>
          <b>${esc($("#client").value || "Client name")}</b><div style="color:#5b6b8c;font-size:13.5px;white-space:pre-line">${esc($("#ccontact").value)}</div></div>
          <table style="width:100%;border-collapse:collapse;margin-top:18px;font-size:14.5px">
            <tr style="background:#eef2ff;text-align:left"><th style="padding:9px">Description</th><th style="padding:9px">Qty</th><th style="padding:9px">Price</th><th style="padding:9px;text-align:right">Amount</th></tr>
            ${rows.map(r => `<tr style="border-bottom:1px solid #e2e8f5"><td style="padding:9px">${esc(r[0])}</td><td style="padding:9px">${r[1]}</td><td style="padding:9px">${money(r[2])}</td><td style="padding:9px;text-align:right">${money(r[1] * r[2])}</td></tr>`).join("") || '<tr><td colspan="4" style="padding:9px;color:#5b6b8c">Add an item above…</td></tr>'}
          </table>
          <div style="text-align:right;margin-top:14px;font-size:15px;line-height:1.9">
            Subtotal: ${money(sub)}<br>${tax ? "Tax: " + money(tax) + "<br>" : ""}${disc ? "Discount: −" + money(disc) + "<br>" : ""}
            <b style="font-size:19px;color:#2563eb">Total due: ${money(total)}</b></div>
          ${$("#notes").value.trim() ? `<p style="color:#5b6b8c;font-size:13.5px;margin-top:16px;white-space:pre-line">${esc($("#notes").value)}</p>` : ""}
        </div>`;
      return total;
    }
    ["business", "bcontact", "client", "ccontact", "number", "date", "due", "currency", "tax", "discount", "notes"]
      .forEach(id => $("#" + id).addEventListener("input", render));
    $("#additem").onclick = () => { addRow(); render(); };
    $("#date").value = new Date().toISOString().slice(0, 10);
    addRow("AI chatbot setup", 1, 199); addRow("Monthly support", 1, 49);
    render();
    $("#go").onclick = async () => {
      $("#go").disabled = true; status(st, "Creating your invoice PDF…");
      try { await elementToPdf($("#invoicewrap"), "Invoice-" + ($("#number").value || "001") + ".pdf"); status(st, "Done — your invoice PDF has downloaded.", "ok"); }
      catch (e) { status(st, "Could not create PDF: " + e.message, "err"); }
      $("#go").disabled = false;
    };
  }
})();
