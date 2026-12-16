// PaidUp waitlist page: links and tracking.
// ------------------------------------------------------------------
// EDIT THESE LINKS. Everything on the page reads them from here.
// ------------------------------------------------------------------
const CONFIG = {
  // Waitlist form. Paste a Tally form link, a Google Form link, or a WhatsApp chat link
  // (e.g. https://wa.me/234XXXXXXXXXX?text=Add%20my%20business%20to%20the%20PaidUp%20waitlist).
  // While this is empty, "Join the waitlist" buttons scroll to the join section.
  WAITLIST_URL: "",

  // Name of the hidden field in the form that should receive the ?src= tag.
  // Tally: the hidden field's name, e.g. "source".
  // Google Forms: the pre-filled entry id, e.g. "entry.123456789".
  // WhatsApp links ignore this; the tag is added to the end of the message instead.
  WAITLIST_SOURCE_FIELD: "source",

  // Book a call.
  CALL_URL: "https://cal.com/greamhq/business-check",

  // Contact link for the footer and privacy notice: "mailto:you@example.com" or "https://wa.me/234XXXXXXXXXX".
  // While empty, the footer Contact link stays hidden.
  CONTACT_URL: "",
  // How the contact is shown in the privacy notice, e.g. "hello@example.com" or "+234 XXX XXX XXXX".
  CONTACT_LABEL: ""
};

(() => {
  // 1. Source tag. A visit to /?src=wa-lagos remembers "wa-lagos" for this browser,
  //    so it is still known if the visitor reads the privacy notice first.
  const params = new URLSearchParams(location.search);
  const clean = v => (v || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 60);
  let src = clean(params.get("src") || params.get("utm_source"));
  try {
    if (src) localStorage.setItem("paidup_src", src);
    else src = clean(localStorage.getItem("paidup_src"));
  } catch (e) { /* storage blocked: use the tag from this visit only */ }

  const withSrc = (url, key) => {
    if (!src) return url;
    const u = new URL(url);
    u.searchParams.set(key, src);
    return u.toString();
  };

  const waitlistHref = () => {
    const url = CONFIG.WAITLIST_URL.trim();
    if (!url) return "";
    const u = new URL(url);
    if (/(^|\.)wa\.me$|whatsapp\.com$/.test(u.hostname)) {
      if (src) u.searchParams.set("text", (u.searchParams.get("text") || "Add my business to the PaidUp waitlist") + " (ref: " + src + ")");
      return u.toString();
    }
    return withSrc(url, CONFIG.WAITLIST_SOURCE_FIELD);
  };

  // cal.com keeps metadata[...] values on the booking, so you can see the channel in each booking.
  const callHref = () => withSrc(CONFIG.CALL_URL, "metadata[src]");

  const track = (name) => {
    // Custom events show in Vercel Web Analytics on plans that include them; page views work on every plan.
    try { window.va && window.va("event", { name, data: { src: src || "direct" } }); } catch (e) {}
  };

  const openInNewTab = (a, href) => { a.href = href; a.target = "_blank"; a.rel = "noopener"; };

  const wait = waitlistHref();
  document.querySelectorAll(".js-wait").forEach(a => {
    if (wait) openInNewTab(a, wait);
    a.addEventListener("click", () => track("waitlist_click"));
  });

  document.querySelectorAll(".js-call").forEach(a => {
    openInNewTab(a, callHref());
    a.addEventListener("click", () => track("book_call_click"));
  });

  if (CONFIG.CONTACT_URL) {
    document.querySelectorAll(".js-contact").forEach(a => {
      a.href = CONFIG.CONTACT_URL;
      a.hidden = false;
      if (a.dataset.label !== undefined) a.textContent = CONFIG.CONTACT_LABEL || CONFIG.CONTACT_URL.replace(/^mailto:/, "");
    });
    document.querySelectorAll(".js-contact-missing").forEach(el => { el.hidden = true; });
  }
})();
