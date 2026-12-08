/**
 * وضع التعديل المباشر للمشرفين (Live Admin Mode)
 * يُفعّل عند إضافة ?admin=true إلى رابط الصفحة.
 * ملاحظة: ليس نظام حماية؛ التعديلات مسودة في المتصفح فقط حتى تُنسخ إلى site-content.js.
 */
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  if (params.get("admin") !== "true" || typeof SITE_CONTENT === "undefined") return;

  const KEY = "IEEE_ADMIN_DRAFT_V1";
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"'`]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" }[c]));

  SITE_CONTENT.buttons = SITE_CONTENT.buttons || {};
  SITE_CONTENT.buttons.primaryCta = SITE_CONTENT.buttons.primaryCta || {};
  SITE_CONTENT.schedule = SITE_CONTENT.schedule || { days: [] };
  SITE_CONTENT.schedule.days = SITE_CONTENT.schedule.days || [];
  const cta = SITE_CONTENT.buttons.primaryCta;

  const panel = document.createElement("aside");
  panel.id = "admin-panel";
  panel.setAttribute("aria-label", "لوحة المشرف");
  panel.className = "admin-panel";

  const dayOptions = SITE_CONTENT.schedule.days
    .map((d, i) => `<option value="${i}">${esc(d.tabLabel)} (${esc(d.dateLabel || "")})</option>`)
    .join("");

  panel.innerHTML = `
    <div class="adm-head">
      <strong>🛠️ وضع المشرف</strong>
      <button type="button" id="adm-toggle" class="adm-btn adm-gray" aria-expanded="true" aria-controls="adm-body">تصغير</button>
    </div>
    <div id="adm-body">
      <label class="adm-check"><input type="checkbox" id="adm-cta-enabled" ${cta.enabled ? "checked" : ""} /> <span>تفعيل زر التسجيل الرئيسي</span></label>
      <label>نص زر التسجيل:<input id="adm-cta-label" value="${esc(cta.label)}" /></label>
      <label>رابط التسجيل:<input id="adm-cta-url" value="${esc(cta.url)}" /></label>
      <hr />
      <strong class="adm-title">إضافة يوم جديد</strong>
      <input id="adm-new-day-label" placeholder="مثال: اليوم الثالث" aria-label="اسم اليوم" />
      <input id="adm-new-day-date" placeholder="مثال: الثلاثاء" aria-label="تاريخ اليوم" />
      <button type="button" id="adm-add-day" class="adm-btn adm-blue adm-full">+ إضافة اليوم</button>
      <hr />
      <strong class="adm-title">إضافة جلسة ليوم محدد</strong>
      <select id="adm-session-day" aria-label="اليوم">${dayOptions}</select>
      <input id="adm-session-title" placeholder="عنوان الجلسة أو الورشة" aria-label="عنوان الجلسة" />
      <input id="adm-session-time" placeholder="الوقت (مثال: 02:00 م - 03:30 م)" aria-label="الوقت" />
      <input id="adm-session-speaker" placeholder="اسم المتحدث" aria-label="المتحدث" />
      <label>بداية الجلسة (للتقويم):<input type="datetime-local" id="adm-session-start" /></label>
      <label>نهاية الجلسة (للتقويم):<input type="datetime-local" id="adm-session-end" /></label>
      <button type="button" id="adm-add-session" class="adm-btn adm-blue adm-full">+ إضافة الجلسة</button>
      <div class="adm-grid">
        <button type="button" id="adm-export" class="adm-btn adm-green">📋 نسخ site-content.js</button>
        <button type="button" id="adm-reset" class="adm-btn adm-red">↺ تصفير المسودة</button>
      </div>
      <p id="adm-status" role="status" aria-live="polite"></p>
    </div>`;

  const style = document.createElement("style");
  style.textContent = `
    .admin-panel{position:fixed;bottom:12px;left:12px;z-index:9999;width:min(380px,calc(100vw - 24px));max-height:80vh;overflow-y:auto;background:#091324;color:#f1f6fc;border:1px solid #18b8ff;border-radius:14px;padding:14px;box-shadow:0 18px 45px rgba(0,0,0,.65);font-size:13px}
    .admin-panel input:not([type=checkbox]),.admin-panel select{width:100%;padding:8px 10px;margin:4px 0 10px;border-radius:8px;border:1px solid rgba(24,184,255,.3);background:#0d1c34;color:#fff;font:inherit;font-size:16px}
    .admin-panel label{display:block}
    .admin-panel hr{border:none;border-top:1px solid rgba(255,255,255,.1);margin:12px 0}
    .adm-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid rgba(255,255,255,.1);padding-bottom:8px;color:#18b8ff}
    .adm-check{display:flex!important;align-items:center;gap:8px;margin-bottom:10px;cursor:pointer}
    .adm-title{display:block;margin-bottom:6px;color:#18b8ff}
    .adm-btn{padding:9px 12px;border-radius:8px;border:none;cursor:pointer;font:inherit;font-weight:600;font-size:12px}
    .adm-gray{background:rgba(255,255,255,.12);color:#fff}.adm-blue{background:#18b8ff;color:#041222}
    .adm-green{background:#10b981;color:#042217}.adm-red{background:#ef4444;color:#fff}
    .adm-full{width:100%;margin-bottom:12px}.adm-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    #adm-status{margin-top:8px;color:#6ee7b7;min-height:18px}`;
  document.head.appendChild(style);
  document.body.appendChild(panel);

  const $ = (id) => panel.querySelector(id);
  const status = $("#adm-status");
  const say = (m) => {
    status.textContent = m;
    setTimeout(() => (status.textContent = ""), 3500);
  };
  const saveAndReload = () => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(SITE_CONTENT));
    } catch {
      return say("تعذر حفظ المسودة في المتصفح.");
    }
    location.reload();
  };

  $("#adm-toggle").addEventListener("click", (e) => {
    const body = $("#adm-body");
    const hide = body.style.display !== "none";
    body.style.display = hide ? "none" : "block";
    e.currentTarget.textContent = hide ? "توسيع" : "تصغير";
    e.currentTarget.setAttribute("aria-expanded", hide ? "false" : "true");
  });

  $("#adm-cta-enabled").addEventListener("change", (e) => { cta.enabled = e.target.checked; saveAndReload(); });
  $("#adm-cta-label").addEventListener("change", (e) => { cta.label = e.target.value; saveAndReload(); });
  $("#adm-cta-url").addEventListener("change", (e) => { cta.url = e.target.value; saveAndReload(); });

  $("#adm-add-day").addEventListener("click", () => {
    const label = $("#adm-new-day-label").value.trim();
    if (!label) return say("يرجى إدخال اسم اليوم أولاً.");
    SITE_CONTENT.schedule.days.push({
      id: `day-${Date.now()}`,
      tabLabel: label,
      dateLabel: $("#adm-new-day-date").value.trim(),
      theme: "",
      sessions: []
    });
    saveAndReload();
  });

  const toISO = (v) => (v ? new Date(v).toISOString() : "");

  $("#adm-add-session").addEventListener("click", () => {
    const day = SITE_CONTENT.schedule.days[Number($("#adm-session-day").value)];
    const title = $("#adm-session-title").value.trim();
    if (!title) return say("يرجى إدخال عنوان الجلسة.");
    if (!day) return say("أضف يوماً أولاً ثم اختره.");
    const start = toISO($("#adm-session-start").value);
    const end = toISO($("#adm-session-end").value);
    if (start && end && end < start) return say("وقت النهاية يجب أن يكون بعد البداية.");
    day.sessions = day.sessions || [];
    const s = {
      id: `s-${Date.now()}`,
      time: $("#adm-session-time").value.trim() || "سيُحدد لاحقاً",
      track: "Session",
      title,
      speaker: $("#adm-session-speaker").value.trim() || "متحدث الفعالية",
      speakerRole: "",
      location: "القاعة الرئيسية",
      summary: ""
    };
    if (start) {
      s.calendarStartISO = start;
      s.calendarEndISO = end || start;
    }
    day.sessions.push(s);
    saveAndReload();
  });

  $("#adm-export").addEventListener("click", async () => {
    const out = `const SITE_CONTENT = ${JSON.stringify(SITE_CONTENT, null, 2)};\n`;
    try {
      await navigator.clipboard.writeText(out);
      say("تم النسخ! الصقه في data/site-content.js");
    } catch {
      say("تعذر النسخ التلقائي؛ افتح Console لنسخ الكود.");
      console.log(out);
    }
  });

  $("#adm-reset").addEventListener("click", () => {
    sessionStorage.removeItem(KEY);
    location.reload();
  });
})();
