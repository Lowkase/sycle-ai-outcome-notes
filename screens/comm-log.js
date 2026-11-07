// Patient Comms Prototype — Communication Log Screen

// ─── Comm Log State ─────────────────────────────────────────────────────────────

let clFilters = {
  dateFrom: "",
  dateTo: "",
  patient: "",
  channel: "",
  direction: "",
  status: "",
  event: ""
};
let clPendingFilters = {
  dateFrom: "",
  dateTo: "",
  patient: "",
  channel: "",
  direction: "",
  status: "",
  event: ""
};
let clSortCol = "timestamp";
let clSortAsc = false;
let clPage = 1;
const CL_PER_PAGE = 25;

// ─── Comm Log Screen ────────────────────────────────────────────────────────────

router.registerScreen("comm-log", function (container, params) {
  // Get all messages with patient info joined
  let rows = AppState.messages.map(m => {
    const thread = getThreadById(m.threadId);
    const patient = thread ? getPatientById(thread.patientId) : null;
    return { ...m, patient, patientName: patient ? `${patient.firstName} ${patient.lastName}` : "Unknown" };
  });

  // Apply filters
  if (clFilters.dateFrom) {
    rows = rows.filter(r => r.timestamp >= clFilters.dateFrom);
  }
  if (clFilters.dateTo) {
    rows = rows.filter(r => r.timestamp.slice(0, 10) <= clFilters.dateTo);
  }
  if (clFilters.patient) {
    const term = clFilters.patient.toLowerCase();
    rows = rows.filter(r => r.patientName.toLowerCase().includes(term));
  }
  if (clFilters.channel) {
    rows = rows.filter(r => r.channel === clFilters.channel);
  }
  if (clFilters.direction) {
    rows = rows.filter(r => r.direction === clFilters.direction);
  }
  if (clFilters.status) {
    rows = rows.filter(r => r.status === clFilters.status);
  }
  if (clFilters.event) {
    rows = rows.filter(r => r.messageEvent === clFilters.event);
  }

  // Sort
  rows.sort((a, b) => {
    let aVal, bVal;
    switch (clSortCol) {
      case "timestamp": aVal = a.timestamp; bVal = b.timestamp; break;
      case "patient": aVal = a.patientName; bVal = b.patientName; break;
      case "direction": aVal = a.direction; bVal = b.direction; break;
      case "channel": aVal = a.channel; bVal = b.channel; break;
      case "event": aVal = a.messageEvent; bVal = b.messageEvent; break;
      case "status": aVal = a.status; bVal = b.status; break;
      case "staff": aVal = a.staffMember || ""; bVal = b.staffMember || ""; break;
      default: aVal = a.timestamp; bVal = b.timestamp;
    }
    if (aVal < bVal) return clSortAsc ? -1 : 1;
    if (aVal > bVal) return clSortAsc ? 1 : -1;
    return 0;
  });

  // Pagination
  const totalRows = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / CL_PER_PAGE));
  if (clPage > totalPages) clPage = totalPages;
  const startIdx = (clPage - 1) * CL_PER_PAGE;
  const pageRows = rows.slice(startIdx, startIdx + CL_PER_PAGE);

  // Column header helper
  function colHeader(col, label) {
    const isSorted = clSortCol === col;
    const arrow = isSorted ? (clSortAsc ? ' ↑' : ' ↓') : '';
    return `<th class="px-3 py-2 cursor-pointer hover:text-neutral-700 select-none" onclick="clSort('${col}')">${label}${arrow}</th>`;
  }

  // Badge helpers
  function chBadge(ch) {
    return ch === "email"
      ? '<span class="text-xs px-1.5 py-0.5 rounded bg-purple-100 text-purple-700">Email</span>'
      : '<span class="text-xs px-1.5 py-0.5 rounded bg-primary-100 text-primary-700">SMS</span>';
  }
  function dirBadge(dir) {
    return dir === "outbound"
      ? '<span class="text-primary-600 text-xs font-medium">↑ Out</span>'
      : '<span class="text-neutral-600 text-xs font-medium">↓ In</span>';
  }
  function statusBadge(status) {
    const map = { delivered: "bg-green-100 text-green-700", failed: "bg-red-100 text-red-700", pending: "bg-amber-100 text-amber-700" };
    return `<span class="text-xs px-1.5 py-0.5 rounded ${map[status] || 'bg-neutral-100 text-neutral-600'}">${status}</span>`;
  }
  function eventBadge(evt) {
    return `<span class="text-xs px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-600">${evt.replace(/_/g, ' ')}</span>`;
  }

  // Event options
  const allEvents = [...new Set(AppState.messages.map(m => m.messageEvent))].sort();

  // Sync pending filters to match active filters on each render
  clPendingFilters = { ...clFilters };

  container.innerHTML = `
    <div class="max-w-full">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h1 class="text-2xl font-bold text-neutral-900">Communication Log</h1>
          <p class="text-sm text-neutral-500 mt-0.5">Patient messaging activity log</p>
        </div>
        <button onclick="clExport()" class="bg-white border border-neutral-200 rounded px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 flex items-center gap-2">
          <i data-lucide="download" class="w-4 h-4"></i> Export CSV
        </button>
      </div>

      <!-- Filters -->
      <div class="bg-white border border-neutral-200 rounded-lg p-4 mb-4">
        <!-- Row 1: Date From, Date To, Patient -->
        <div class="grid grid-cols-3 gap-3">
          <div>
            <label class="block text-xs text-neutral-500 mb-1">Date From</label>
            <input type="date" value="${clPendingFilters.dateFrom}" onchange="clPendingFilters.dateFrom = this.value;"
              class="w-full border border-neutral-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-primary-500">
          </div>
          <div>
            <label class="block text-xs text-neutral-500 mb-1">Date To</label>
            <input type="date" value="${clPendingFilters.dateTo}" onchange="clPendingFilters.dateTo = this.value;"
              class="w-full border border-neutral-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-primary-500">
          </div>
          <div>
            <label class="block text-xs text-neutral-500 mb-1">Patient</label>
            <input type="text" placeholder="Name..." value="${clPendingFilters.patient}"
              oninput="clPendingFilters.patient = this.value;"
              class="w-full border border-neutral-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-primary-500">
          </div>
        </div>
        <!-- Row 2: Channel, Direction, Status, Event Type -->
        <div class="grid grid-cols-4 gap-3 mt-3">
          <div>
            <label class="block text-xs text-neutral-500 mb-1">Channel</label>
            <select onchange="clPendingFilters.channel = this.value;"
              class="w-full border border-neutral-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-primary-500">
              <option value="">All</option>
              <option value="sms" ${clPendingFilters.channel === 'sms' ? 'selected' : ''}>SMS</option>
              <option value="email" ${clPendingFilters.channel === 'email' ? 'selected' : ''}>Email</option>
            </select>
          </div>
          <div>
            <label class="block text-xs text-neutral-500 mb-1">Direction</label>
            <select onchange="clPendingFilters.direction = this.value;"
              class="w-full border border-neutral-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-primary-500">
              <option value="">All</option>
              <option value="outbound" ${clPendingFilters.direction === 'outbound' ? 'selected' : ''}>Outbound</option>
              <option value="inbound" ${clPendingFilters.direction === 'inbound' ? 'selected' : ''}>Inbound</option>
            </select>
          </div>
          <div>
            <label class="block text-xs text-neutral-500 mb-1">Status</label>
            <select onchange="clPendingFilters.status = this.value;"
              class="w-full border border-neutral-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-primary-500">
              <option value="">All</option>
              <option value="delivered" ${clPendingFilters.status === 'delivered' ? 'selected' : ''}>Delivered</option>
              <option value="failed" ${clPendingFilters.status === 'failed' ? 'selected' : ''}>Failed</option>
            </select>
          </div>
          <div>
            <label class="block text-xs text-neutral-500 mb-1">Event Type</label>
            <select onchange="clPendingFilters.event = this.value;"
              class="w-full border border-neutral-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-primary-500">
              <option value="">All Events</option>
              ${allEvents.map(e => `<option value="${e}" ${clPendingFilters.event === e ? 'selected' : ''}>${e.replace(/_/g, ' ')}</option>`).join("")}
            </select>
          </div>
        </div>
        <!-- Row 3: Clear + Search -->
        <div class="mt-3 flex items-center justify-end gap-3">
          <button onclick="clClearFilters()" class="text-xs text-primary-700 hover:underline">Clear</button>
          <button onclick="clApplySearch()" class="bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium rounded px-4 py-1.5">Search</button>
        </div>
      </div>

      <!-- Row count -->
      <div class="flex items-center justify-between mb-2">
        <p class="text-sm text-neutral-500">${totalRows} message${totalRows !== 1 ? 's' : ''}${clFilters.patient || clFilters.channel || clFilters.direction || clFilters.status || clFilters.event || clFilters.dateFrom || clFilters.dateTo ? ' <span class="text-xs text-primary-600">(filtered)</span>' : ''}</p>
      </div>

      <!-- Table -->
      <div class="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        <div class="overflow-auto">
          <table class="w-full text-xs">
            <thead class="bg-neutral-50">
              <tr class="text-left text-neutral-500 uppercase tracking-wider">
                ${colHeader("timestamp", "Timestamp")}
                ${colHeader("patient", "Patient")}
                ${colHeader("direction", "Direction")}
                ${colHeader("channel", "Channel")}
                ${colHeader("event", "Event")}
                ${colHeader("status", "Status")}
                ${colHeader("staff", "Staff")}
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-50">
              ${pageRows.map(r => `
                <tr class="hover:bg-neutral-50">
                  <td class="px-3 py-2 text-neutral-500 whitespace-nowrap">${formatTimestamp(r.timestamp)}</td>
                  <td class="px-3 py-2">
                    ${r.patient ? `<a href="#patient/${r.patient.id}" class="text-primary-700 hover:underline font-medium">${r.patientName}</a>` : r.patientName}
                  </td>
                  <td class="px-3 py-2">${dirBadge(r.direction)}</td>
                  <td class="px-3 py-2">${chBadge(r.channel)}</td>
                  <td class="px-3 py-2">${eventBadge(r.messageEvent)}</td>
                  <td class="px-3 py-2">${statusBadge(r.status)}</td>
                  <td class="px-3 py-2 text-neutral-500">${r.staffMember || '—'}</td>
                </tr>
              `).join("")}
              ${pageRows.length === 0 ? '<tr><td colspan="7" class="px-3 py-8 text-center text-neutral-400">No messages match the current filters.</td></tr>' : ''}
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="flex items-center justify-between px-4 py-3 border-t border-neutral-200 bg-neutral-50">
          <span class="text-xs text-neutral-500">Showing ${startIdx + 1}–${Math.min(startIdx + CL_PER_PAGE, totalRows)} of ${totalRows}</span>
          <div class="flex gap-1">
            <button onclick="clPage = Math.max(1, clPage - 1); router.rerenderCurrentScreen();"
              class="px-2.5 py-1 rounded text-xs ${clPage === 1 ? 'text-neutral-300 cursor-not-allowed' : 'text-neutral-700 hover:bg-neutral-200'}">← Prev</button>
            ${clPaginationButtons(totalPages)}
            <button onclick="clPage = Math.min(${totalPages}, clPage + 1); router.rerenderCurrentScreen();"
              class="px-2.5 py-1 rounded text-xs ${clPage === totalPages ? 'text-neutral-300 cursor-not-allowed' : 'text-neutral-700 hover:bg-neutral-200'}">Next →</button>
          </div>
        </div>
      </div>
    </div>
  `;
  if (typeof lucide !== "undefined") lucide.createIcons();
});

// ─── Comm Log Helpers ───────────────────────────────────────────────────────────

function clSort(col) {
  if (clSortCol === col) {
    clSortAsc = !clSortAsc;
  } else {
    clSortCol = col;
    clSortAsc = true;
  }
  router.rerenderCurrentScreen();
}

function clApplySearch() {
  clFilters = { ...clPendingFilters };
  clPage = 1;
  router.rerenderCurrentScreen();
}

function clClearFilters() {
  clFilters = { dateFrom: "", dateTo: "", patient: "", channel: "", direction: "", status: "", event: "" };
  clPendingFilters = { dateFrom: "", dateTo: "", patient: "", channel: "", direction: "", status: "", event: "" };
  clPage = 1;
  router.rerenderCurrentScreen();
}

function clExport() {
  showToast("Export not available in prototype.", "info");
}

function clPaginationButtons(totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
      .map(p => `<button onclick="clPage=${p}; router.rerenderCurrentScreen();"
        class="px-2.5 py-1 rounded text-xs ${p === clPage ? 'bg-primary-600 text-white' : 'text-neutral-700 hover:bg-neutral-200'}">${p}</button>`)
      .join("");
  }
  // Simplified: show first, current-1, current, current+1, last
  const pages = new Set([1, clPage - 1, clPage, clPage + 1, totalPages].filter(p => p >= 1 && p <= totalPages));
  const sorted = [...pages].sort((a, b) => a - b);
  let html = "";
  let prev = 0;
  sorted.forEach(p => {
    if (p - prev > 1) html += '<span class="text-xs text-neutral-400 px-1">…</span>';
    html += `<button onclick="clPage=${p}; router.rerenderCurrentScreen();"
      class="px-2.5 py-1 rounded text-xs ${p === clPage ? 'bg-primary-600 text-white' : 'text-neutral-700 hover:bg-neutral-200'}">${p}</button>`;
    prev = p;
  });
  return html;
}
