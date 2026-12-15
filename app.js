(() => {
  "use strict";

  const CONFIG = window.MEMORIAL_CONFIG || {};
  const API_URL = (CONFIG.apiUrl || "").trim();
  const IS_PREVIEW = API_URL.length === 0;
  const PREVIEW_TRIBUTES_KEY = "memorial_preview_tributes_v1";
  const PREVIEW_RSVPS_KEY = "memorial_preview_rsvps_v1";

  const $ = (id) => document.getElementById(id);

  // =========================================================================
  // 1. Hydrate Page Content from config.js
  // =========================================================================
  function isSafeHttpUrl(url) {
    if (!url || typeof url !== "string") return false;
    try {
      const parsed = new URL(url, window.location.origin);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }

  function hydrateContent() {
    if (IS_PREVIEW) {
      const banner = $("preview-banner");
      if (banner) banner.hidden = false;
    }

    const person = CONFIG.person || {};
    if (person.fullName) {
      document.title = `In Loving Memory of ${person.fullName}`;
      $("person-name").textContent = person.fullName;
    }
    if (person.prefix) $("person-prefix").textContent = person.prefix;
    if (person.years) $("person-years").textContent = person.years;
    if (person.epitaph) $("person-epitaph").textContent = person.epitaph;

    const monogram = $("portrait-monogram");
    const portraitImg = $("portrait-img");
    if (person.initials) monogram.textContent = person.initials;

    if (person.portraitUrl) {
      portraitImg.src = person.portraitUrl;
      portraitImg.alt = person.portraitAlt || `Portrait of ${person.fullName || ""}`.trim();
      portraitImg.addEventListener("load", () => {
        portraitImg.hidden = false;
        monogram.hidden = true;
      });
      portraitImg.addEventListener("error", () => {
        portraitImg.hidden = true;
        monogram.hidden = false;
      });
    }

    // Biography
    const bio = CONFIG.biography || {};
    if (bio.heading) $("bio-heading").textContent = bio.heading;
    const bioContainer = $("bio-content");
    bioContainer.textContent = "";
    const paragraphs = Array.isArray(bio.paragraphs) ? bio.paragraphs : [];
    if (paragraphs.length === 0) {
      $("biography").hidden = true;
    } else {
      paragraphs.forEach((text) => {
        const p = document.createElement("p");
        p.textContent = text;
        bioContainer.append(p);
      });
    }

    // Services
    const services = CONFIG.services || {};
    if (services.heading) $("services-heading").textContent = services.heading;
    if (services.intro) $("services-intro").textContent = services.intro;
    renderServices(Array.isArray(services.items) ? services.items : []);

    // RSVP
    const rsvp = CONFIG.rsvp || {};
    if (rsvp.heading) $("rsvp-heading").textContent = rsvp.heading;
    if (rsvp.intro) $("rsvp-intro").textContent = rsvp.intro;

    const maxGuests = Number(rsvp.maxGuests) > 0 ? Number(rsvp.maxGuests) : 15;
    const guestsInput = $("rsvp-guests");
    guestsInput.max = String(maxGuests);
    $("max-guests-label").textContent = String(maxGuests);

    const receptionField = $("reception-field");
    if (rsvp.askAboutReception === false) {
      receptionField.hidden = true;
      $("rsvp-reception").disabled = true;
    } else if (rsvp.receptionLabel) {
      $("rsvp-reception-label").textContent = rsvp.receptionLabel;
    }

    // Tributes
    const tributes = CONFIG.tributes || {};
    if (tributes.heading) $("tributes-heading").textContent = tributes.heading;
    if (tributes.intro) $("tributes-intro").textContent = tributes.intro;

    // Footer
    if (CONFIG.footerNote) $("footer-note").textContent = CONFIG.footerNote;
  }

  function renderServices(items) {
    const grid = $("services-grid");
    grid.textContent = "";

    if (items.length === 0) {
      $("services").hidden = true;
      return;
    }

    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "service-card";

      const title = document.createElement("h3");
      title.textContent = item.title || "Service";
      card.append(title);

      const meta = document.createElement("div");
      meta.className = "service-meta";

      if (item.dateDisplay || item.timeDisplay) {
        const when = document.createElement("p");
        when.style.margin = "0";
        const strong = document.createElement("strong");
        strong.textContent = [item.dateDisplay, item.timeDisplay].filter(Boolean).join(" · ");
        when.append(strong);
        meta.append(when);
      }

      if (item.venue) {
        const venue = document.createElement("p");
        venue.style.margin = "0";
        venue.textContent = item.venue;
        meta.append(venue);
      }

      if (item.address) {
        const address = document.createElement("p");
        address.style.margin = "0";
        address.textContent = item.address;
        meta.append(address);
      }

      card.append(meta);

      if (item.notes) {
        const notes = document.createElement("p");
        notes.className = "service-notes";
        notes.textContent = item.notes;
        card.append(notes);
      }

      const actions = document.createElement("div");
      actions.className = "service-actions";

      if (isSafeHttpUrl(item.mapUrl)) {
        const mapLink = document.createElement("a");
        mapLink.className = "btn btn-secondary btn-compact";
        mapLink.href = item.mapUrl;
        mapLink.target = "_blank";
        mapLink.rel = "noopener noreferrer";
        mapLink.textContent = "Open Directions";
        actions.append(mapLink);
      }

      if (item.startLocal) {
        const calBtn = document.createElement("button");
        calBtn.type = "button";
        calBtn.className = "btn btn-secondary btn-compact";
        calBtn.textContent = "Add to Calendar";
        calBtn.addEventListener("click", () => downloadIcs(item));
        actions.append(calBtn);
      }

      if (actions.children.length > 0) {
        card.append(actions);
      }

      grid.append(card);
    });
  }

  function escapeIcsText(value) {
    return String(value || "")
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\r?\n/g, "\\n");
  }

  function downloadIcs(item) {
    const personName = (CONFIG.person && CONFIG.person.fullName) || "Memorial";
    const summary = `${item.title || "Service"} — ${personName}`;
    const location = [item.venue, item.address].filter(Boolean).join(", ");
    const description = item.notes || `In loving memory of ${personName}.`;
    const dtStart = String(item.startLocal).replace(/[-:]/g, "");
    const dtEnd = item.endLocal ? String(item.endLocal).replace(/[-:]/g, "") : dtStart;
    const nowUtc = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Memorial Page//EN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@memorial`,
      `DTSTAMP:${nowUtc}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `LOCATION:${escapeIcsText(location)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ];

    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(item.title || "service").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // =========================================================================
  // 2. Accessible Post-Interaction Form Validation (:user-invalid + ARIA sync)
  // =========================================================================
  function initAccessibleValidation() {
    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };

    const announcer = document.createElement("div");
    announcer.setAttribute("aria-live", "polite");
    announcer.classList.add("visually-hidden");
    document.body.append(announcer);

    let announceTimer;
    let announcedField;

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
        n.replaceWith(`${n.getAttribute("aria-label")}: `);
      });
      return copy.textContent.replace(/\s+/g, " ").trim();
    };

    const announceError = (el) => {
      const error = document.getElementById(el.dataset.error);
      if (!error) return;
      const label = el.labels && el.labels[0] ? `${spokenText(el.labels[0])}: ` : "";
      clearTimeout(announceTimer);
      announcer.textContent = "";
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(error);
      }, 500);
    };

    const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();

    const isFieldVisuallyInvalid = (el) => {
      if (supportsUserInvalid) return el.matches(":user-invalid");
      return el.classList.contains("user-invalid-fallback");
    };

    const syncAria = (el, announce = false) => {
      if (!el || !el.matches || !el.matches("input, select, textarea")) return;
      if (el.disabled) return;
      const invalid = isFieldVisuallyInvalid(el);
      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute("aria-invalid", "true");
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
        el.setAttribute("aria-invalid", "false");
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = "";
        }
      }
    };

    const updateFallback = (el) => {
      if (supportsUserInvalid || !el.validity) return;
      const valid = el.validity.valid;
      el.classList.toggle("user-invalid-fallback", !valid);
    };

    document.querySelectorAll("input, select, textarea").forEach((el) => {
      if (!el.hasAttribute("aria-invalid")) el.setAttribute("aria-invalid", "false");
    });

    document.addEventListener(
      "blur",
      (e) => {
        const el = e.target;
        if (!el || !el.matches || !el.matches("input, select, textarea")) return;
        if (!supportsUserInvalid) {
          const state = dirtyState.get(el) || { interacted: false, blurred: false };
          state.blurred = true;
          dirtyState.set(el, state);
          if (state.interacted) updateFallback(el);
        }
        syncAria(el, true);
      },
      true
    );

    document.addEventListener("input", (e) => {
      const el = e.target;
      if (!el || !el.matches || !el.matches("input, select, textarea")) return;
      if (!supportsUserInvalid) {
        const state = dirtyState.get(el) || { interacted: false, blurred: false };
        state.interacted = true;
        dirtyState.set(el, state);
        if (state.blurred) updateFallback(el);
      }
      if (el.hasAttribute("aria-invalid")) syncAria(el, false);
    });

    document.addEventListener(
      "change",
      (e) => {
        const el = e.target;
        if (!el || !el.matches || !el.matches("input, select, textarea")) return;
        if (!supportsUserInvalid) {
          const state = dirtyState.get(el) || { interacted: false, blurred: false };
          state.interacted = true;
          dirtyState.set(el, state);
          if (state.blurred) updateFallback(el);
        }
        syncAria(el, true);
      },
      true
    );

    document.addEventListener(
      "invalid",
      (e) => {
        const el = e.target;
        if (!supportsUserInvalid) {
          dirtyState.set(el, { interacted: true, blurred: true });
          updateFallback(el);
        }
        announced.add(el);
        syncAria(el, false);
      },
      true
    );

    document.addEventListener(
      "reset",
      (e) => {
        const form = e.target;
        setTimeout(() => {
          [...(form.elements || [])].forEach((el) => {
            dirtyState.delete(el);
            el.classList.remove("user-invalid-fallback");
            syncAria(el, false);
          });
        });
      },
      true
    );
  }

  function validateAndFocusFirstInvalid(form) {
    const controls = [...form.elements].filter(
      (el) => el.matches && el.matches("input, select, textarea") && !el.disabled
    );
    let firstInvalid = null;

    controls.forEach((el) => {
      if (typeof el.value === "string" && el.required && el.type !== "radio" && el.type !== "checkbox") {
        // Prevent whitespace-only entries on required text fields
        if (el.value.trim().length === 0) {
          el.value = "";
        }
      }
      if (!el.checkValidity()) {
        if (!firstInvalid) firstInvalid = el;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  // =========================================================================
  // 3. Backend Transport (Google Apps Script or Local Preview Mode)
  // =========================================================================
  function loadPreviewTributes() {
    try {
      const raw = localStorage.getItem(PREVIEW_TRIBUTES_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore storage errors
    }
    return [
      {
        id: "sample-1",
        timestamp: new Date().toISOString(),
        name: "Example Message (Preview Mode)",
        relationship: "Family Friend",
        message:
          "Thinking of your whole family and holding you in our prayers. Mircea's kindness and generosity touched so many lives."
      }
    ];
  }

  function savePreviewTribute(entry) {
    const list = loadPreviewTributes().filter((item) => item.id !== "sample-1");
    list.unshift(entry);
    try {
      localStorage.setItem(PREVIEW_TRIBUTES_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota errors
    }
    return list;
  }

  function savePreviewRsvp(entry) {
    let list = [];
    try {
      list = JSON.parse(localStorage.getItem(PREVIEW_RSVPS_KEY) || "[]");
    } catch {
      list = [];
    }
    list.unshift(entry);
    try {
      localStorage.setItem(PREVIEW_RSVPS_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage errors
    }
  }

  async function apiGetTributes() {
    if (IS_PREVIEW) {
      return loadPreviewTributes();
    }
    const url = `${API_URL}${API_URL.includes("?") ? "&" : "?"}t=${Date.now()}`;
    const response = await fetch(url, { method: "GET", redirect: "follow" });
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    const data = await response.json();
    if (!data || data.ok !== true || !Array.isArray(data.messages)) {
      throw new Error((data && data.error) || "Could not load messages");
    }
    return data.messages;
  }

  async function apiPost(payload) {
    if (IS_PREVIEW) {
      await new Promise((r) => setTimeout(r, 250));
      const now = new Date().toISOString();
      if (payload.type === "rsvp") {
        savePreviewRsvp({ ...payload, timestamp: now });
        return { ok: true };
      }
      const entry = {
        id: `preview-${Date.now()}`,
        timestamp: now,
        name: payload.name,
        relationship: payload.relationship,
        message: payload.message
      };
      savePreviewTribute(entry);
      return { ok: true, entry };
    }

    // Use text/plain to avoid CORS preflight (Google Apps Script does not answer OPTIONS)
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow"
    });
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    const data = await response.json();
    if (!data || data.ok !== true) {
      throw new Error((data && data.error) || "Submission could not be saved");
    }
    return data;
  }

  // =========================================================================
  // 4. RSVP Form Logic
  // =========================================================================
  function initRsvpForm() {
    const form = $("rsvp-form");
    const statusInputs = form.querySelectorAll('input[name="status"]');
    const detailsBox = $("rsvp-attending-details");
    const guestsInput = $("rsvp-guests");
    const receptionInput = $("rsvp-reception");
    const feedback = $("rsvp-feedback");
    const submitBtn = $("rsvp-submit");

    const syncAttendingDetails = () => {
      const selected = form.querySelector('input[name="status"]:checked');
      const isUnable = selected && selected.value === "Unable to attend";
      detailsBox.hidden = Boolean(isUnable);
      guestsInput.disabled = Boolean(isUnable);
      guestsInput.required = !isUnable;
      if (CONFIG.rsvp && CONFIG.rsvp.askAboutReception !== false) {
        receptionInput.disabled = Boolean(isUnable);
      }
    };

    statusInputs.forEach((radio) => radio.addEventListener("change", syncAttendingDetails));
    syncAttendingDetails();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      feedback.hidden = true;

      if (!validateAndFocusFirstInvalid(form)) {
        return;
      }

      const formData = new FormData(form);
      const status = String(formData.get("status") || "Attending");
      const isUnable = status === "Unable to attend";
      const guests = isUnable ? 0 : Math.max(1, parseInt(String(formData.get("guests") || "1"), 10) || 1);
      const askReception = !CONFIG.rsvp || CONFIG.rsvp.askAboutReception !== false;
      const reception = isUnable ? "No" : askReception ? (formData.get("reception") ? "Yes" : "No") : "N/A";

      const payload = {
        type: "rsvp",
        website: String(formData.get("website") || ""),
        name: String(formData.get("name") || "").trim(),
        status,
        guests,
        reception,
        contact: String(formData.get("contact") || "").trim(),
        note: String(formData.get("note") || "").trim()
      };

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending RSVP…";

      try {
        await apiPost(payload);
        feedback.className = "form-feedback is-success";
        feedback.textContent = isUnable
          ? "Thank you for letting our family know and for keeping Mircea in your thoughts."
          : `Thank you, ${payload.name}. Your RSVP (${guests} ${guests === 1 ? "guest" : "guests"}) has been recorded.`;
        feedback.hidden = false;
        form.reset();
        syncAttendingDetails();
      } catch (err) {
        feedback.className = "form-feedback is-error";
        feedback.textContent =
          "We could not save your RSVP right now. Please try again in a moment, or reach out to the family directly.";
        feedback.hidden = false;
        console.error("RSVP error:", err);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send RSVP";
      }
    });
  }

  // =========================================================================
  // 5. Thoughts & Prayers Wall + Form
  // =========================================================================
  let currentTributes = [];

  function formatDate(isoString) {
    if (!isoString) return "";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(date);
  }

  function renderTributeWall(messages) {
    currentTributes = Array.isArray(messages) ? messages : [];
    const loading = $("tribute-loading");
    const listEl = $("tribute-list");
    const headingEl = $("wall-count-heading");

    loading.hidden = true;
    listEl.textContent = "";

    const count = currentTributes.length;
    headingEl.textContent =
      count === 0
        ? "Shared Messages"
        : `Shared Messages (${count})`;

    if (count === 0) {
      const empty = document.createElement("div");
      empty.className = "wall-state";
      empty.textContent =
        (CONFIG.tributes && CONFIG.tributes.emptyState) ||
        "No messages have been shared yet.";
      listEl.append(empty);
      return;
    }

    currentTributes.forEach((entry) => {
      const card = document.createElement("article");
      card.className = "tribute-card";

      const msg = document.createElement("p");
      msg.className = "tribute-message";
      msg.textContent = entry.message || "";
      card.append(msg);

      const meta = document.createElement("div");
      meta.className = "tribute-meta";

      const authorWrap = document.createElement("div");
      const author = document.createElement("span");
      author.className = "tribute-author";
      author.textContent = entry.name || "Anonymous";
      authorWrap.append(author);

      if (entry.relationship) {
        const sep = document.createTextNode(" · ");
        const rel = document.createElement("span");
        rel.className = "tribute-relationship";
        rel.textContent = entry.relationship;
        authorWrap.append(sep, rel);
      }

      const dateEl = document.createElement("time");
      dateEl.className = "tribute-date";
      if (entry.timestamp) {
        dateEl.dateTime = entry.timestamp;
        dateEl.textContent = formatDate(entry.timestamp);
      }

      meta.append(authorWrap, dateEl);
      card.append(meta);
      listEl.append(card);
    });
  }

  async function refreshTributes() {
    const loading = $("tribute-loading");
    loading.hidden = false;
    loading.textContent = "Loading shared messages…";

    try {
      const messages = await apiGetTributes();
      renderTributeWall(messages);
    } catch (err) {
      loading.hidden = false;
      loading.textContent =
        "Unable to load shared messages right now. Please refresh the page in a moment.";
      console.error("Load tributes error:", err);
    }
  }

  function initTributeForm() {
    const form = $("tribute-form");
    const feedback = $("tribute-feedback");
    const submitBtn = $("tribute-submit");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      feedback.hidden = true;

      if (!validateAndFocusFirstInvalid(form)) {
        return;
      }

      const formData = new FormData(form);
      const payload = {
        type: "tribute",
        website: String(formData.get("website") || ""),
        name: String(formData.get("name") || "").trim(),
        relationship: String(formData.get("relationship") || "").trim(),
        message: String(formData.get("message") || "").trim()
      };

      submitBtn.disabled = true;
      submitBtn.textContent = "Sharing Message…";

      try {
        const result = await apiPost(payload);
        feedback.className = "form-feedback is-success";
        feedback.textContent = "Thank you for sharing your thoughts and prayers with our family.";
        feedback.hidden = false;
        form.reset();

        const newEntry = (result && result.entry) || {
          id: `local-${Date.now()}`,
          timestamp: new Date().toISOString(),
          name: payload.name,
          relationship: payload.relationship,
          message: payload.message
        };

        const cleaned = currentTributes.filter((item) => item.id !== "sample-1");
        renderTributeWall([newEntry, ...cleaned]);
      } catch (err) {
        feedback.className = "form-feedback is-error";
        feedback.textContent =
          "We could not post your message right now. Please try again in a moment.";
        feedback.hidden = false;
        console.error("Tribute error:", err);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Share Message";
      }
    });

    const printBtn = $("print-keepsake-btn");
    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }
  }

  // =========================================================================
  // Bootstrap
  // =========================================================================
  document.addEventListener("DOMContentLoaded", () => {
    hydrateContent();
    initAccessibleValidation();
    initRsvpForm();
    initTributeForm();
    refreshTributes();
  });
})();
