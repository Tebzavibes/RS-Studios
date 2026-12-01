(() => {
  const form = document.getElementById("booking-form");
  if (!form) return;
  const status = document.getElementById("form-status");
  const btn = form.querySelector("button[type=submit]");
  const label = btn.querySelector(".label");
  const WHATSAPP = "27763151712";

  const date = form.elements.date;
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  date.min = today.toISOString().slice(0, 10);

  const rules = {
    name: (v) => (v.trim() ? "" : "Enter your name."),
    contact: (v) => (v.trim().length >= 5 ? "" : "Enter a phone number or email address so we can reply."),
    service: (v) => (v ? "" : "Choose a session type."),
    date: (v) => {
      if (!v) return "";
      const day = new Date(v + "T12:00:00").getDay();
      return day === 0 || day === 6 ? "Sessions are booked Monday to Friday. Please select a weekday." : "";
    },
    consent: (_, el) => (el && el.checked ? "" : "Please confirm consent to process your enquiry under our Privacy Policy."),
  };

  const validate = (field) => {
    const msg = rules[field.name]?.(field.value, field) ?? "";
    const err = document.getElementById(field.name + "-error");
    if (err) err.textContent = msg;
    field.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) field.setAttribute("aria-describedby", field.name + "-error");
    else field.removeAttribute("aria-describedby");
    return !msg;
  };

  Object.keys(rules).forEach((n) => {
    const el = form.elements[n];
    if (!el) return;
    el.addEventListener("blur", (e) => validate(e.target));
    if (el.type === "checkbox") {
      el.addEventListener("change", (e) => validate(e.target));
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = Object.keys(rules).map((n) => form.elements[n]).filter(Boolean);
    const results = fields.map(validate);
    if (results.includes(false)) {
      fields[results.indexOf(false)].focus();
      return;
    }

    btn.disabled = true;
    btn.classList.add("is-loading");
    label.textContent = "Preparing WhatsApp message";
    status.hidden = true;

    const d = Object.fromEntries(new FormData(form));
    const text = [
      "Hi RS Studios, I would like to book a session.",
      `Name: ${d.name.trim()}`,
      `Contact: ${d.contact.trim()}`,
      `Session: ${d.service}`,
      d.date ? `Preferred date: ${d.date}` : "",
      d.message && d.message.trim() ? `Notes: ${d.message.trim()}` : "",
    ].filter(Boolean).join("\n");
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

    setTimeout(() => {
      btn.disabled = false;
      btn.classList.remove("is-loading");
      label.textContent = "Send Booking Enquiry via WhatsApp";
      status.hidden = false;
      status.innerHTML = `Your booking enquiry is ready. If WhatsApp did not open automatically, <a href="${url}" target="_blank" rel="noopener">open WhatsApp here</a>.`;
      window.open(url, "_blank", "noopener");
      form.reset();
    }, 600);
  });
})();
