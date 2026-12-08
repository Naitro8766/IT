/**
 * محرك عرض محتوى أسبوع التقنية (IEEE Tech Week Engine) - نسخة محصّنة
 */
(() => {
  "use strict";

  try { if (window.top !== window.self) window.top.location = window.self.location; } catch (e) { document.documentElement.hidden = true; }

  const IS_ADMIN = new URLSearchParams(location.search).get("admin") === "true";
  const DRAFT_KEY = "IEEE_ADMIN_DRAFT_V1";

  if (IS_ADMIN && typeof SITE_CONTENT !== "undefined") {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) Object.assign(SITE_CONTENT, JSON.parse(raw));
    } catch (e) {
      console.warn("تعذر قراءة مسودة المشرف:", e);
    }
  }

  const DATA = typeof SITE_CONTENT !== "undefined" ? SITE_CONTENT : null;
  if (!DATA) {
    console.error("تعذر العثور على SITE_CONTENT.");
    return;
  }

  /* ---------- أدوات الأمان ---------- */
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"'`]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" }[c]));

  const safeUrl = (u, fallback = "#") => {
    const v = String(u ?? "").trim();
    if (!v) return fallback;
    if (v.startsWith("#")) return v;
    try {
      const x = new URL(v, location.href);
      return ["http:", "https:", "mailto:", "tel:"].includes(x.protocol) ? x.href : fallback;
    } catch {
      return fallback;
    }
  };

  const getByPath = (obj, path) =>
    path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);

  const $ = (id) => document.getElementById(id);

  /* ---------- فحص البيانات عند التحميل (للمشرفين) ---------- */
  function validateData() {
    const ids = new Set();
    (DATA.schedule?.days || []).forEach((d, i) => {
      if (!d.id) console.warn(`[بيانات] اليوم رقم ${i + 1} بلا id`);
      if (ids.has(d.id)) console.warn(`[بيانات] id مكرر: ${d.id}`);
      ids.add(d.id);
      (d.sessions || []).forEach((s) => {
        if (!s.id || ids.has(s.id)) console.warn(`[بيانات] id الجلسة مفقود أو مكرر: ${s.id}`);
        ids.add(s.id);
        if (!s.title) console.warn(`[بيانات] جلسة بلا عنوان في ${d.id}`);
        if (!s.calendarStartISO) console.warn(`[بيانات] الجلسة ${s.id} بلا calendarStartISO (لن يظهر زر التقويم)`);
      });
    });
    if (DATA.brand?.targetCountdownISO && Number.isNaN(new Date(DATA.brand.targetCountdownISO).getTime())) {
      console.warn("[بيانات] targetCountdownISO غير صالح");
    }
  }

  /* ---------- ربط المحتوى ---------- */
  function bindContent() {
    if (DATA.meta?.lang) document.documentElement.lang = DATA.meta.lang;
    if (DATA.meta?.dir) document.documentElement.dir = DATA.meta.dir;

    document.querySelectorAll("[data-bind]").forEach((el) => {
      const val = getByPath(DATA, el.dataset.bind);
      if (typeof val === "string" || typeof val === "number") el.textContent = val;
    });

    document.querySelectorAll("[data-bind-attr]").forEach((el) => {
      const [path, attr] = el.dataset.bindAttr.split(":");
      const val = getByPath(DATA, path);
      if (val !== undefined && attr) el.setAttribute(attr, val);
    });

    document.querySelectorAll("[data-visible]").forEach((el) => {
      el.hidden = !getByPath(DATA, el.dataset.visible);
    });

    if (!DATA.hero?.featuredSpeaker?.enabled) document.querySelector(".hero-grid")?.classList.add("hero-grid--single");
  }

  function bindButtons() {
    const primary = DATA.buttons?.primaryCta;
    document.querySelectorAll('[data-cta="primary"]').forEach((btn) => {
      if (!primary) return;
      if (!primary.enabled) {
        btn.textContent = primary.closedLabel || "التسجيل مغلق حالياً";
        btn.setAttribute("aria-disabled", "true");
        btn.classList.add("is-disabled");
        btn.removeAttribute("href");
        btn.removeAttribute("target");
        btn.removeAttribute("rel");
        btn.tabIndex = -1;
      } else {
        btn.textContent = primary.label || "سجل الآن";
        btn.href = safeUrl(primary.url, "#register");
        btn.removeAttribute("aria-disabled");
        btn.classList.remove("is-disabled");
        btn.removeAttribute("tabindex");
        if (primary.openInNewTab) {
          btn.target = "_blank";
          btn.rel = "noopener noreferrer";
        } else {
          btn.removeAttribute("target");
          btn.removeAttribute("rel");
        }
      }
    });

    const secondary = DATA.buttons?.secondaryCta;
    document.querySelectorAll('[data-cta="secondary"]').forEach((btn) => {
      if (!secondary) return;
      btn.hidden = !secondary.enabled;
      if (secondary.enabled) {
        btn.textContent = secondary.label || "استكشف الجدول";
        btn.href = safeUrl(secondary.url, "#schedule");
      }
    });

    const regEnabled = DATA.registration?.enabled !== false;
    document.querySelectorAll('[data-cta="primary"], .nav-links a[href="#register"]').forEach((el) => {
      if (!regEnabled && el.dataset.cta === "primary") el.hidden = true;
    });

    const footerLinksEl = $("footer-links");
    if (footerLinksEl && Array.isArray(DATA.footer?.links)) {
      footerLinksEl.innerHTML = "";
      DATA.footer.links
        .filter((l) => l.visible !== false)
        .forEach((l) => {
          const a = document.createElement("a");
          a.href = safeUrl(l.url);
          a.textContent = l.label;
          footerLinksEl.appendChild(a);
        });
    }
  }

  function bindFeaturedSpeaker() {
    const speaker = DATA.hero?.featuredSpeaker;
    const img = $("featured-speaker-img");
    if (!img || !speaker?.enabled) return;

    img.alt = speaker.name ? `صورة ${speaker.name}` : "المتحدث الرئيسي";
    let triedFallback = false;
    img.onerror = () => {
      if (!triedFallback && speaker.fallbackImage) {
        triedFallback = true;
        img.src = speaker.fallbackImage;
      } else {
        img.onerror = null;
        img.hidden = true;
      }
    };
    const first = speaker.image || speaker.fallbackImage;
    if (first) img.src = first;
    else img.hidden = true;
  }

  /* ---------- التقويم ---------- */
  function toGoogleCalDate(iso) {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "" : d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }

  function buildGoogleCalendarUrl(session) {
    const start = toGoogleCalDate(session.calendarStartISO);
    if (!start) return "";
    const end = toGoogleCalDate(session.calendarEndISO) || start;
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: session.title || "جلسة أسبوع التقنية",
      details: `${session.summary || ""}\nالمتحدث: ${session.speaker || ""}`.trim(),
      location: session.location || "",
      dates: `${start}/${end}`
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  /* ---------- الجدول ---------- */
  function renderSchedule() {
    const tabs = $("days-tabs");
    const grid = $("sessions-grid");
    const days = DATA.schedule?.days || [];
    if (!tabs || !grid) return;
    tabs.innerHTML = "";
    grid.innerHTML = "";

    if (!days.length) {
      grid.innerHTML = `<p class="empty-state">سيتم الإعلان عن جدول الجلسات قريباً.</p>`;
      return;
    }

    const tabEls = [];

    const renderDay = (day, idx) => {
      grid.innerHTML = "";
      grid.setAttribute("aria-labelledby", `tab-${idx}`);
      const sessions = day.sessions || [];
      if (!sessions.length) {
        grid.innerHTML = `<p class="empty-state">لا توجد جلسات مضافة لهذا اليوم بعد.</p>`;
        return;
      }
      sessions.forEach((s) => {
        const calUrl = buildGoogleCalendarUrl(s);
        const card = document.createElement("article");
        card.className = "session-card glass-card";
        card.innerHTML = `
          <div class="session-top">
            <span class="session-track">${esc(s.track || "Session")}</span>
            <span class="session-time">${esc(s.time)}</span>
          </div>
          <h3 class="session-title">${esc(s.title)}</h3>
          <p class="session-speaker"><strong>${esc(s.speaker)}</strong>${s.speakerRole ? ` <span>• ${esc(s.speakerRole)}</span>` : ""}</p>
          <p class="session-location">${esc(s.location)}</p>
          <div class="session-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-open>التفاصيل</button>
            ${calUrl ? `<a href="${esc(calUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">+ التقويم</a>` : ""}
          </div>`;
        card.querySelector("[data-open]").addEventListener("click", (e) => openSessionModal(s, e.currentTarget));
        grid.appendChild(card);
      });
    };

    const activate = (idx, focus) => {
      tabEls.forEach((t, i) => {
        const on = i === idx;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
      });
      if (focus) tabEls[idx].focus();
      renderDay(days[idx], idx);
    };

    days.forEach((day, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = `tab-${idx}`;
      btn.className = "day-tab";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-controls", "sessions-grid");
      btn.innerHTML = `<span class="day-label">${esc(day.tabLabel || `اليوم ${idx + 1}`)}</span>
        <small class="day-meta">${esc([day.dateLabel, day.theme].filter(Boolean).join(" • "))}</small>`;
      btn.addEventListener("click", () => activate(idx));
      btn.addEventListener("keydown", (e) => {
        const rtl = document.documentElement.dir === "rtl";
        const next = rtl ? "ArrowLeft" : "ArrowRight";
        const prev = rtl ? "ArrowRight" : "ArrowLeft";
        let to = null;
        if (e.key === next) to = (idx + 1) % days.length;
        else if (e.key === prev) to = (idx - 1 + days.length) % days.length;
        else if (e.key === "Home") to = 0;
        else if (e.key === "End") to = days.length - 1;
        if (to !== null) {
          e.preventDefault();
          activate(to, true);
        }
      });
      tabs.appendChild(btn);
      tabEls.push(btn);
    });

    activate(0);
  }

  /* ---------- النافذة المنبثقة ---------- */
  let lastTrigger = null;

  function setupSessionModal() {
    const modal = $("session-modal");
    if (!modal) return;
    $("close-modal")?.addEventListener("click", () => modal.close());
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.close();
    });
    modal.addEventListener("close", () => lastTrigger?.focus());
  }

  function openSessionModal(session, trigger) {
    const modal = $("session-modal");
    if (!modal) return;
    lastTrigger = trigger || null;

    $("modal-track").textContent = session.track || "Session";
    $("modal-title").textContent = session.title || "";
    $("modal-meta").textContent = [session.time, session.location, session.speaker].filter(Boolean).join(" | ");
    $("modal-summary").textContent = session.summary || "";

    const calLink = $("modal-calendar-link");
    const url = buildGoogleCalendarUrl(session);
    if (calLink) {
      calLink.hidden = !url;
      if (url) calLink.href = url;
    }

    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", "");
  }

  /* ---------- التسجيل ---------- */
  function setupRegistration() {
    const cfg = DATA.registration;
    const form = $("registration-form");
    const wrapper = document.querySelector(".register-wrapper");
    if (!form || !wrapper || !cfg?.enabled) return;

    const note = document.createElement("div");
    note.className = "reg-note";
    wrapper.appendChild(note);

    const showNote = (text, linkUrl, linkLabel) => {
      form.hidden = true;
      note.textContent = text;
      if (linkUrl) {
        const a = document.createElement("a");
        a.className = "btn btn-primary";
        a.href = safeUrl(linkUrl);
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = linkLabel || "التسجيل عبر النموذج";
        note.appendChild(document.createElement("br"));
        note.appendChild(a);
      }
    };

    if (DATA.buttons?.primaryCta?.enabled === false) {
      showNote(DATA.buttons.primaryCta.closedLabel || "التسجيل مغلق حالياً");
      return;
    }

    const endpoint = String(cfg.endpoint || "").trim();
    const external = String(cfg.externalFormUrl || "").trim();
    const endpointOk = /^https:\/\//i.test(endpoint);

    if (!endpointOk) {
      if (external) showNote("التسجيل متاح عبر النموذج الخارجي:", external, "افتح نموذج التسجيل");
      else showNote("سيتم فتح التسجيل قريباً. تابعنا للإعلان عن الموعد.");
      return;
    }

    const trackSelect = $("reg-track");
    if (trackSelect && Array.isArray(cfg.tracks)) {
      trackSelect.innerHTML = cfg.tracks.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join("");
    }

    const extLink = $("reg-external-link");
    if (extLink && external) {
      extLink.href = safeUrl(external);
      extLink.hidden = false;
    }

    const feedback = $("reg-feedback");
    const submitBtn = $("reg-submit-btn");
    const fields = ["fullName", "email", "phone"].map((n) => form.elements[n]);

    const setErr = (el, msg) => {
      fields.forEach((f) => f.removeAttribute("aria-invalid"));
      el.setAttribute("aria-invalid", "true");
      feedback.className = "form-feedback is-error";
      feedback.textContent = msg;
      el.focus();
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      feedback.className = "form-feedback";
      feedback.textContent = "";
      fields.forEach((f) => f.removeAttribute("aria-invalid"));

      const v = {
        fullName: form.fullName.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        track: form.track.value,
        notes: form.notes.value.trim()
      };

      if (!v.fullName) return setErr(form.fullName, "يرجى إدخال الاسم الكامل.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) return setErr(form.email, "يرجى إدخال بريد إلكتروني صحيح.");
      if (!/^\+?[0-9\s\-]{7,18}$/.test(v.phone)) return setErr(form.phone, "يرجى إدخال رقم هاتف صحيح (أرقام فقط، يمكن البدء بـ +).");

      if (form.website && form.website.value) {
        feedback.className = "form-feedback is-success";
        feedback.textContent = cfg.successMessage || "تم التسجيل بنجاح!";
        return;
      }

      submitBtn.disabled = true;
      const oldLabel = submitBtn.textContent;
      submitBtn.textContent = "جارٍ الإرسال...";
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ ...v, submittedAt: new Date().toISOString() })
        });
        if (!res.ok) throw new Error(res.status);
        feedback.className = "form-feedback is-success";
        feedback.textContent = cfg.successMessage || "تم التسجيل بنجاح!";
        form.reset();
      } catch {
        feedback.className = "form-feedback is-error";
        feedback.textContent = "تعذر إرسال الطلب. تحقق من اتصالك وحاول مرة أخرى.";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = oldLabel;
      }
    });
  }

  /* ---------- الأسئلة الشائعة ---------- */
  function renderFaq() {
    const listEl = $("faq-list");
    if (!listEl || !DATA.faq?.enabled) return;
    listEl.innerHTML = (DATA.faq.items || [])
      .map((i) => `<details class="faq-item glass-card"><summary class="faq-question">${esc(i.question)}</summary><p class="faq-answer">${esc(i.answer)}</p></details>`)
      .join("");
  }

  /* ---------- العد التنازلي ---------- */
  function startCountdown() {
    const t = DATA.brand?.targetCountdownISO ? new Date(DATA.brand.targetCountdownISO).getTime() : NaN;
    const els = ["cd-days", "cd-hours", "cd-mins", "cd-secs"].map($);
    const box = $("countdown");
    if (els.some((e) => !e)) return;
    if (Number.isNaN(t)) {
      if (box) box.hidden = true;
      return;
    }
    const pad = (n) => String(n).padStart(2, "0");
    let timer;
    const tick = () => {
      const diff = Math.max(0, t - Date.now());
      const vals = [Math.floor(diff / 864e5), Math.floor(diff / 36e5) % 24, Math.floor(diff / 6e4) % 60, Math.floor(diff / 1e3) % 60];
      els.forEach((el, i) => (el.textContent = pad(vals[i])));
      if (diff === 0) clearInterval(timer);
    };
    tick();
    timer = setInterval(tick, 1000);
  }

  /* ---------- قائمة الجوال ---------- */
  function setupMobileNav() {
    const btn = $("nav-toggle");
    const nav = $("main-nav");
    if (!btn || !nav) return;
    const set = (open) => {
      nav.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    };
    btn.addEventListener("click", () => set(!nav.classList.contains("is-open")));
    nav.addEventListener("click", (e) => e.target.closest("a") && set(false));
    document.addEventListener("keydown", (e) => e.key === "Escape" && set(false));
  }

  /* ---------- خلفية Canvas ---------- */
  function initCanvasFx() {
    const canvas = $("fx-canvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      canvas.hidden = true;
      return;
    }
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, nodes = [], raf = 0;
    const pointer = { x: 0, y: 0, active: false };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(55, Math.floor((width * height) / 28000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: 1.6 + Math.random() * 1.4
      }));
    };
    resize();

    let rt;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(resize, 150);
    });
    window.addEventListener("pointermove", (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(24,184,255,0.45)";
        ctx.fill();
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(24,184,255,${(1 - d / 130) * 0.14})`;
            ctx.stroke();
          }
        }
        if (pointer.active) {
          const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (pd < 160) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(24,184,255,${(1 - pd / 160) * 0.28})`;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    }

    document.addEventListener("visibilitychange", () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) draw();
    });
    draw();
  }

  document.addEventListener("DOMContentLoaded", () => {
    validateData();
    bindContent();
    bindButtons();
    bindFeaturedSpeaker();
    renderSchedule();
    setupSessionModal();
    setupRegistration();
    renderFaq();
    startCountdown();
    setupMobileNav();
    initCanvasFx();
  });
})();
