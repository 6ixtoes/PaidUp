// PaidUp waitlist page: links, sign-up form and tracking.
// ------------------------------------------------------------------
// EDIT THESE. Everything on the page reads them from here.
// ------------------------------------------------------------------
const CONFIG = {
  // Google Apps Script web app address that saves sign-ups to the Google Sheet.
  // Set it up with google-apps-script/SETUP.md, then paste the address that ends in /exec.
  SHEET_ENDPOINT: "https://script.google.com/macros/s/AKfycbwSG7m48yBOZi-GdVciiCe1dssLX8oeCHRhR7R3ok0BQUenE5oBwHXBg7G97ehS3_HV/exec",

  // Short link people share (Bitly). Used by the "Share on WhatsApp" buttons.
  SHARE_URL: "https://bit.ly/Paidupng",

  // Book a call.
  CALL_URL: "https://cal.com/greamhq/business-check",

  // Contact link for the footer and privacy notice: "mailto:you@example.com" or "https://wa.me/234XXXXXXXXXX".
  // While empty, the footer Contact link stays hidden.
  CONTACT_URL: "mailto:greambusinesssolutions@gmail.com",
  // How the contact is shown in the privacy notice, e.g. "hello@example.com" or "+234 XXX XXX XXXX".
  CONTACT_LABEL: "greambusinesssolutions@gmail.com"
};

(() => {
  // 1. Source tag. A visit to /?src=wa-lagos remembers "wa-lagos" in this browser,
  //    so it is still known if the visitor reads the privacy notice first.
  const params = new URLSearchParams(location.search);
  const clean = v => (v || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 60);
  let src = clean(params.get("src") || params.get("utm_source"));
  try {
    if (src) localStorage.setItem("paidup_src", src);
    else src = clean(localStorage.getItem("paidup_src"));
  } catch (e) { /* storage blocked: use the tag from this visit only */ }

  const track = (name) => {
    // Custom events show in Vercel Web Analytics on plans that include them; page views work on every plan.
    try { window.va && window.va("event", { name, data: { src: src || "direct" } }); } catch (e) {}
  };

  // 2. Book a call: cal.com keeps metadata[...] on each booking, so you can see the channel.
  const call = new URL(CONFIG.CALL_URL);
  if (src) call.searchParams.set("metadata[src]", src);
  document.querySelectorAll(".js-call").forEach(a => {
    a.href = call.toString(); a.target = "_blank"; a.rel = "noopener";
    a.addEventListener("click", () => track("book_call_click"));
  });

  // 2b. Share buttons: open WhatsApp with a short message and the Bitly link.
  const shareText = "Have a look at PaidUp, an application that shows who owes your business and sends polite WhatsApp reminders. Join the waitlist: " + CONFIG.SHARE_URL;
  document.querySelectorAll(".js-share").forEach(a => {
    a.href = "https://wa.me/?text=" + encodeURIComponent(shareText);
    a.target = "_blank"; a.rel = "noopener";
    a.addEventListener("click", () => track("share_click"));
  });

  document.querySelectorAll(".js-wait").forEach(a => a.addEventListener("click", () => track("waitlist_button_click")));

  // 3. Contact link.
  if (CONFIG.CONTACT_URL) {
    document.querySelectorAll(".js-contact").forEach(a => {
      a.href = CONFIG.CONTACT_URL;
      a.hidden = false;
      if (a.dataset.label !== undefined) a.textContent = CONFIG.CONTACT_LABEL || CONFIG.CONTACT_URL.replace(/^mailto:/, "");
    });
    document.querySelectorAll(".js-contact-missing").forEach(el => { el.hidden = true; });
  }

  // 4. Sign-up form -> Google Sheet.
  const form = document.getElementById("signup");
  if (!form) return;
  const err = form.querySelector(".f-err");
  const btn = form.querySelector("button[type=submit]");
  form.elements.source.value = src || "direct";

  const showError = (msg, el) => {
    err.textContent = msg; err.hidden = false;
    if (el) el.focus();
  };

  form.addEventListener("input", e => {
    const box = e.target.closest("fieldset, .consent") || e.target;
    box.classList.remove("bad");
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    err.hidden = true;
    form.querySelectorAll(".bad").forEach(x => x.classList.remove("bad"));

    // Mark every missing or wrong answer, then focus the first one.
    let first = null;
    for (const el of form.querySelectorAll("input, select")) {
      if (el.type === "hidden" || el.closest(".hp") || el.checkValidity()) continue;
      (el.closest("fieldset") || el.closest(".consent") || el).classList.add("bad");
      first = first || el;
    }
    if (first) {
      const msg = first.name === "consent" ? "Please tick the box to agree we can contact you."
        : first.name === "whatsapp" ? "Please enter your WhatsApp number with the country code, e.g. +234 803 000 0000."
        : first.name === "email" ? "Please check your email address, or leave it empty."
        : "Please fill in the parts marked in red.";
      return showError(msg, first);
    }

    if (!CONFIG.SHEET_ENDPOINT) {
      return showError("Sign-ups open very soon. Please book a call below and we'll add you ourselves.");
    }

    btn.disabled = true; btn.textContent = "Sending…";
    const data = new URLSearchParams(new FormData(form));
    data.set("page", location.origin + location.pathname);
    try {
      // Apps Script does not send CORS headers we can read, so the reply is opaque.
      // A network failure still throws, which is the case we need to catch.
      await fetch(CONFIG.SHEET_ENDPOINT, { method: "POST", mode: "no-cors", body: data });
      track("waitlist_signup");
      form.hidden = true;
      const thanks = document.getElementById("thanks");
      thanks.hidden = false;
      const tf = document.getElementById("talk-first"); if (tf) tf.hidden = true;
      thanks.focus();
    } catch (x) {
      btn.disabled = false; btn.textContent = "Join the waitlist";
      showError("That didn't send. Please check your connection and try again.");
    }
  });
})();
