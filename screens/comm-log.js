// Patient Comms Prototype — Communication Log Screen

// ─── Comm Log State ─────────────────────────────────────────────────────────────

let clFiltersOpen = false; // filter panel collapsed by default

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
    const arrow = isSorted
      ? `<i data-lucide="${clSortAsc ? 'arrow-up' : 'arrow-down'}" class="w-3 h-3 text-primary-600"></i>`
      : '<i data-lucide="chevrons-up-down" class="w-3 h-3 opacity-0 group-hover:opacity-60"></i>';
    return `<th class="group px-4 py-2.5 font-medium cursor-pointer hover:text-ink select-none ${isSorted ? 'text-ink' : ''}" onclick="clSort('${col}')"><span class="inline-flex items-center gap-1">${label}${arrow}</span></th>`;
  }

  // Badge helpers
  const chBadge = UI.channel;
  const dirBadge = UI.direction;
  const statusBadge = UI.delivery;
  const eventBadge = UI.event;

  // Event options
  const allEvents = [...new Set(AppState.messages.map(m => m.messageEvent))].sort();

  // Sync pending filters to match active filters on each render
  clPendingFilters = { ...clFilters };
  const activeFilterCount = Object.values(clFilters).filter(Boolean).length;

  container.innerHTML = `
    <div class="max-w-full">
      <div class="flex items-end justify-between mb-6">
        <div>
          <h1>Communication Log</h1>
          <p class="text-sm text-neutral-500 mt-1">Patient messaging activity log</p>
        </div>
        <button onclick="clExport()" class="btn btn-secondary">
          <i data-lucide="download" class="w-4 h-4 text-neutral-500"></i> Export CSV
        </button>
      </div>

      <!-- Filters (collapsible) -->
      <div class="card mb-4">
        <div class="flex items-center gap-2 px-4 h-12">
          <button onclick="clToggleFilters()" aria-expanded="${clFiltersOpen}" aria-controls="cl-filter-body"
            class="flex items-center gap-2 flex-1 h-full text-left text-sm font-semibold text-ink">
            <i data-lucide="sliders-horizontal" class="w-4 h-4 text-neutral-500"></i>
            Filters
            ${activeFilterCount ? `<span class="pill pill-success">${activeFilterCount} active</span>` : ''}
            <i id="cl-filter-chevron" data-lucide="chevron-down" class="w-4 h-4 ml-auto text-neutral-400 transition-transform ${clFiltersOpen ? 'rotate-180' : ''}"></i>
          </button>
          ${activeFilterCount ? '<button onclick="clClearFilters()" class="btn btn-tertiary btn-sm">Clear</button>' : ''}
        </div>
        <div id="cl-filter-body" class="${clFiltersOpen ? '' : 'hidden'} px-4 pb-4 pt-3 border-t border-neutral-200">
        <!-- Row 1: Date From, Date To, Patient -->
        <div class="grid grid-cols-3 gap-3">
          <div>
            <label class="block text-xs font-medium text-neutral-600 mb-1.5">Date From</label>
            <input type="date" value="${clPendingFilters.dateFrom}" onchange="clPendingFilters.dateFrom = this.value;"
              class="input">
          </div>
          <div>
            <label class="block text-xs font-medium text-neutral-600 mb-1.5">Date To</label>
            <input type="date" value="${clPendingFilters.dateTo}" onchange="clPendingFilters.dateTo = this.value;"
              class="input">
          </div>
          <div>
            <label class="block text-xs font-medium text-neutral-600 mb-1.5">Patient</label>
            <input type="text" placeholder="Name..." value="${clPendingFilters.patient}"
              oninput="clPendingFilters.patient = this.value;"
              class="input">
          </div>
        </div>
        <!-- Row 2: Channel, Direction, Status, Event Type -->
        <div class="grid grid-cols-4 gap-3 mt-3">
          <div>
            <label class="block text-xs font-medium text-neutral-600 mb-1.5">Channel</label>
            <select onchange="clPendingFilters.channel = this.value;"
              class="input">
              <option value="">All</option>
              <option value="sms" ${clPendingFilters.channel === 'sms' ? 'selected' : ''}>SMS</option>
              <option value="email" ${clPendingFilters.channel === 'email' ? 'selected' : ''}>Email</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-neutral-600 mb-1.5">Direction</label>
            <select onchange="clPendingFilters.direction = this.value;"
              class="input">
              <option value="">All</option>
              <option value="outbound" ${clPendingFilters.direction === 'outbound' ? 'selected' : ''}>Outbound</option>
              <option value="inbound" ${clPendingFilters.direction === 'inbound' ? 'selected' : ''}>Inbound</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-neutral-600 mb-1.5">Status</label>
            <select onchange="clPendingFilters.status = this.value;"
              class="input">
              <option value="">All</option>
              <option value="delivered" ${clPendingFilters.status === 'delivered' ? 'selected' : ''}>Delivered</option>
              <option value="failed" ${clPendingFilters.status === 'failed' ? 'selected' : ''}>Failed</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-neutral-600 mb-1.5">Event Type</label>
            <select onchange="clPendingFilters.event = this.value;"
              class="input">
              <option value="">All Events</option>
              ${allEvents.map(e => `<option value="${e}" ${clPendingFilters.event === e ? 'selected' : ''}>${e.replace(/_/g, ' ')}</option>`).join("")}
            </select>
          </div>
        </div>
        <!-- Row 3: Clear + Search -->
        <div class="mt-4 pt-4 border-t border-neutral-200 flex items-center justify-end gap-2">
          <button onclick="clClearFilters()" class="btn btn-tertiary">Clear</button>
          <button onclick="clApplySearch()" class="btn btn-primary"><i data-lucide="search" class="w-4 h-4"></i>Search</button>
        </div>
        </div>
      </div>

      <!-- Row count -->
      <div class="flex items-center justify-between mb-2">
        <p class="text-sm font-medium text-neutral-600">${totalRows} message${totalRows !== 1 ? 's' : ''}${clFilters.patient || clFilters.channel || clFilters.direction || clFilters.status || clFilters.event || clFilters.dateFrom || clFilters.dateTo ? ' <span class="pill pill-success ml-1">Filtered</span>' : ''}</p>
      </div>

      <!-- Table -->
      <div class="card overflow-hidden">
        <div class="overflow-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="text-left text-xs text-neutral-500 border-b border-neutral-200">
                ${colHeader("timestamp", "Timestamp")}
                ${colHeader("patient", "Patient")}
                ${colHeader("direction", "Direction")}
                ${colHeader("channel", "Channel")}
                ${colHeader("event", "Event")}
                ${colHeader("status", "Status")}
                ${colHeader("staff", "Staff")}
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-100">
              ${pageRows.map(r => `
                <tr class="hover:bg-neutral-50">
                  <td class="px-4 py-3 text-neutral-500 whitespace-nowrap tabular-nums">${formatTimestamp(r.timestamp)}</td>
                  <td class="px-4 py-3">
                    ${r.patient ? `<a href="#patient/${r.patient.id}" class="text-primary-600 hover:text-primary-700 hover:underline font-medium">${r.patientName}</a>` : r.patientName}
                  </td>
                  <td class="px-4 py-3">${dirBadge(r.direction)}</td>
                  <td class="px-4 py-3">${chBadge(r.channel)}</td>
                  <td class="px-4 py-3">${eventBadge(r.messageEvent)}</td>
                  <td class="px-4 py-3">${statusBadge(r.status)}</td>
                  <td class="px-4 py-3 text-neutral-500">${r.staffMember || '—'}</td>
                </tr>
              `).join("")}
              ${pageRows.length === 0 ? '<tr><td colspan="7" class="px-4 py-10 text-center text-neutral-400">No messages match the current filters.</td></tr>' : ''}
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="flex items-center justify-between px-4 py-3 border-t border-neutral-200">
          <span class="text-xs text-neutral-500">Showing ${startIdx + 1}–${Math.min(startIdx + CL_PER_PAGE, totalRows)} of ${totalRows}</span>
          <div class="flex gap-1">
            <button onclick="clPage = Math.max(1, clPage - 1); router.rerenderCurrentScreen();"
              class="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg text-xs font-medium ${clPage === 1 ? 'text-neutral-300 cursor-not-allowed' : 'text-neutral-700 hover:bg-neutral-100'}"><i data-lucide="chevron-left" class="w-3.5 h-3.5"></i>Prev</button>
            ${clPaginationButtons(totalPages)}
            <button onclick="clPage = Math.min(${totalPages}, clPage + 1); router.rerenderCurrentScreen();"
              class="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg text-xs font-medium ${clPage === totalPages ? 'text-neutral-300 cursor-not-allowed' : 'text-neutral-700 hover:bg-neutral-100'}">Next<i data-lucide="chevron-right" class="w-3.5 h-3.5"></i></button>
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

function clToggleFilters() {
  clFiltersOpen = !clFiltersOpen;
  document.getElementById("cl-filter-body")?.classList.toggle("hidden", !clFiltersOpen);
  document.getElementById("cl-filter-chevron")?.classList.toggle("rotate-180", clFiltersOpen);
  document.querySelector('[aria-controls="cl-filter-body"]')?.setAttribute("aria-expanded", String(clFiltersOpen));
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
        class="h-8 min-w-[2rem] px-2 rounded-lg text-xs font-semibold ${p === clPage ? 'bg-primary-600 text-white' : 'text-neutral-700 hover:bg-neutral-100'}">${p}</button>`)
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
      class="h-8 min-w-[2rem] px-2 rounded-lg text-xs font-semibold ${p === clPage ? 'bg-primary-600 text-white' : 'text-neutral-700 hover:bg-neutral-100'}">${p}</button>`;
    prev = p;
  });
  return html;
}
