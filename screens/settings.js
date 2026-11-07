// Patient Comms Prototype — Settings Screen

// ─── Event metadata ─────────────────────────────────────────────────────────────

const EVENT_META = {
  APPOINTMENT_CREATED: { name: "Appointment Created", category: "Appointment" },
  APPOINTMENT_CONFIRMATION: { name: "Appointment Confirmation", category: "Appointment" },
  APPOINTMENT_REMINDER: { name: "Appointment Reminder", category: "Appointment" },
  APPOINTMENT_CANCELLED: { name: "Appointment Cancelled", category: "Appointment" },
  APPOINTMENT_RESCHEDULED: { name: "Appointment Rescheduled", category: "Appointment" },
  APPOINTMENT_NO_SHOW: { name: "Appointment No-Show", category: "Appointment" },
  APPOINTMENT_COMPLETED: { name: "Appointment Completed", category: "Appointment" },
  INDIVIDUAL_MESSAGE: { name: "Individual Message", category: "Staff" },
  CLINIC_BLAST: { name: "Clinic Blast", category: "Marketing" },
  OPERATIONAL_DISRUPTION: { name: "Operational Disruption", category: "Operational" }
};

let settingsEventSearch = "";

// ─── Settings router ────────────────────────────────────────────────────────────

router.registerScreen("clinic-settings", function (container, params) {
  const subpage = params.subpage || "contact-info";
  let content = "";

  switch (subpage) {
    case "contact-info": content = renderContactInfo(); break;
    default: content = renderContactInfo();
  }

  container.innerHTML = `<div class="max-w-4xl mx-auto">${content}</div>`;
  if (typeof lucide !== "undefined") lucide.createIcons();
});

router.registerScreen("settings", function (container, params) {
  const subpage = params.subpage || "message-events";
  let content = "";

  switch (subpage) {
    case "message-events": content = renderMessageEvents(); break;
    case "quiet-hours": content = renderQuietHours(); break;
    case "templated-responses": content = renderTemplatedResponses(); break;
    default: content = renderMessageEvents();
  }

  container.innerHTML = `<div class="max-w-4xl mx-auto">${content}</div>`;
  if (typeof lucide !== "undefined") lucide.createIcons();
});

// ─── 6.2 Message Events (unified) ───────────────────────────────────────────────

const CADENCE_EVENTS = new Set(["APPOINTMENT_CONFIRMATION", "APPOINTMENT_REMINDER"]);

function renderMessageEvents() {
  const toggles = AppState.clinicSettings.eventToggles;
  const events = Object.entries(EVENT_META);

  const filtered = events.filter(([key, meta]) => {
    if (!settingsEventSearch) return true;
    return meta.name.toLowerCase().includes(settingsEventSearch.toLowerCase());
  });

  return `
    <h1 class="text-2xl font-bold text-neutral-900">Message Events</h1>
    <p class="text-sm text-neutral-500 mt-1">Configure which automated messages are sent to patients, edit their content, and set delivery timing for each event type.</p>

    <div class="mt-6 bg-white border border-neutral-200 rounded-lg overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="bg-neutral-50 text-left text-xs font-medium uppercase tracking-wider text-neutral-500">
            <th class="px-4 py-3">Event Name</th>
            <th class="px-4 py-3">Category</th>
            <th class="px-4 py-3">Channels</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-100">
          ${filtered.map(([key, meta]) => {
            const evt = toggles[key] || { enabled: false, channels: [] };
            const enabled = evt.enabled;
            const channels = evt.channels || [];
            return `
              <tr class="hover:bg-neutral-50">
                <td class="px-4 py-3 text-sm font-medium text-neutral-900">${meta.name}</td>
                <td class="px-4 py-3"><span class="text-xs px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600">${meta.category}</span></td>
                <td class="px-4 py-3">
                  <div class="flex gap-1">
                    ${channels.includes('sms') ? '<span class="text-xs px-1.5 py-0.5 rounded bg-primary-100 text-primary-700 font-medium">SMS</span>' : ''}
                    ${channels.includes('email') ? '<span class="text-xs px-1.5 py-0.5 rounded bg-violet-100 text-violet-700 font-medium">Email</span>' : ''}
                  </div>
                </td>
                <td class="px-4 py-3">
                  <span class="text-xs px-2 py-0.5 rounded-full ${enabled ? 'bg-green-100 text-green-700' : 'bg-neutral-100 text-neutral-500'}">${enabled ? 'Enabled' : 'Disabled'}</span>
                </td>
                <td class="px-4 py-3 text-right">
                  <button onclick="openEventDrawer('${key}')" class="text-xs text-primary-700 hover:underline font-medium">Edit</button>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function toggleEventSetting(eventKey) {
  const evt = AppState.clinicSettings.eventToggles[eventKey];
  if (evt) evt.enabled = !evt.enabled;
  commitChange();
}

// ─── Merge Fields ────────────────────────────────────────────────────────────────

const EMAIL_ACTIONS = {
  confirm:    { label: "Confirm Appointment", color: "bg-green-600 hover:bg-green-700 text-white" },
  cancel:     { label: "Cancel",              color: "bg-red-500 hover:bg-red-600 text-white" },
  reschedule: { label: "Reschedule",          color: "bg-primary-600 hover:bg-primary-700 text-white" }
};

const MERGE_FIELDS = [
  { token: "PATIENT_FIRST_NAME",  label: "Patient First Name" },
  { token: "PATIENT_LAST_NAME",   label: "Patient Last Name" },
  { token: "APPOINTMENT_TYPE",    label: "Appointment Type" },
  { token: "APPOINTMENT_DATE",    label: "Appointment Date" },
  { token: "APPOINTMENT_TIME",    label: "Appointment Time" },
  { token: "CLINIC_NAME",         label: "Clinic Name" },
  { token: "CLINIC_PHONE",        label: "Clinic Phone" },
  { token: "PROVIDER_NAME",       label: "Provider Name" },
  { token: "MESSAGE_BODY",        label: "Message Body" },
  { token: "CHANNEL",             label: "Channel" }
];

// ─── Event Drawer ────────────────────────────────────────────────────────────────

let drawerActiveChannel = "sms";
let drawerReminders = [];

function openEventDrawer(eventKey) {
  closeEventDrawer();
  const meta = EVENT_META[eventKey];
  const evt = AppState.clinicSettings.eventToggles[eventKey] || { enabled: false, channels: ["sms", "email"] };
  const cadence = AppState.clinicSettings.cadence;
  const hasCadence = CADENCE_EVENTS.has(eventKey);
  drawerActiveChannel = "sms";
  drawerReminders = deepCopy(AppState.clinicSettings.cadence.reminders || []);

  const backdrop = document.createElement("div");
  backdrop.id = "event-drawer-backdrop";
  backdrop.className = "fixed inset-0 bg-black/30 z-[150]";
  backdrop.onclick = closeEventDrawer;

  const drawer = document.createElement("div");
  drawer.id = "event-drawer";
  drawer.className = "fixed top-12 right-0 bottom-0 w-[786px] bg-white border-l border-neutral-200 z-[160] flex flex-col shadow-xl";
  drawer.innerHTML = buildDrawerHTML(eventKey, meta, evt, cadence, hasCadence);

  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);
  if (typeof lucide !== "undefined") lucide.createIcons();
  initEditorListeners();
}

function buildDrawerHTML(eventKey, meta, evt, cadence, hasCadence) {
  const smsTemplate = AppState.templates.find(t => t.messageEvent === eventKey && t.channel === "sms");
  const emailTemplate = AppState.templates.find(t => t.messageEvent === eventKey && t.channel === "email");
  const activeTemplate = drawerActiveChannel === "sms" ? smsTemplate : emailTemplate;
  const enabled = evt.enabled;
  const channels = evt.channels || [];

  return `
    <div class="flex items-center justify-between px-6 py-4 border-b border-neutral-200 shrink-0">
      <div>
        <p class="text-xs text-neutral-400 uppercase tracking-wider font-medium">Message Event</p>
        <h2 class="text-lg font-semibold text-neutral-900 mt-0.5">${meta.name}</h2>
      </div>
      <button onclick="closeEventDrawer()" class="text-neutral-400 hover:text-neutral-600 p-1 rounded hover:bg-neutral-100">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <div class="flex-1 overflow-y-auto px-6 py-5 space-y-6">

      <!-- Enable / Disable -->
      <div class="flex items-center justify-between py-3 border-b border-neutral-100">
        <div>
          <p class="text-sm font-medium text-neutral-800">Event Enabled</p>
          <p class="text-xs text-neutral-400 mt-0.5">Allow this event type to send automated messages</p>
        </div>
        <button onclick="drawerToggleEnabled('${eventKey}')"
          id="drawer-toggle-btn"
          class="relative w-11 h-6 rounded-full transition-colors ${enabled ? 'bg-primary-600' : 'bg-neutral-300'}">
          <span class="absolute top-1 ${enabled ? 'right-1' : 'left-1'} w-4 h-4 bg-white rounded-full shadow transition-all"></span>
        </button>
      </div>

      <!-- Active Channels -->
      <div>
        <p class="text-sm font-medium text-neutral-800 mb-2">Active Channels</p>
        <div class="flex gap-4">
          <label class="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" id="ch-sms" ${channels.includes('sms') ? 'checked' : ''}
              oninput="onChannelChange('${eventKey}')"
              class="w-4 h-4 rounded border-neutral-300 text-primary-600 cursor-pointer">
            <span class="text-sm text-neutral-700">SMS</span>
          </label>
          <label class="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" id="ch-email" ${channels.includes('email') ? 'checked' : ''}
              oninput="onChannelChange('${eventKey}')"
              class="w-4 h-4 rounded border-neutral-300 text-primary-600 cursor-pointer">
            <span class="text-sm text-neutral-700">Email</span>
          </label>
        </div>
      </div>

      <!-- Template Editor -->
      <div id="drawer-template-section">
        <p class="text-sm font-medium text-neutral-800 mb-2">Message Template</p>
        ${buildTemplateSectionHTML(eventKey, channels)}
      </div>

      ${hasCadence ? `
      <!-- Cadence -->
      <div id="drawer-cadence-section" class="border-t border-neutral-100 pt-5">
        ${buildCadenceSectionHTML(eventKey, cadence)}
      </div>
      ` : ''}

    </div>

    <div class="px-6 py-4 border-t border-neutral-200 flex justify-end gap-2 shrink-0">
      <button onclick="closeEventDrawer()" class="px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-100 rounded">Cancel</button>
      <button onclick="saveEventDrawer('${eventKey}')" class="px-4 py-2 text-sm bg-primary-600 text-white rounded font-medium hover:bg-primary-700">Save Changes</button>
    </div>
  `;
}

function buildTemplateSectionHTML(eventKey, channels) {
  const hasSms = channels.includes("sms");
  const hasEmail = channels.includes("email");

  if (!hasSms && !hasEmail) {
    return `<div class="flex flex-col items-center justify-center py-8 text-center border border-dashed border-neutral-200 rounded">
      <i data-lucide="message-square-off" class="w-8 h-8 text-neutral-300 mb-2"></i>
      <p class="text-sm text-neutral-400">No channels selected.</p>
      <p class="text-xs text-neutral-400 mt-0.5">Enable at least one channel above to configure a template.</p>
    </div>`;
  }

  if (!channels.includes(drawerActiveChannel)) {
    drawerActiveChannel = hasSms ? "sms" : "email";
  }

  const activeTemplate = AppState.templates.find(t => t.messageEvent === eventKey && t.channel === drawerActiveChannel);

  const tabSms = hasSms ? `<button onclick="switchDrawerChannel('${eventKey}', 'sms')"
    class="px-3 py-1 rounded text-xs font-medium ${drawerActiveChannel === 'sms' ? 'bg-primary-600 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}">SMS</button>` : '';
  const tabEmail = hasEmail ? `<button onclick="switchDrawerChannel('${eventKey}', 'email')"
    class="px-3 py-1 rounded text-xs font-medium ${drawerActiveChannel === 'email' ? 'bg-primary-600 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}">Email</button>` : '';

  return `
    <div class="flex gap-2 mb-3">${tabSms}${tabEmail}</div>
    ${activeTemplate ? buildEditorHTML(eventKey, drawerActiveChannel, activeTemplate) : '<p class="text-sm text-neutral-400">No template configured for this channel.</p>'}
  `;
}

function buildEditorHTML(eventKey, channel, template) {
  const isEmail = channel === "email";
  const bodyHTML = bodyTextToHTML(template.bodyText);

  const mergeDropdown = `
    <div class="relative inline-block" id="merge-dropdown-wrap">
      <button type="button" id="merge-field-btn"
        onclick="toggleMergeDropdown()"
        class="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 border border-neutral-200">
        <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i> Insert Field
        <i data-lucide="chevron-down" class="w-3 h-3 ml-0.5"></i>
      </button>
      <div id="merge-field-dropdown" class="hidden absolute left-0 top-full mt-1 w-52 bg-white border border-neutral-200 rounded shadow-lg z-[200] py-1 max-h-56 overflow-y-auto">
        ${MERGE_FIELDS.map(f => `<button type="button" onclick="insertMergeField('${f.token}')" class="block w-full text-left px-3 py-1.5 text-xs text-neutral-700 hover:bg-primary-50 hover:text-primary-800">${f.label}</button>`).join('')}
      </div>
    </div>`;

  const emailToolbar = isEmail ? `
    <button type="button" onclick="document.execCommand('bold')" title="Bold"
      class="px-2 py-1 rounded text-xs font-bold bg-neutral-100 text-neutral-700 hover:bg-neutral-200 border border-neutral-200">B</button>
    <button type="button" onclick="document.execCommand('italic')" title="Italic"
      class="px-2 py-1 rounded text-xs italic bg-neutral-100 text-neutral-700 hover:bg-neutral-200 border border-neutral-200">I</button>
    <button type="button" onclick="document.execCommand('underline')" title="Underline"
      class="px-2 py-1 rounded text-xs underline bg-neutral-100 text-neutral-700 hover:bg-neutral-200 border border-neutral-200">U</button>
    <span class="w-px bg-neutral-300 mx-1 self-stretch"></span>
    <button type="button" onclick="document.execCommand('insertUnorderedList')" title="Bullet list"
      class="px-2 py-1 rounded text-xs bg-neutral-100 text-neutral-700 hover:bg-neutral-200 border border-neutral-200">
      <i data-lucide="list" class="w-3.5 h-3.5"></i>
    </button>
    <button type="button" onclick="editorInsertLink()" title="Insert link"
      class="px-2 py-1 rounded text-xs bg-neutral-100 text-neutral-700 hover:bg-neutral-200 border border-neutral-200">
      <i data-lucide="link" class="w-3.5 h-3.5"></i>
    </button>
    <span class="w-px bg-neutral-300 mx-1 self-stretch"></span>` : '';

  return `
    <div class="border border-neutral-200 rounded overflow-hidden focus-within:border-primary-500 transition-colors">
      <div class="flex items-center gap-1 px-2 py-1.5 border-b border-neutral-200 bg-neutral-50 flex-wrap">
        ${emailToolbar}
        ${mergeDropdown}
      </div>
      <div id="wysiwyg-editor"
        contenteditable="true"
        spellcheck="true"
        data-event="${eventKey}"
        data-channel="${channel}"
        class="min-h-[120px] px-3 py-2 text-sm text-neutral-800 focus:outline-none wysiwyg-body"
      >${bodyHTML}</div>
    </div>
    ${buildLockedFooterHTML(template.lockedFooter, channel)}
  `;
}

function buildLockedFooterHTML(lockedFooter, channel) {
  if (channel === "sms" || typeof lockedFooter === "string" || lockedFooter === null) {
    return `<div class="mt-2 p-2 bg-amber-50 border border-amber-200 rounded text-xs text-amber-700">
      <strong>Locked footer:</strong> ${lockedFooter || '—'}
    </div>`;
  }
  const footer = lockedFooter;
  const actionBtns = (footer.actions || []).map(key => {
    const a = EMAIL_ACTIONS[key];
    if (!a) return '';
    return `<a href="#" onclick="return false" class="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold ${a.color} no-underline">${a.label}</a>`;
  }).join('');
  const unsubBtn = `<a href="#" onclick="return false" class="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-medium bg-neutral-100 text-neutral-500 border border-neutral-200 hover:bg-neutral-200 no-underline">Unsubscribe</a>`;
  return `
    <div class="mt-2 border border-neutral-200 rounded overflow-hidden">
      <div class="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-50 border-b border-neutral-200">
        <i data-lucide="lock" class="w-3 h-3 text-neutral-400"></i>
        <span class="text-xs text-neutral-400 font-medium">System-generated footer — cannot be edited</span>
      </div>
      <div class="px-4 py-3 bg-white flex flex-wrap items-center gap-2">
        ${actionBtns}
        ${unsubBtn}
      </div>
    </div>
  `;
}

function bodyTextToHTML(text) {
  return text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\[([A-Z_]+)\]/g, (_m, token) => chipHTML(token))
    .replace(/\n/g, "<br>");
}

function chipHTML(token) {
  const label = (MERGE_FIELDS.find(f => f.token === token) || { label: token }).label;
  return `<span contenteditable="false" data-token="${token}" class="merge-chip inline-flex items-center bg-primary-100 text-primary-800 text-xs font-medium px-2 py-0.5 rounded-full mx-0.5 select-none cursor-default">${label}<button type="button" onclick="this.parentElement.remove()" class="ml-1 text-primary-500 hover:text-primary-800 leading-none">&times;</button></span>`;
}

function toggleMergeDropdown() {
  const dd = document.getElementById("merge-field-dropdown");
  if (dd) dd.classList.toggle("hidden");
}

function insertMergeField(token) {
  const editor = document.getElementById("wysiwyg-editor");
  if (!editor) return;
  editor.focus();
  const dd = document.getElementById("merge-field-dropdown");
  if (dd) dd.classList.add("hidden");

  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) {
    editor.innerHTML += chipHTML(token);
    return;
  }
  const range = sel.getRangeAt(0);
  if (!editor.contains(range.commonAncestorContainer)) {
    editor.innerHTML += chipHTML(token);
    return;
  }
  range.deleteContents();
  const tmp = document.createElement("div");
  tmp.innerHTML = chipHTML(token);
  const chip = tmp.firstChild;
  range.insertNode(chip);
  range.setStartAfter(chip);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

function editorInsertLink() {
  const url = prompt("Enter URL:");
  if (url) document.execCommand("createLink", false, url);
}

function getEditorContent(channel) {
  const editor = document.getElementById("wysiwyg-editor");
  if (!editor) return null;
  const clone = editor.cloneNode(true);
  clone.querySelectorAll(".merge-chip").forEach(chip => {
    const token = chip.dataset.token;
    const text = document.createTextNode(`[${token}]`);
    chip.replaceWith(text);
  });
  if (channel === "sms") {
    return clone.innerText || clone.textContent || "";
  }
  return clone.innerHTML
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

function initEditorListeners() {
  document.addEventListener("click", function closeMerge(e) {
    const wrap = document.getElementById("merge-dropdown-wrap");
    const dd = document.getElementById("merge-field-dropdown");
    if (dd && wrap && !wrap.contains(e.target)) dd.classList.add("hidden");
  }, { once: false, capture: false });
}

function onChannelChange(eventKey) {
  const smsChecked = document.getElementById("ch-sms") && document.getElementById("ch-sms").checked;
  const emailChecked = document.getElementById("ch-email") && document.getElementById("ch-email").checked;
  const channels = [];
  if (smsChecked) channels.push("sms");
  if (emailChecked) channels.push("email");

  const section = document.getElementById("drawer-template-section");
  if (!section) return;

  section.innerHTML = `<p class="text-sm font-medium text-neutral-800 mb-2">Message Template</p>` + buildTemplateSectionHTML(eventKey, channels);
  if (typeof lucide !== "undefined") lucide.createIcons();
  initEditorListeners();
}

function buildCadenceSectionHTML(eventKey, cadence) {
  if (eventKey === "APPOINTMENT_CONFIRMATION") {
    return `
      <p class="text-sm font-medium text-neutral-800 mb-3">Cadence & Timing</p>
      <table class="w-full text-sm border border-neutral-200 rounded overflow-hidden">
        <thead>
          <tr class="bg-neutral-50 text-xs font-medium uppercase tracking-wider text-neutral-500">
            <th class="px-4 py-2 text-left">#</th>
            <th class="px-4 py-2 text-left">Days Before Appointment</th>
          </tr>
        </thead>
        <tbody>
          <tr class="border-t border-neutral-100">
            <td class="px-4 py-2 text-neutral-600 font-medium whitespace-nowrap">Confirmation</td>
            <td class="px-4 py-2">
              <input id="cad-confirmationDaysBefore" type="number" min="1" max="30"
                value="${cadence.confirmationDaysBefore || 5}"
                class="border border-neutral-200 rounded px-2 py-1 text-sm w-20 focus:outline-none focus:border-primary-500">
              <span class="text-xs text-neutral-400 ml-1">days</span>
            </td>
          </tr>
        </tbody>
      </table>
    `;
  }

  if (eventKey === "APPOINTMENT_REMINDER") {
    const reminders = drawerReminders;
    const lastDays = reminders.length > 0 ? reminders[reminders.length - 1].daysBefore : null;
    const canAdd = reminders.length < 3 && lastDays !== 1;
    const atMax = reminders.length >= 3;
    const blockedByDays = !atMax && lastDays === 1;

    const rows = reminders.map((r, i) => {
      const maxDays = i === 0 ? 30 : reminders[i - 1].daysBefore - 1;
      const isFixed = maxDays === 1;
      const daysCell = isFixed
        ? `<span class="text-sm text-neutral-700 font-medium">1</span> <span class="text-xs text-neutral-400">day</span>`
        : `<input type="number" min="1" max="${maxDays}" value="${r.daysBefore}"
            oninput="updateReminderDays(${i}, this.value)"
            class="border border-neutral-200 rounded px-2 py-1 text-sm w-20 focus:outline-none focus:border-primary-500"><span class="text-xs text-neutral-400 ml-1">days <span class="text-neutral-300">(max ${maxDays})</span></span>`;
      return `
      <tr class="border-t border-neutral-100">
        <td class="px-4 py-2 text-neutral-600 font-medium whitespace-nowrap">Reminder ${i + 1}</td>
        <td class="px-4 py-2">${daysCell}</td>
        <td class="px-4 py-2">
          <div class="flex gap-3">
            <label class="flex items-center gap-1 cursor-pointer">
              <input type="checkbox" ${r.channels.includes("sms") ? "checked" : ""}
                onchange="drawerReminders[${i}].channels = getReminderChannels(${i})"
                class="reminder-ch-sms-${i} w-3.5 h-3.5 cursor-pointer">
              <span class="text-xs text-neutral-600">SMS</span>
            </label>
            <label class="flex items-center gap-1 cursor-pointer">
              <input type="checkbox" ${r.channels.includes("email") ? "checked" : ""}
                onchange="drawerReminders[${i}].channels = getReminderChannels(${i})"
                class="reminder-ch-email-${i} w-3.5 h-3.5 cursor-pointer">
              <span class="text-xs text-neutral-600">Email</span>
            </label>
          </div>
        </td>
        <td class="px-4 py-2 text-right">
          <button onclick="deleteReminderRow(${i})" class="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50" title="Delete">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>
        </td>
      </tr>`;
    }).join("");

    return `
      <p class="text-sm font-medium text-neutral-800 mb-3">Cadence & Timing</p>
      <table class="w-full text-sm border border-neutral-200 rounded overflow-hidden">
        <thead>
          <tr class="bg-neutral-50 text-xs font-medium uppercase tracking-wider text-neutral-500">
            <th class="px-4 py-2 text-left">#</th>
            <th class="px-4 py-2 text-left">Days Before</th>
            <th class="px-4 py-2 text-left">Channels</th>
            <th class="px-4 py-2"></th>
          </tr>
        </thead>
        <tbody>
          ${rows.length > 0 ? rows : '<tr class="border-t border-neutral-100"><td colspan="4" class="px-4 py-4 text-center text-xs text-neutral-400">No reminders configured.</td></tr>'}
        </tbody>
      </table>
      ${atMax
        ? `<p class="mt-2 text-xs text-neutral-400">Maximum of 3 reminders reached.</p>`
        : blockedByDays
          ? `<p class="mt-2 text-xs text-amber-600">Increase the last reminder's days before to add another reminder.</p>`
          : `<button onclick="addReminderRow()"
              class="mt-2 flex items-center gap-1.5 text-xs text-primary-700 hover:text-primary-900 font-medium px-2 py-1 rounded hover:bg-primary-50">
              <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Reminder
            </button>`
      }
    `;
  }

  return "";
}

function rerenderCadenceSection(eventKey) {
  const section = document.getElementById("drawer-cadence-section");
  if (!section) return;
  section.innerHTML = buildCadenceSectionHTML(eventKey, AppState.clinicSettings.cadence);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function getReminderChannels(index) {
  const smsCb = document.querySelector(`.reminder-ch-sms-${index}`);
  const emailCb = document.querySelector(`.reminder-ch-email-${index}`);
  const ch = [];
  if (smsCb && smsCb.checked) ch.push("sms");
  if (emailCb && emailCb.checked) ch.push("email");
  return ch;
}

function updateReminderDays(index, rawValue) {
  const maxDays = index === 0 ? 30 : drawerReminders[index - 1].daysBefore - 1;
  drawerReminders[index].daysBefore = Math.min(Math.max(1, Number(rawValue) || 1), maxDays);
  clampAndRerenderReminders();
}

function clampAndRerenderReminders() {
  for (let i = 1; i < drawerReminders.length; i++) {
    const maxAllowed = Math.max(1, drawerReminders[i - 1].daysBefore - 1);
    drawerReminders[i].daysBefore = Math.min(drawerReminders[i].daysBefore, maxAllowed);
  }
  rerenderCadenceSection("APPOINTMENT_REMINDER");
}

function addReminderRow() {
  if (drawerReminders.length >= 3) return;
  const lastDays = drawerReminders.length > 0 ? drawerReminders[drawerReminders.length - 1].daysBefore : 2;
  if (lastDays === 1) return;
  const newDays = Math.max(1, lastDays - 1);
  drawerReminders.push({ daysBefore: newDays, channels: ["sms", "email"] });
  rerenderCadenceSection("APPOINTMENT_REMINDER");
}

function deleteReminderRow(index) {
  drawerReminders.splice(index, 1);
  rerenderCadenceSection("APPOINTMENT_REMINDER");
}

function drawerToggleEnabled(eventKey) {
  const evt = AppState.clinicSettings.eventToggles[eventKey];
  if (evt) evt.enabled = !evt.enabled;
  persistState();
  const btn = document.getElementById("drawer-toggle-btn");
  const enabled = evt.enabled;
  if (btn) {
    btn.className = `relative w-11 h-6 rounded-full transition-colors ${enabled ? 'bg-primary-600' : 'bg-neutral-300'}`;
    btn.querySelector("span").className = `absolute top-1 ${enabled ? 'right-1' : 'left-1'} w-4 h-4 bg-white rounded-full shadow transition-all`;
  }
}

function switchDrawerChannel(eventKey, ch) {
  drawerActiveChannel = ch;
  const smsChecked = document.getElementById("ch-sms") && document.getElementById("ch-sms").checked;
  const emailChecked = document.getElementById("ch-email") && document.getElementById("ch-email").checked;
  const channels = [];
  if (smsChecked) channels.push("sms");
  if (emailChecked) channels.push("email");

  const section = document.getElementById("drawer-template-section");
  if (!section) return;
  section.innerHTML = `<p class="text-sm font-medium text-neutral-800 mb-2">Message Template</p>` + buildTemplateSectionHTML(eventKey, channels);
  if (typeof lucide !== "undefined") lucide.createIcons();
  initEditorListeners();
}

function saveEventDrawer(eventKey) {
  const smsChecked = document.getElementById("ch-sms") && document.getElementById("ch-sms").checked;
  const emailChecked = document.getElementById("ch-email") && document.getElementById("ch-email").checked;
  const channels = [];
  if (smsChecked) channels.push("sms");
  if (emailChecked) channels.push("email");

  const evt = AppState.clinicSettings.eventToggles[eventKey];
  if (evt) evt.channels = channels;

  const editorContent = getEditorContent(drawerActiveChannel);
  if (editorContent !== null) {
    const tmpl = AppState.templates.find(t => t.messageEvent === eventKey && t.channel === drawerActiveChannel);
    if (tmpl) tmpl.bodyText = editorContent.trim();
  }

  if (eventKey === "APPOINTMENT_CONFIRMATION") {
    const confEl = document.getElementById("cad-confirmationDaysBefore");
    if (confEl) AppState.clinicSettings.cadence.confirmationDaysBefore = Math.max(1, Math.min(30, Number(confEl.value) || 1));
  }
  if (eventKey === "APPOINTMENT_REMINDER") {
    AppState.clinicSettings.cadence.reminders = drawerReminders.map(r => ({
      daysBefore: r.daysBefore,
      channels: r.channels
    }));
  }

  closeEventDrawer();
  commitChange();
  showToast("Event settings saved.", "success");
}

function closeEventDrawer() {
  const backdrop = document.getElementById("event-drawer-backdrop");
  const drawer = document.getElementById("event-drawer");
  if (backdrop) backdrop.remove();
  if (drawer) drawer.remove();
}

function highlightMergeVars(text) {
  return text.replace(/\[([A-Z_]+)\]/g, '<span class="bg-primary-50 text-primary-700 px-1 rounded font-medium">[$1]</span>');
}

// ─── 6.5 Quiet Hours ────────────────────────────────────────────────────────────

function renderQuietHours() {
  const qh = AppState.clinicSettings.quietHours;

  function timeOptions(selected) {
    const times = [];
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += 30) {
        const val = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
        const label = new Date(`2000-01-01T${val}`).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
        times.push(`<option value="${val}" ${val === selected ? 'selected' : ''}>${label}</option>`);
      }
    }
    return times.join("");
  }

  const startLabel = new Date(`2000-01-01T${qh.start}`).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const endLabel = new Date(`2000-01-01T${qh.end}`).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  return `
    <h1 class="text-2xl font-bold text-neutral-900">Quiet Hours</h1>
    <p class="text-sm text-neutral-500 mt-1">Messages will not be sent during quiet hours. They will be queued and sent when the window ends.</p>

    <div class="mt-6 bg-white border border-neutral-200 rounded-lg p-6">
      <div class="mb-4 p-3 bg-primary-50 border border-primary-200 rounded">
        <p class="text-sm text-primary-800"><strong>Current quiet window:</strong> ${startLabel} — ${endLabel}</p>
        <p class="text-xs text-primary-600 mt-1">No automated messages will be delivered during this window.</p>
      </div>
      <div class="flex items-center gap-6">
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Start Time</label>
          <select onchange="updateQuietHours('start', this.value)"
            class="border border-neutral-200 rounded px-3 py-2 text-sm w-40 focus:outline-none focus:border-primary-500">
            ${timeOptions(qh.start)}
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">End Time</label>
          <select onchange="updateQuietHours('end', this.value)"
            class="border border-neutral-200 rounded px-3 py-2 text-sm w-40 focus:outline-none focus:border-primary-500">
            ${timeOptions(qh.end)}
          </select>
        </div>
      </div>
    </div>
  `;
}

function updateQuietHours(key, value) {
  AppState.clinicSettings.quietHours[key] = value;
  commitChange();
  showToast("Quiet hours updated.", "success");
}

// ─── 6.6 Templated Responses (CRUD) ────────────────────────────────────────────

let trSearch = "";

function renderTemplatedResponses() {
  const responses = AppState.templatedResponses;
  const filtered = responses.filter(r => {
    if (!trSearch) return true;
    return r.title.toLowerCase().includes(trSearch.toLowerCase()) || r.body.toLowerCase().includes(trSearch.toLowerCase());
  });

  return `
    <h1 class="text-2xl font-bold text-neutral-900">Templated Responses</h1>
    <p class="text-sm text-neutral-500 mt-1">Quick-reply templates staff can use when composing messages.</p>

    <div class="mt-6 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="relative">
          <i data-lucide="search" class="w-4 h-4 absolute left-3 top-2.5 text-neutral-400"></i>
          <input type="text" id="tr-search-input" placeholder="Search responses..." value="${trSearch}"
            onkeydown="if(event.key==='Enter') runTrSearch()"
            class="pl-9 pr-3 py-2 border border-neutral-200 rounded text-sm w-64 focus:outline-none focus:border-primary-500">
        </div>
        <button onclick="runTrSearch()" class="px-3 py-2 text-sm font-medium bg-neutral-100 text-neutral-700 rounded hover:bg-neutral-200 border border-neutral-200">Search</button>
        ${trSearch ? `<button onclick="clearTrSearch()" class="flex items-center gap-1 px-3 py-2 text-sm text-neutral-500 rounded hover:bg-neutral-100 border border-neutral-200"><i data-lucide="x" class="w-3.5 h-3.5"></i> Clear</button>` : ''}
      </div>
      <button onclick="openTrDrawer()" class="bg-primary-600 text-white rounded px-4 py-2 text-sm font-medium hover:bg-primary-700">+ Create</button>
    </div>

    <div class="mt-4 bg-white border border-neutral-200 rounded-lg overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="bg-neutral-50 text-left text-xs font-medium uppercase tracking-wider text-neutral-500">
            <th class="px-4 py-3">Name</th>
            <th class="px-4 py-3">Body Preview</th>
            <th class="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-100">
          ${filtered.map(r => `
            <tr class="hover:bg-neutral-50">
              <td class="px-4 py-3 text-sm font-medium text-neutral-900">${r.title}</td>
              <td class="px-4 py-3 text-sm text-neutral-500 truncate max-w-xs">${r.body.slice(0, 60)}${r.body.length > 60 ? '…' : ''}</td>
              <td class="px-4 py-3 text-right">
                <button onclick="openTrDrawer('${r.id}')" class="text-xs text-primary-700 hover:underline mr-3">Edit</button>
                <button onclick="deleteTr('${r.id}')" class="text-xs text-red-500 hover:underline">Delete</button>
              </td>
            </tr>
          `).join("")}
          ${filtered.length === 0 ? '<tr><td colspan="3" class="px-4 py-6 text-center text-sm text-neutral-400">No templated responses found.</td></tr>' : ''}
        </tbody>
      </table>
    </div>
  `;
}

function runTrSearch() {
  const input = document.getElementById("tr-search-input");
  trSearch = input ? input.value.trim() : "";
  router.rerenderCurrentScreen();
}

function clearTrSearch() {
  trSearch = "";
  router.rerenderCurrentScreen();
}

function openTrDrawer(editId) {
  closeTrDrawer();
  const existing = editId ? AppState.templatedResponses.find(r => r.id === editId) : null;

  const backdrop = document.createElement("div");
  backdrop.id = "tr-drawer-backdrop";
  backdrop.className = "fixed inset-0 bg-black/30 z-[150]";
  backdrop.onclick = closeTrDrawer;

  const drawer = document.createElement("div");
  drawer.id = "tr-drawer";
  drawer.className = "fixed top-12 right-0 bottom-0 w-[480px] bg-white border-l border-neutral-200 z-[160] flex flex-col shadow-xl";
  drawer.innerHTML = `
    <div class="flex items-center justify-between px-6 py-4 border-b border-neutral-200 flex-shrink-0">
      <h2 class="text-base font-semibold text-neutral-900">${existing ? 'Edit' : 'Create'} Templated Response</h2>
      <button onclick="closeTrDrawer()" class="text-neutral-400 hover:text-neutral-600 p-1 rounded hover:bg-neutral-100">
        <i data-lucide="x" class="w-4 h-4"></i>
      </button>
    </div>
    <div class="flex-1 overflow-y-auto px-6 py-5 space-y-5">
      <div>
        <label class="block text-sm font-medium text-neutral-700 mb-1">Title</label>
        <input id="tr-title" type="text" value="${existing ? existing.title : ''}"
          placeholder="e.g. Directions to Clinic"
          class="w-full border border-neutral-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary-500">
        <p class="text-xs text-neutral-400 mt-1">Shown to staff when selecting a templated response.</p>
      </div>
      <div>
        <label class="block text-sm font-medium text-neutral-700 mb-1">Body</label>
        <textarea id="tr-body" rows="8"
          class="w-full border border-neutral-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary-500 resize-none">${existing ? existing.body : ''}</textarea>
        <p class="text-xs text-neutral-400 mt-1">The message text that will be inserted when this response is used.</p>
      </div>
    </div>
    <div class="flex-shrink-0 px-6 py-4 border-t border-neutral-200 flex justify-end gap-2">
      <button onclick="closeTrDrawer()" class="px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-100 rounded">Cancel</button>
      <button onclick="saveTr('${editId || ''}')" class="px-4 py-2 text-sm bg-primary-600 text-white rounded font-medium hover:bg-primary-700">Save</button>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function closeTrDrawer() {
  const backdrop = document.getElementById("tr-drawer-backdrop");
  const drawer = document.getElementById("tr-drawer");
  if (backdrop) backdrop.remove();
  if (drawer) drawer.remove();
}

function saveTr(editId) {
  const title = document.getElementById("tr-title").value.trim();
  const body = document.getElementById("tr-body").value.trim();
  if (!title || !body) { showToast("Title and body are required.", "error"); return; }

  if (editId) {
    const existing = AppState.templatedResponses.find(r => r.id === editId);
    if (existing) { existing.title = title; existing.body = body; }
  } else {
    AppState.templatedResponses.push({ id: generateId("tr"), title, body });
  }

  closeTrDrawer();
  commitChange();
  showToast(editId ? "Response updated." : "Response created.", "success");
}

function deleteTr(id) {
  if (!confirm("Delete this templated response?")) return;
  AppState.templatedResponses = AppState.templatedResponses.filter(r => r.id !== id);
  commitChange();
  showToast("Response deleted.", "success");
}

// ─── 6.7 Communication Channels (editable) ─────────────────────────────────────

function renderContactInfo() {
  const clinic = AppState.clinicSettings;

  return `
    <h1 class="text-2xl font-bold text-neutral-900">Communication Channels</h1>
    <p class="text-sm text-neutral-500 mt-1">Configure the phone number and email address used for outbound patient communications.</p>

    <div class="mt-6 bg-white border border-neutral-200 rounded-lg p-6">
      <div class="space-y-5">
        <div>
          <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Clinic Name</label>
          <p class="text-sm font-medium text-neutral-900">${clinic.name}</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">SMS Phone Number</label>
          <input id="cc-phone" type="text" value="${clinic.phone}"
            class="border border-neutral-200 rounded px-3 py-2 text-sm w-64 focus:outline-none focus:border-primary-500">
          <p class="text-xs text-neutral-400 mt-1">The number patients will receive SMS messages from.</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Outbound Email Address</label>
          <input id="cc-email" type="email" value="${clinic.email}"
            class="border border-neutral-200 rounded px-3 py-2 text-sm w-72 focus:outline-none focus:border-primary-500">
          <p class="text-xs text-neutral-400 mt-1">The address patients will receive email communications from.</p>
        </div>
      </div>
      <div class="mt-6 pt-5 border-t border-neutral-100 flex justify-end">
        <button onclick="saveCommChannels()" class="bg-primary-600 text-white rounded px-4 py-2 text-sm font-medium hover:bg-primary-700">Save Changes</button>
      </div>
    </div>
  `;
}

function saveCommChannels() {
  const phone = document.getElementById("cc-phone").value.trim();
  const email = document.getElementById("cc-email").value.trim();
  if (!phone || !email) { showToast("Phone and email are required.", "error"); return; }
  AppState.clinicSettings.phone = phone;
  AppState.clinicSettings.email = email;
  commitChange();
  showToast("Communication channels saved.", "success");
}
