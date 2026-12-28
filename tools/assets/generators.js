/* Caption / business-name / email / FAQ generators.
   Honest note: these use rich local templates and word banks in your browser —
   unlimited and free forever, no server AI, no API, no quota. */
(function (root) {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

  function captions({ topic, platform, tone, emojis, hashtags }) {
    const t = topic.trim() || "our latest work";
    const hooks = {
      friendly: [`We put our heart into ${t} 💙`, `Good news — ${t} is here!`, `Made with care: ${t}`, `Your day just got better with ${t} ✨`, `Small team, big dreams — ${t}`, `Thank you for being part of ${t} 🙏`],
      professional: [`Introducing ${t}.`, `Quality you can measure: ${t}.`, `${cap(t)} — built for results.`, `Now available: ${t}.`, `See what ${t} can do for your business.`, `${cap(t)}, delivered with care and precision.`],
      funny: [`POV: you finally tried ${t} 😂`, `${cap(t)} walked in and stole the show 🤣`, `Warning: ${t} may cause happy customers 😄`, `We came, we saw, we ${t} 😎`, `Nobody: … Us: ${t} 🔥`, `Tell me you love ${t} without telling me 👀`],
      sales: [`Limited offer on ${t} — don't miss out!`, `Get ${t} today and save big 💸`, `${cap(t)} at a price you'll love.`, `Your competitors already have ${t}. Do you?`, `Order ${t} now — quality guaranteed.`, `Special deal: ${t}, only for a short time ⏰`]
    };
    const ctas = {
      Instagram: ["DM us to order 📩", "Link in bio to get started 🔗", "Tag someone who needs this 👇", "Save this post for later 📌"],
      Facebook: ["Message our page to order.", "Comment below and we will reply.", "Share with a friend who needs this."],
      TikTok: ["Follow for more 🔥", "Comment your thoughts 👇", "Link in bio!"],
      LinkedIn: ["Connect with us to learn more.", "Message us for a consultation.", "Visit our website for details."],
      "X (Twitter)": ["Retweet to spread the word.", "Reply with your thoughts.", "Link below 👇"]
    };
    const tags = ["#smallbusiness", "#quality", "#musttry", "#trending", "#supportlocal", "#newarrival", "#bestchoice", "#customersfirst"];
    const topicTag = "#" + t.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(/\s+/).slice(0, 3).join("");
    return shuffle(hooks[tone] || hooks.friendly).map(h => {
      let c = emojis ? h : h.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").replace(/\s+/g, " ").trim();
      c += "\n" + pick(ctas[platform] || ctas.Instagram);
      if (hashtags) c += "\n" + shuffle([topicTag, ...tags]).slice(0, 5).join(" ");
      return c;
    });
  }

  function businessNames({ keyword, industry, style }) {
    const k = (keyword.trim() || "Nova").replace(/\s+/g, "");
    const K = cap(k.toLowerCase());
    const pre = ["Get", "Go", "Try", "Hello", "My", "The", "Pro", "Smart", "Bright", "Swift"];
    const suf = {
      modern: ["ly", "Hub", "Lab", "Works", "Nest", "Loop", "Stack", "Flow", "Base", "HQ"],
      professional: ["Group", "Solutions", "Consulting", "Partners", "Associates", "Services", "Enterprises", "Global"],
      creative: ["Bloom", "Spark", "Pixel", "Wave", "Beam", "Craft", "Nest", "Pop", "Glow", "Dash"],
      local: ["Bazaar", "Corner", "Point", "House", "Center", "Mart", "Studio", "Kitchen"]
    };
    const ind = industry.trim() ? " " + cap(industry.trim()) : "";
    const names = new Set();
    (suf[style] || suf.modern).forEach(s => names.add(K + s));
    pre.forEach(p => names.add(p + K));
    names.add(K + ind); names.add(K + " & Co"); names.add("Studio " + K); names.add(K + "ify"); names.add(K + "ora"); names.add(K + "nex");
    return shuffle(Array.from(names)).slice(0, 18);
  }

  function email({ purpose, recipient, sender, details, tone }) {
    const to = recipient.trim() || "Sir/Madam";
    const from = sender.trim() || "Your Name";
    const d = details.trim();
    const formal = tone === "formal";
    const open = formal ? `Dear ${to},` : `Hello ${to},`;
    const close = formal ? `Kind regards,\n${from}` : `Best regards,\n${from}`;
    const bodies = {
      "Job application": [`I am writing to apply for the position at your organization. ${d || "My skills and experience match the role well, and I would welcome the chance to discuss how I can contribute to your team."}`, "Application for the Position"],
      "Follow-up": [`I hope you are well. I am following up on my previous message. ${d || "I would be grateful for an update whenever it is convenient for you."} Please let me know if you need anything further from my side.`, "Follow-Up on My Previous Message"],
      "Meeting request": [`I would like to request a short meeting to discuss ${d || "an important matter"}. I am flexible with timing and can adjust to your schedule. Please let me know a time that works for you.`, "Request for a Meeting"],
      "Thank you": [`Thank you very much for ${d || "your time and support"}. I truly appreciate it, and I hope we stay in touch.`, "Thank You"],
      "Business proposal": [`I am reaching out with a proposal that could benefit your business. ${d || "We help companies save time and serve customers faster using modern AI tools, at a price designed for small and growing businesses."} I would be happy to share details and examples whenever you are ready.`, "Proposal for Your Business"],
      "Payment reminder": [`This is a friendly reminder regarding the pending payment${d ? " for " + d : ""}. Kindly process it at your earliest convenience, and please let me know if you need the invoice again.`, "Friendly Payment Reminder"],
      "Leave request": [`I would like to request leave ${d || "for a few days"} due to personal reasons. I will complete my pending work before leaving and hand over anything urgent to the team. Kindly approve my request.`, "Leave Request"],
      "Complaint": [`I am writing regarding an issue I faced: ${d || "the service did not meet the expected standard"}. I would appreciate it if your team could look into this and help resolve it at the earliest.`, "Request for Resolution of an Issue"]
    };
    const [body, subject] = bodies[purpose] || bodies["Follow-up"];
    return { subject, text: `${open}\n\n${body}\n\n${close}` };
  }

  function faqs({ business, type, services, hours, location, contact }) {
    const b = business.trim() || "our business";
    const s = services.trim() || "our services";
    return [
      [`What does ${b} offer?`, `${b} offers ${s}. Every customer gets honest pricing and friendly support from start to finish.`],
      [`Where is ${b} located?`, location.trim() ? `We are located at ${location.trim()}. You are welcome to visit us during opening hours.` : `Contact us and we will share our exact location and directions.`],
      [`What are your opening hours?`, hours.trim() ? `We are open ${hours.trim()}. Messages received outside these hours are answered first thing the next working day.` : `We reply to messages as quickly as possible during the day.`],
      [`How can I book or place an order?`, contact.trim() ? `Simply reach us at ${contact.trim()} with your details, and our team will confirm your booking or order.` : `Send us a message with your details and our team will confirm everything with you.`],
      [`What are your prices?`, `Prices depend on what you choose from ${s}. Message us for an exact quote — there are no hidden charges.`],
      [`Do you offer delivery or online service?`, `Yes, wherever possible we serve customers online and arrange delivery. Ask us about your area when you contact us.`],
      [`How do I pay?`, `We accept common payment methods including bank transfer and cash where applicable. Payment details are shared when your order is confirmed.`],
      [`Why choose ${b}?`, `Because we focus on quality, honest communication and fast response${type.trim() ? " for every " + type.trim() + " customer" : ""}. Your satisfaction is our priority.`]
    ];
  }

  const api = { captions, businessNames, email, faqs };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.NXGen = api;

  /* ---- page wiring (browser only) ---- */
  if (typeof document === "undefined") return;
  const { $, status, esc, copyText, download } = window.NX;
  const tool = document.body.dataset.tool;
  const st = $("#status");
  function cards(items, render) {
    const out = $("#out"); out.innerHTML = "";
    items.forEach(it => {
      const d = document.createElement("div"); d.className = "ocard";
      d.innerHTML = render(it);
      const b = document.createElement("button"); b.className = "btn small alt"; b.textContent = "Copy";
      b.onclick = () => copyText(typeof it === "string" ? it : it.copy, b);
      const row = document.createElement("div"); row.className = "btnrow"; row.appendChild(b);
      d.appendChild(row); out.appendChild(d);
    });
  }
  if (tool === "ai-caption-generator") {
    $("#go").onclick = () => {
      if (!$("#topic").value.trim()) return status(st, "Write what your post is about first.", "err");
      const list = captions({ topic: $("#topic").value, platform: $("#platform").value, tone: $("#tone").value, emojis: $("#emojis").checked, hashtags: $("#hashtags").checked });
      cards(list, c => esc(c));
      status(st, "6 fresh captions ready. Press Generate again for new combinations — unlimited, free forever.", "ok");
    };
  }
  if (tool === "business-name-generator") {
    $("#go").onclick = () => {
      if (!$("#keyword").value.trim()) return status(st, "Enter a keyword for your business first.", "err");
      const list = businessNames({ keyword: $("#keyword").value, industry: $("#industry").value, style: $("#style").value });
      cards(list, n => `<b style="font-size:18px">${esc(n)}</b>`);
      status(st, "18 name ideas ready. Please check domain and trademark availability before using a name commercially.", "ok");
    };
  }
  if (tool === "professional-email-writer") {
    $("#go").onclick = () => {
      const r = email({ purpose: $("#purpose").value, recipient: $("#recipient").value, sender: $("#sender").value, details: $("#details").value, tone: $("#tone").value });
      cards([{ copy: "Subject: " + r.subject + "\n\n" + r.text }], () => `<b>Subject: ${esc(r.subject)}</b>\n\n${esc(r.text)}`);
      status(st, "Your email is ready — copy it, add any final details, and send.", "ok");
    };
  }
  if (tool === "faq-generator") {
    let last = "";
    $("#go").onclick = () => {
      if (!$("#business").value.trim()) return status(st, "Enter your business name first.", "err");
      const list = faqs({ business: $("#business").value, type: $("#type").value, services: $("#services").value, hours: $("#hours").value, location: $("#location").value, contact: $("#contact").value });
      last = list.map(([q, a]) => `Q: ${q}\nA: ${a}`).join("\n\n");
      cards(list.map(([q, a]) => ({ copy: `Q: ${q}\nA: ${a}`, q, a })), it => `<b>${esc(it.q)}</b>\n${esc(it.a)}`);
      $("#dl").disabled = false;
      status(st, "8 FAQs ready for your website, Google profile or social pages.", "ok");
    };
    $("#dl").onclick = () => download(new Blob([last], { type: "text/plain" }), "faqs.txt");
  }
})(typeof window !== "undefined" ? window : globalThis);
