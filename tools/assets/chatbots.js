/* Industry chatbot samples — rule-based, runs fully in the browser.
   This is the same style of instant-answer assistant Nexora AI builds for clients,
   customised with their real menu, prices and booking system. */
(function (root) {
  const BOTS = {
    restaurant: {
      name: "Spice Route Restaurant", tag: "Sample assistant · replies instantly, 24/7",
      hello: "Hello! Welcome to Spice Route 🍽️ I can help with our menu, prices, table booking and home delivery. What would you like to know?",
      quick: ["Show menu", "Book a table", "Home delivery?", "Opening hours"],
      intents: [
        [/menu|food|dish|eat/, "Today's favourites: Chicken Karahi (Rs 1,450), Beef Biryani (Rs 650), Seekh Kebab (Rs 550), and our famous Mint Margarita (Rs 250). Want the full menu with prices?"],
        [/price|cost|rate/, "Most main dishes are Rs 550–1,450. Family platters start at Rs 2,999. Tell me how many people are coming and I will suggest the best option."],
        [/book|table|reserve|reservation/, "Great! For a table booking I just need: your name, number of guests, date and time. A real Nexora assistant would save this and confirm instantly."],
        [/deliver|home|order/, "Yes, we deliver within 8 km in about 35–45 minutes. Delivery is free on orders above Rs 1,500. What would you like to order?"],
        [/hour|open|close|timing/, "We are open every day from 12:00 PM to 12:00 AM. Kitchen last order is 11:30 PM."],
        [/location|where|address/, "We are on Main Boulevard, near City Center. Tap the location pin on our profile for directions."]
      ]
    },
    clinic: {
      name: "CarePoint Clinic", tag: "Sample assistant · appointments & patient help",
      hello: "Hello, welcome to CarePoint Clinic 🏥 I can help you book an appointment, check doctor timings and answer common questions.",
      quick: ["Book appointment", "Doctor timings", "Consultation fee", "Clinic location"],
      intents: [
        [/appoint|book|visit|doctor/, "I can book that for you. Please share the patient's name, preferred doctor and a suitable day. A real Nexora assistant would confirm your slot right away."],
        [/timing|hour|open|available/, "Dr. Ahmed (General Physician): Mon–Sat, 10 AM–2 PM and 6–9 PM. Dr. Fatima (Dental): Mon–Fri, 4–8 PM."],
        [/fee|price|cost|charge/, "General consultation is Rs 1,500 and dental consultation is Rs 2,000. Follow-up within 7 days is free."],
        [/location|where|address/, "CarePoint Clinic is on Hospital Road, opposite the main pharmacy. Parking is available outside."],
        [/emergency|urgent|pain/, "If this is an emergency, please call the clinic directly or visit the nearest hospital. For urgent but non-emergency help, tell me your symptoms and I will guide you."],
        [/report|test|lab/, "Lab reports are usually ready within 24 hours. Share your report ID and a real assistant would fetch the status for you."]
      ]
    },
    hotel: {
      name: "Palm Court Hotel", tag: "Sample assistant · rooms, booking & guest help",
      hello: "Welcome to Palm Court Hotel 🏨 I can help with room prices, availability, check-in times and facilities.",
      quick: ["Room prices", "Book a room", "Check-in time", "Facilities"],
      intents: [
        [/price|rate|cost|room/, "Deluxe Room: Rs 9,500/night. Executive Room: Rs 13,500/night. Family Suite: Rs 19,000/night. Breakfast is included in all rooms."],
        [/book|reserve|availab/, "Lovely! Please share your check-in date, number of nights and guests. A real Nexora assistant would check live availability and confirm your booking."],
        [/check.?in|check.?out/, "Check-in is from 2:00 PM and check-out is by 12:00 PM. Early check-in is available on request, subject to availability."],
        [/facilit|pool|gym|wifi|breakfast/, "We offer free Wi-Fi, complimentary breakfast, a gym, rooftop pool and 24/7 room service."],
        [/location|where|address|airport/, "We are 15 minutes from the airport in the city center. Airport pickup can be arranged for Rs 2,500."],
        [/cancel|refund/, "Free cancellation is available up to 24 hours before check-in. After that, one night's charge applies."]
      ]
    },
    realestate: {
      name: "Skyline Properties", tag: "Sample assistant · homes, plots & site visits",
      hello: "Hello! Welcome to Skyline Properties 🏠 Tell me your budget and preferred area, and I will show matching homes and plots.",
      quick: ["Homes under 1 crore", "Plots available", "Book a site visit", "Payment plans"],
      intents: [
        [/under|budget|crore|lakh|price/, "In that range we currently have 5-marla homes from Rs 85 lakh and 10-marla plots from Rs 65 lakh in developing sectors. Which city area do you prefer?"],
        [/plot|land/, "Available plots: 5 marla (Rs 42 lakh), 10 marla (Rs 78 lakh) and 1 kanal (Rs 1.6 crore), all with clear files and possession. Want details of any size?"],
        [/visit|site|see|tour/, "I can arrange a site visit this weekend. Please share your name, phone number and preferred day — a real Nexora assistant would book it and send a reminder."],
        [/installment|payment|plan|monthly/, "Yes, easy installments are available: 20% booking, then monthly payments over 2–3 years with no hidden charges."],
        [/rent|lease/, "Rental options: 2-bed flats from Rs 45,000/month and houses from Rs 90,000/month in prime areas. Which area suits you?"],
        [/location|where|office/, "Our office is on Main Commercial Avenue. Most of our projects are within 20 minutes of the city center."]
      ]
    }
  };
  function reply(botKey, text) {
    const bot = BOTS[botKey];
    const t = " " + text.toLowerCase() + " ";
    if (/\b(hi|hello|hey|salam|assalam)\b/.test(t)) return bot.hello;
    if (/thank|shukria/.test(t)) return "You are most welcome! Anything else I can help with?";
    if (/human|agent|person|call/.test(t)) return "Of course — a real Nexora assistant would hand this chat to your team with the full conversation. You can also reach Nexora AI at team.nexoraaiofficial@gmail.com.";
    for (const [re, ans] of bot.intents) if (re.test(t)) return ans;
    return "Good question! In a real Nexora AI assistant, this answer would come from the business's own information. Try asking about prices, booking, timings or location — or tap a button below.";
  }
  const api = { BOTS, reply };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.NXChat = api;

  if (typeof document === "undefined") return;
  const { $, $$ } = window.NX;
  let current = "restaurant";
  const msgs = $("#msgs");
  function add(text, who) {
    const d = document.createElement("div"); d.className = "msg " + who; d.textContent = text;
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
  }
  function load(key) {
    current = key;
    const bot = BOTS[key];
    $("#chatname").textContent = bot.name;
    $("#chattag").textContent = bot.tag;
    msgs.innerHTML = ""; add(bot.hello, "bot");
    const q = $("#quick"); q.innerHTML = "";
    bot.quick.forEach(label => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = label;
      b.onclick = () => send(label); q.appendChild(b);
    });
    $$(".tab").forEach(t => t.classList.toggle("on", t.dataset.bot === key));
  }
  function send(text) {
    const v = (text || $("#chattext").value).trim(); if (!v) return;
    add(v, "me"); $("#chattext").value = "";
    const typing = document.createElement("div"); typing.className = "msg bot"; typing.textContent = "Typing…";
    msgs.appendChild(typing); msgs.scrollTop = msgs.scrollHeight;
    setTimeout(() => { typing.remove(); add(reply(current, v), "bot"); }, 550);
  }
  $$(".tab").forEach(t => t.onclick = () => load(t.dataset.bot));
  $("#send").onclick = () => send();
  $("#chattext").addEventListener("keydown", e => { if (e.key === "Enter") send(); });
  load("restaurant");
})(typeof window !== "undefined" ? window : globalThis);
