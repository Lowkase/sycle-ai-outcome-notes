// Patient Comms Prototype — Inbox Screen

// ─── Inbox state (not persisted — UI-only) ──────────────────────────────────────
let inboxSearch = "";
let inboxFilter = "all";
let inboxSort = "newest";
let selectedThreads = new Set();
let inboxStickyThreadIds = new Set();

// Resets inbox to All: clears sticky threads, forces re-render even if hash hasn't changed
function resetInboxAll() {
  inboxStickyThreadIds.clear();
  inboxFilter = 'all';
  const currentRoute = router.getCurrentRoute();
  const alreadyOnInboxList = currentRoute === 'inbox' &&
    (location.hash === '#inbox?filter=all' || location.hash === '#inbox');
  if (alreadyOnInboxList) {
    router.rerenderCurrentScreen();
  } else {
    router.navigateTo('inbox', { filter: 'all' });
  }
}

// Clear sticky threads when navigating back to inbox from outside, or when All filter is explicitly selected
window.addEventListener("hashchange", function(e) {
  const getHashPath = url => (url.split("#")[1] || "").split("?")[0];
  const getHashQuery = url => (url.split("#")[1] || "").split("?")[1] || "";
  const newPath = getHashPath(e.newURL);
  const oldPath = getHashPath(e.oldURL);
  const newFilter = new URLSearchParams(getHashQuery(e.newURL)).get("filter");
  const newIsInboxList = newPath === "inbox";
  const oldWasOutsideInbox = !oldPath.startsWith("inbox");
  if (newIsInboxList && (oldWasOutsideInbox || newFilter === "all")) {
    inboxStickyThreadIds.clear();
  }
});

function buildThreadRow(thread, activeThreadId) {
  const patient = getPatientById(thread.patientId);
  const lastMsg = getLatestMessageForThread(thread.id);
  const isActive = thread.id === activeThreadId;
  const preview = lastMsg ? (lastMsg.body.length > 45 ? lastMsg.body.slice(0, 45) + '…' : lastMsg.body) : '';
  const time = lastMsg ? formatTimestamp(lastMsg.timestamp) : '';
  const isChecked = selectedThreads.has(thread.id);
  return `
    <div data-thread-id='${thread.id}' class='relative flex items-start gap-2 px-3 py-3 border-b border-neutral-100 transition-colors ${isActive ? 'bg-primary-50 hover:bg-primary-100 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r-full before:bg-primary-600' : 'hover:bg-neutral-50'}'>
      <input type='checkbox' ${isChecked ? 'checked' : ''}
        onclick='event.stopPropagation(); toggleThreadSelection("${thread.id}");'
        class='mt-1 w-3.5 h-3.5 rounded border-neutral-300 shrink-0 cursor-pointer'>
      <button onclick='event.stopPropagation(); toggleThreadStar("${thread.id}")' class='mt-0.5 p-0.5 rounded-md shrink-0 hover:bg-neutral-200' title='Star'>
        <i data-lucide='star' class='w-3.5 h-3.5 ${thread.starred ? 'text-amber-400 fill-amber-400' : 'text-neutral-300'}'></i>
      </button>
      <div onclick='navigateToThreadWithControllerUpdate("${thread.id}")' class='flex items-start gap-2 flex-1 cursor-pointer min-w-0'>
        <div class='flex-1 min-w-0'>
          <div class='flex items-center gap-1.5 min-w-0'>
            ${thread.unread ? "<span class='w-2 h-2 rounded-full bg-primary-500 shrink-0'></span>" : ''}
            <span class='text-sm ${thread.unread ? 'font-semibold text-ink' : 'font-medium text-neutral-700'} truncate'>${patient.firstName} ${patient.lastName}</span>
          </div>
          <div class='text-xs ${thread.unread ? 'text-neutral-600' : 'text-neutral-500'} truncate mt-0.5'>${preview}</div>
          <div class='text-[11px] text-neutral-400 mt-1'>${time}</div>
        </div>
        <div class='flex flex-col items-center gap-1 shrink-0 pt-1'>
          ${!thread.unread && !isActive
            ? `<button onclick="event.stopPropagation(); markThreadUnread('${thread.id}')" class="p-0.5 rounded-md hover:bg-neutral-200" title="Mark as unread"><i data-lucide="mail" class="w-3.5 h-3.5 text-neutral-300 hover:text-neutral-500"></i></button>`
            : ''
          }
          ${isThreadFailed(thread) ? '<i data-lucide="circle-alert" class="w-3.5 h-3.5 text-red-500"></i>' : ''}
        </div>
      </div>
    </div>
  `;
}

function buildThreadRows(threads, activeThreadId) {
  return threads.map(t => buildThreadRow(t, activeThreadId)).join('');
}

function renderThreadList(container, params) {
  // Read filter from URL params or use current
  if (params.filter) inboxFilter = params.filter;

  const threads = getThreadsForDisplay(inboxFilter);
  const activeThreadId = params.threadId || null;

  // Apply search filter + sort
  const filtered = threads.filter(t => {
    if (!inboxSearch) return true;
    const patient = getPatientById(t.patientId);
    const term = inboxSearch.toLowerCase();
    return (patient.firstName + " " + patient.lastName).toLowerCase().includes(term) ||
           patient.phone.includes(term);
  });
  const sorted = inboxSort === 'oldest' ? [...filtered].reverse() : filtered;

  return `
    <div class="w-80 border-r border-neutral-200 bg-white flex flex-col h-full shrink-0">
      <!-- Row 1: Title + action icons -->
      <div class="flex items-center justify-between px-4 h-14 border-b border-neutral-200 shrink-0">
        <span class="font-semibold text-ink text-base">Messages</span>
        <div class="flex items-center gap-1">
          <button onclick="openBlastModal()" class="btn-icon" title="Clinic Blast">
            <i data-lucide="radio" class="w-4 h-4"></i>
          </button>
          <button onclick="openNewMessageModal()" class="btn btn-primary btn-sm" title="New Message">
            <i data-lucide="square-pen" class="w-3.5 h-3.5"></i> New
          </button>
        </div>
      </div>
      <!-- Row 2: Search -->
      <div class="px-3 pt-3 pb-2">
        <div class="relative">
          <i data-lucide="search" class="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400"></i>
          <input id="inbox-search-input" type="text" placeholder="Search patient" value="${inboxSearch}"
            oninput="inboxSearch = this.value; document.getElementById('inbox-search-clear').classList.toggle('hidden', !this.value); updateThreadListOnly();"
            class="input pl-8 pr-8">
          <button id="inbox-search-clear" onclick="inboxSearch = ''; document.getElementById('inbox-search-input').value = ''; this.classList.add('hidden'); updateThreadListOnly();"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 ${inboxSearch ? '' : 'hidden'}">
            <i data-lucide="x-circle" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
      <!-- Row 3: Sort -->
      <div class="flex items-center justify-end px-3 pb-1.5">
        <button onclick="inboxSort = inboxSort === 'newest' ? 'oldest' : 'newest'; document.getElementById('inbox-sort-label').textContent = inboxSort === 'newest' ? 'Newest' : 'Oldest'; updateThreadListOnly();" class="flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-ink rounded-md px-1.5 py-1 hover:bg-neutral-100">
          <i data-lucide="arrow-up-down" class="w-3 h-3"></i>
          <span id="inbox-sort-label">${inboxSort === 'newest' ? 'Newest' : 'Oldest'}</span>
        </button>
      </div>
      <!-- Bulk toolbar (always visible) -->
      ${(function() {
        const allIds = sorted.map(t => `'${t.id}'`).join(',');
        const allSelected = sorted.length > 0 && sorted.every(t => selectedThreads.has(t.id));
        const hasSelection = selectedThreads.size > 0;
        if (hasSelection) {
          return `
            <div class="flex items-center gap-2 px-3 h-10 border-y border-neutral-200 bg-primary-50 shrink-0">
              <input type="checkbox" checked onclick="selectedThreads.clear(); router.rerenderCurrentScreen();"
                class="w-3.5 h-3.5 rounded border-neutral-300 cursor-pointer shrink-0">
              <span class="text-xs font-medium text-primary-700">${selectedThreads.size} selected</span>
              <div class="ml-auto flex items-center gap-0.5">
                ${inboxFilter === 'archived'
                  ? `<button onclick="bulkUnarchive()" title="Unarchive" class="btn-icon"><i data-lucide="archive-restore" class="w-4 h-4"></i></button>`
                  : `<button onclick="bulkArchive()" title="Archive" class="btn-icon"><i data-lucide="archive" class="w-4 h-4"></i></button>`
                }
                <button onclick="bulkToggleStar()" title="Star / Unstar" class="btn-icon">
                  <i data-lucide="star" class="w-4 h-4"></i>
                </button>
                <button onclick="bulkMarkRead()" title="Mark as read" class="btn-icon">
                  <i data-lucide="mail-open" class="w-4 h-4"></i>
                </button>
                <button onclick="bulkMarkUnread()" title="Mark as unread" class="btn-icon">
                  <i data-lucide="mail" class="w-4 h-4"></i>
                </button>
                <button onclick="selectedThreads.clear(); router.rerenderCurrentScreen();" title="Clear selection" class="btn-icon">
                  <i data-lucide="x" class="w-4 h-4"></i>
                </button>
              </div>
            </div>`;
        } else {
          return `
            <div class="flex items-center gap-2 px-3 h-10 border-y border-neutral-200 shrink-0">
              <input type="checkbox" ${allSelected ? 'checked' : ''} onclick="[${allIds}].forEach(id => selectedThreads.add(id)); router.rerenderCurrentScreen();"
                class="w-3.5 h-3.5 rounded border-neutral-300 cursor-pointer" title="Select all">
              <span class="text-xs text-neutral-500">Select all</span>
            </div>`;
        }
      })()}
      <!-- Thread rows -->
      <div id="thread-list-rows" class="flex-1 overflow-auto">
        ${sorted.length === 0 ? '<p class="p-6 text-sm text-neutral-400 text-center">No threads found.</p>' : ''}
        ${buildThreadRows(sorted, activeThreadId)}
      </div>
    </div>
  `;
}

function updateThreadListOnly() {
  const container = document.getElementById("thread-list-rows");
  if (!container) { router.rerenderCurrentScreen(); return; }
  const threads = getThreadsForDisplay(inboxFilter);
  const activeThreadId = (router.getCurrentParams && router.getCurrentParams().threadId) || null;
  const filtered = threads.filter(t => {
    if (!inboxSearch) return true;
    const patient = getPatientById(t.patientId);
    const term = inboxSearch.toLowerCase();
    return (patient.firstName + " " + patient.lastName).toLowerCase().includes(term) ||
           patient.phone.includes(term);
  });
  const sorted = inboxSort === 'oldest' ? [...filtered].reverse() : filtered;
  container.innerHTML = (sorted.length === 0 ? '<p class="p-6 text-sm text-neutral-400 text-center">No threads found.</p>' : '') +
    buildThreadRows(sorted, activeThreadId);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

// ─── Message Drilldown ──────────────────────────────────────────────────────────

let threadSearch = "";

// Chat message filters (UI-only, reset on thread switch)
let chatFilterChannels = [];          // [] = all; ['sms'], ['email'], ['sms','email']
let chatFilterDatePreset = 'any';     // 'any' | '7d' | '30d' | '90d' | 'custom'
let chatFilterDateFrom = '';          // ISO date string (custom range only)
let chatFilterDateTo = '';            // ISO date string (custom range only)

// Pending values while dropdown is open (applied only on Apply click)
let chatFilterPending = {
  channels: [],
  datePreset: 'any',
  dateFrom: '',
  dateTo: ''
};

function updateThreadSearch(val, threadId) {
  threadSearch = val;
  const container = document.getElementById("chat-messages");
  if (!container) return;
  const messages = getMessagesForThread(threadId);
  container.innerHTML = buildChatHtml(messages, threadSearch);
  const clearBtn = document.getElementById("thread-search-clear");
  if (clearBtn) clearBtn.classList.toggle("hidden", !val);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function highlightMatch(text, term) {
  if (!term) return text;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.replace(new RegExp(`(${escaped})`, 'gi'), '<mark class="bg-amber-200 text-ink rounded px-0.5">$1</mark>');
}

function getChatFilterDateBounds() {
  if (chatFilterDatePreset === 'any') return null;
  if (chatFilterDatePreset === 'custom') {
    return {
      from: chatFilterDateFrom ? new Date(chatFilterDateFrom + 'T00:00:00') : null,
      to: chatFilterDateTo ? new Date(chatFilterDateTo + 'T23:59:59') : null
    };
  }
  const today = new Date(AppState.demoDate + 'T23:59:59');
  const days = chatFilterDatePreset === '7d' ? 7 : chatFilterDatePreset === '30d' ? 30 : 90;
  const from = new Date(today);
  from.setDate(from.getDate() - days);
  from.setHours(0, 0, 0, 0);
  return { from, to: today };
}

function buildChatHtml(messages, searchTerm) {
  let filtered = searchTerm
    ? messages.filter(m => m.body.toLowerCase().includes(searchTerm.toLowerCase()))
    : messages;

  // Apply channel filter
  if (chatFilterChannels.length > 0) {
    filtered = filtered.filter(m => chatFilterChannels.includes(m.channel));
  }

  // Apply date filter
  const dateBounds = getChatFilterDateBounds();
  if (dateBounds) {
    filtered = filtered.filter(m => {
      const ts = new Date(m.timestamp);
      if (dateBounds.from && ts < dateBounds.from) return false;
      if (dateBounds.to && ts > dateBounds.to) return false;
      return true;
    });
  }

  let lastDate = "";
  const rows = filtered.map(msg => {
    const msgDate = new Date(msg.timestamp).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
    let dateSep = "";
    if (msgDate !== lastDate) {
      lastDate = msgDate;
      dateSep = `<div class="flex items-center justify-center my-5"><span class="px-3 py-1 rounded-full bg-white border border-neutral-200 text-[11px] font-medium text-neutral-500">${msgDate}</span></div>`;
    }
    const isOutbound = msg.direction === "outbound";
    const isFailed = msg.status === "failed";
    const isStaffMessage = msg.messageEvent === "INDIVIDUAL_MESSAGE";
    const time = new Date(msg.timestamp).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const channelBadge = msg.channel === "sms"
      ? '<span class="bg-primary-50 text-primary-700 text-[10px] font-medium px-1.5 py-0.5 rounded-full">SMS</span>'
      : '<span class="bg-neutral-100 text-neutral-600 text-[10px] font-medium px-1.5 py-0.5 rounded-full">Email</span>';
    const statusIcon = msg.status === "delivered" ? "✓✓" : msg.status === "sent" ? "✓" : "❌";
    const staffLabel = msg.staffMember ? `<span class="text-[10px] text-neutral-400">— ${msg.staffMember}</span>` : "";
    const bodyHtml = highlightMatch(msg.body, searchTerm);
    const outboundBubbleClass = isFailed
      ? 'bg-red-50 border border-red-300 text-ink'
      : isStaffMessage
        ? 'bg-primary-600 text-white'
        : 'bg-primary-50 border border-primary-200 text-ink';
    const bubble = isOutbound ? `
      <div class="flex flex-col items-start max-w-[75%]">
        <div class="rounded-2xl rounded-bl-md px-4 py-2.5 text-sm leading-relaxed ${outboundBubbleClass}">${bodyHtml}</div>
        <div class="flex items-center gap-2 mt-1.5 ${isFailed ? 'w-full' : ''}">
          <span class="text-[10px] text-neutral-400">${time}</span>
          ${channelBadge}
          ${isFailed ? `
            <div class="ml-auto flex items-center gap-1.5">
              <span class="text-[10px] font-medium text-red-600">Failed to deliver</span>
              <button onclick="resendMessage('${msg.id}')" class="h-6 flex items-center gap-1 text-[11px] font-semibold text-red-600 border border-red-200 bg-white rounded-md px-2 hover:bg-red-50"><i data-lucide="rotate-cw" class="w-3 h-3"></i>Resend</button>
            </div>
          ` : `
            <span class="text-[10px] ${msg.status === 'delivered' ? 'text-primary-500' : 'text-neutral-400'}">${statusIcon}</span>
            ${staffLabel}
          `}
        </div>
      </div>
    ` : `
      <div class="flex flex-col items-end max-w-[75%] ml-auto">
        <div class="rounded-2xl rounded-br-md px-4 py-2.5 text-sm leading-relaxed bg-white border border-neutral-200 text-ink shadow-card">${bodyHtml}</div>
        <div class="flex items-center gap-2 mt-1.5">
          <span class="text-[10px] text-neutral-400">${time}</span>
          ${channelBadge}
        </div>
      </div>
    `;
    return dateSep + `<div class="mb-3">${bubble}</div>`;
  }).join("");
  const hasActiveFilters = chatFilterChannels.length > 0 || chatFilterDatePreset !== 'any';
  const emptyMsg = searchTerm
    ? `No messages match "${searchTerm}".`
    : hasActiveFilters
      ? 'No messages match the active filters.'
      : 'No messages.';
  return rows || `<p class="text-sm text-neutral-400 text-center mt-8">${emptyMsg}</p>`;
}

// ─── Chat Message Filters ────────────────────────────────────────────────────────

function buildChatFilterChipsHtml(threadId) {
  const chips = [];
  if (chatFilterChannels.includes('sms')) {
    chips.push(`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-700">SMS <button onclick="clearSingleChatFilter('sms','${threadId}')" class="hover:text-primary-900 leading-none">&times;</button></span>`);
  }
  if (chatFilterChannels.includes('email')) {
    chips.push(`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-700">Email <button onclick="clearSingleChatFilter('email','${threadId}')" class="hover:text-primary-900 leading-none">&times;</button></span>`);
  }
  if (chatFilterDatePreset !== 'any') {
    let label = '';
    if (chatFilterDatePreset === '7d') label = 'Last 7 days';
    else if (chatFilterDatePreset === '30d') label = 'Last 30 days';
    else if (chatFilterDatePreset === '90d') label = 'Last 90 days';
    else if (chatFilterDatePreset === 'custom') {
      const f = chatFilterDateFrom || '…';
      const t = chatFilterDateTo || '…';
      label = `${f} → ${t}`;
    }
    chips.push(`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-700">${label} <button onclick="clearSingleChatFilter('date','${threadId}')" class="hover:text-primary-900 leading-none">&times;</button></span>`);
  }
  if (chips.length === 0) return '';
  return `<div class="flex flex-wrap items-center gap-1.5 px-4 py-2 border-b border-neutral-200 bg-white">${chips.join('')}<button onclick="clearChatFilters('${threadId}')" class="ml-auto btn-tertiary btn btn-sm">Clear all</button></div>`;
}

function openChatFilterDropdown(threadId, triggerEl) {
  // Close if already open
  const existing = document.getElementById('chat-filter-dropdown');
  if (existing) { existing.remove(); return; }

  // Seed pending state from applied state
  chatFilterPending = {
    channels: [...chatFilterChannels],
    datePreset: chatFilterDatePreset,
    dateFrom: chatFilterDateFrom,
    dateTo: chatFilterDateTo
  };

  const rect = triggerEl.getBoundingClientRect();

  const dropdown = document.createElement('div');
  dropdown.id = 'chat-filter-dropdown';
  dropdown.className = 'fixed z-[500] bg-white border border-neutral-200 rounded-xl shadow-pop w-72';
  dropdown.style.top = (rect.bottom + 6) + 'px';
  dropdown.style.right = (window.innerWidth - rect.right) + 'px';

  dropdown.innerHTML = `
    <div class="px-4 pt-4 pb-3 border-b border-neutral-100">
      <p class="section-label mb-2.5">Message Type</p>
      <div class="flex flex-col gap-1.5">
        <label class="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
          <input type="checkbox" id="cf-ch-sms" ${chatFilterPending.channels.includes('sms') ? 'checked' : ''}
            onchange="chatFilterPending.channels = [...(document.getElementById('cf-ch-sms').checked ? ['sms'] : []), ...(document.getElementById('cf-ch-email').checked ? ['email'] : [])]"
            class="w-4 h-4 rounded border-neutral-300">
          SMS
        </label>
        <label class="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
          <input type="checkbox" id="cf-ch-email" ${chatFilterPending.channels.includes('email') ? 'checked' : ''}
            onchange="chatFilterPending.channels = [...(document.getElementById('cf-ch-sms').checked ? ['sms'] : []), ...(document.getElementById('cf-ch-email').checked ? ['email'] : [])]"
            class="w-4 h-4 rounded border-neutral-300">
          Email
        </label>
      </div>
    </div>
    <div class="px-4 pt-3 pb-3 border-b border-neutral-100">
      <p class="section-label mb-2.5">Date Range</p>
      <div class="flex flex-col gap-1.5">
        ${['any','7d','30d','90d','custom'].map(preset => {
          const labels = { any: 'Any time', '7d': 'Last 7 days', '30d': 'Last 30 days', '90d': 'Last 90 days', custom: 'Custom range…' };
          return `<label class="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
            <input type="radio" name="cf-date-preset" value="${preset}" ${chatFilterPending.datePreset === preset ? 'checked' : ''}
              onchange="chatFilterPending.datePreset = '${preset}'; document.getElementById('cf-custom-range').classList.toggle('hidden', '${preset}' !== 'custom')"
              class="w-4 h-4">
            ${labels[preset]}
          </label>`;
        }).join('')}
        <div id="cf-custom-range" class="${chatFilterPending.datePreset === 'custom' ? '' : 'hidden'} mt-1.5 flex flex-col gap-2">
          <div class="flex items-center gap-2">
            <label class="text-xs text-neutral-500 w-8 shrink-0">From</label>
            <input type="date" id="cf-date-from" value="${chatFilterPending.dateFrom}"
              oninput="chatFilterPending.dateFrom = this.value"
              class="input input-sm flex-1 px-2">
          </div>
          <div class="flex items-center gap-2">
            <label class="text-xs text-neutral-500 w-8 shrink-0">To</label>
            <input type="date" id="cf-date-to" value="${chatFilterPending.dateTo}"
              oninput="chatFilterPending.dateTo = this.value"
              class="input input-sm flex-1 px-2">
          </div>
        </div>
      </div>
    </div>
    <div class="flex items-center justify-between px-4 py-3">
      <button onclick="clearChatFilters('${threadId}')" class="btn btn-tertiary btn-sm">Clear all</button>
      <button onclick="applyChatFilters('${threadId}')" class="btn btn-primary btn-sm">Apply</button>
    </div>
  `;

  dropdown.addEventListener('click', function(e) { e.stopPropagation(); });
  document.body.appendChild(dropdown);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function applyChatFilters(threadId) {
  chatFilterChannels = [...chatFilterPending.channels];
  chatFilterDatePreset = chatFilterPending.datePreset;
  chatFilterDateFrom = chatFilterPending.dateFrom;
  chatFilterDateTo = chatFilterPending.dateTo;

  document.getElementById('chat-filter-dropdown')?.remove();

  const messages = getMessagesForThread(threadId);
  const chatEl = document.getElementById('chat-messages');
  if (chatEl) {
    chatEl.innerHTML = buildChatHtml(messages, threadSearch);
    if (typeof lucide !== "undefined") lucide.createIcons();
  }
  const chipsEl = document.getElementById('chat-filter-chips');
  if (chipsEl) {
    chipsEl.innerHTML = buildChatFilterChipsHtml(threadId);
  }
  // Update filter icon color
  const filterBtn = document.getElementById('chat-filter-btn');
  if (filterBtn) {
    const icon = filterBtn.querySelector('i[data-lucide]');
    const isActive = chatFilterChannels.length > 0 || chatFilterDatePreset !== 'any';
    if (icon) icon.className = `w-4 h-4 ${isActive ? 'text-primary-600' : 'text-neutral-500'}`;
    if (typeof lucide !== "undefined") lucide.createIcons();
  }
}

function clearChatFilters(threadId) {
  chatFilterPending = { channels: [], datePreset: 'any', dateFrom: '', dateTo: '' };
  chatFilterChannels = [];
  chatFilterDatePreset = 'any';
  chatFilterDateFrom = '';
  chatFilterDateTo = '';

  document.getElementById('chat-filter-dropdown')?.remove();

  const messages = getMessagesForThread(threadId);
  const chatEl = document.getElementById('chat-messages');
  if (chatEl) {
    chatEl.innerHTML = buildChatHtml(messages, threadSearch);
    if (typeof lucide !== "undefined") lucide.createIcons();
  }
  const chipsEl = document.getElementById('chat-filter-chips');
  if (chipsEl) chipsEl.innerHTML = '';

  const filterBtn = document.getElementById('chat-filter-btn');
  if (filterBtn) {
    const icon = filterBtn.querySelector('i[data-lucide]');
    if (icon) icon.className = 'w-4 h-4 text-neutral-500';
    if (typeof lucide !== "undefined") lucide.createIcons();
  }
}

function clearSingleChatFilter(type, threadId) {
  if (type === 'sms') {
    chatFilterChannels = chatFilterChannels.filter(c => c !== 'sms');
  } else if (type === 'email') {
    chatFilterChannels = chatFilterChannels.filter(c => c !== 'email');
  } else if (type === 'date') {
    chatFilterDatePreset = 'any';
    chatFilterDateFrom = '';
    chatFilterDateTo = '';
  }
  chatFilterPending = {
    channels: [...chatFilterChannels],
    datePreset: chatFilterDatePreset,
    dateFrom: chatFilterDateFrom,
    dateTo: chatFilterDateTo
  };

  const messages = getMessagesForThread(threadId);
  const chatEl = document.getElementById('chat-messages');
  if (chatEl) {
    chatEl.innerHTML = buildChatHtml(messages, threadSearch);
    if (typeof lucide !== "undefined") lucide.createIcons();
  }
  const chipsEl = document.getElementById('chat-filter-chips');
  if (chipsEl) chipsEl.innerHTML = buildChatFilterChipsHtml(threadId);

  const filterBtn = document.getElementById('chat-filter-btn');
  if (filterBtn) {
    const icon = filterBtn.querySelector('i[data-lucide]');
    const isActive = chatFilterChannels.length > 0 || chatFilterDatePreset !== 'any';
    if (icon) icon.className = `w-4 h-4 ${isActive ? 'text-primary-600' : 'text-neutral-500'}`;
    if (typeof lucide !== "undefined") lucide.createIcons();
  }
}

function renderDrilldown(threadId) {
  const thread = getThreadById(threadId);
  if (!thread) return '<div class="flex-1 flex items-center justify-center text-neutral-400">Thread not found</div>';

  const patient = getPatientById(thread.patientId);
  const messages = getMessagesForThread(threadId);
  const nextAppt = getNextAppointmentForPatient(patient.id);

  // Status badge helper
  function apptBadge(state) {
    const styles = {
      Confirmed:       ["pill-success", "check"],
      Completed:       ["pill-success", "circle-check"],
      "Not Confirmed": ["pill-warning", "clock"],
      Reschedule:      ["pill-warning", "calendar-clock"],
      Cancelled:       ["pill-danger",  "x"],
      "No-Show":       ["pill-danger",  "user-x"]
    };
    const [cls, icon] = styles[state] || ["pill-neutral", "circle-dashed"];
    return `<span class="pill ${cls}"><i data-lucide="${icon}" class="w-3 h-3"></i>${state}</span>`;
  }

  // Reset thread search and filters when opening a new thread
  threadSearch = "";
  chatFilterChannels = [];
  chatFilterDatePreset = 'any';
  chatFilterDateFrom = '';
  chatFilterDateTo = '';
  chatFilterPending = { channels: [], datePreset: 'any', dateFrom: '', dateTo: '' };

  const chatHtml = buildChatHtml(messages, threadSearch);

  // Consent advisory
  const smsConsent = patient.consent.sms && !patient.consent.carrierStop;
  const emailConsent = patient.consent.email;
  const consentHtml = `
    <div class="flex gap-3 text-xs">
      <span class="${smsConsent ? 'text-green-600' : 'text-red-500 font-medium'}">SMS: ${smsConsent ? '✅ Opted In' : '⚠️ Opted Out'}</span>
      <span class="${emailConsent ? 'text-green-600' : 'text-red-500 font-medium'}">Email: ${emailConsent ? '✅ Opted In' : '⚠️ Opted Out'}</span>
    </div>
  `;

  return `
    <!-- Center: Chat -->
    <div class="@container flex-1 flex flex-col h-full min-w-0 overflow-hidden">
      <!-- Header -->
      <div class="flex items-center justify-between gap-3 px-4 h-14 border-b border-neutral-200 bg-white shrink-0">
        <div class="flex items-center gap-3 min-w-[4rem] shrink">
          <div class="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-semibold shrink-0">${patient.firstName[0]}${patient.lastName[0]}</div>
          <span class="font-semibold text-base text-ink truncate">${patient.firstName} ${patient.lastName}</span>
        </div>
        <div class="flex items-center gap-1 min-w-0">
          <div class="relative min-w-0 shrink hidden @md:block">
            <i data-lucide="search" class="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400"></i>
            <input id="thread-search-input" type="text" placeholder="Search messages…" value="${threadSearch}"
              oninput="updateThreadSearch(this.value, '${threadId}')"
              class="input input-sm pl-8 pr-7 w-48 min-w-0 mr-1">
            <button id="thread-search-clear" onclick="updateThreadSearch('', '${threadId}'); document.getElementById('thread-search-input').value = '';" class="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 ${threadSearch ? '' : 'hidden'}">
              <i data-lucide="x" class="w-3 h-3"></i>
            </button>
          </div>
          <button id="chat-filter-btn" onclick="event.stopPropagation(); openChatFilterDropdown('${threadId}', this)" class="btn-icon relative shrink-0" title="Filter messages">
            <i data-lucide="list-filter" class="w-4 h-4 ${(chatFilterChannels.length > 0 || chatFilterDatePreset !== 'any') ? 'text-primary-600' : 'text-neutral-400'}"></i>
          </button>
          <button onclick="toggleThreadStar('${thread.id}')" class="btn-icon" title="Star">
            <i data-lucide="star" class="w-4 h-4 ${thread.starred ? 'text-amber-400 fill-amber-400' : ''}"></i>
          </button>
          <button onclick="toggleThreadArchive('${thread.id}')" class="btn-icon" title="${thread.archived ? 'Unarchive' : 'Archive'}">
            <i data-lucide="${thread.archived ? 'archive-restore' : 'archive'}" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
      <!-- Active filter chips -->
      <div id="chat-filter-chips" class="shrink-0">
        ${buildChatFilterChipsHtml(threadId)}
      </div>
      <!-- Messages -->
      <div id="chat-messages" class="flex-1 overflow-auto px-6 py-4 bg-neutral-50">
        ${chatHtml}
      </div>
      <!-- Compose -->
      <div class="border-t border-neutral-200 bg-white px-4 py-3 shrink-0">
        ${patient.consent.carrierStop && !patient.consent.email ? '<div class="flex items-center gap-2 text-xs text-red-700 font-medium mb-2.5 px-3 py-2 rounded-lg bg-red-50 border border-red-100"><i data-lucide="ban" class="w-3.5 h-3.5 shrink-0"></i>This patient has opted out via carrier STOP and has no email on file. No messages can be sent.</div>' : ''}
        ${patient.consent.carrierStop && patient.consent.email ? '<div class="flex items-center gap-2 text-xs text-amber-800 font-medium mb-2.5 px-3 py-2 rounded-lg bg-amber-50 border border-amber-100"><i data-lucide="triangle-alert" class="w-3.5 h-3.5 shrink-0"></i>SMS opted out via carrier STOP — message will be sent via Email.</div>' : ''}
        ${!patient.consent.sms && !patient.consent.carrierStop && patient.consent.email ? '<div class="flex items-center gap-2 text-xs text-primary-700 font-medium mb-2.5 px-3 py-2 rounded-lg bg-primary-50 border border-primary-100"><i data-lucide="mail" class="w-3.5 h-3.5 shrink-0"></i>This patient receives communications via Email only.</div>' : ''}
        <div class="flex gap-2">
          <div class="relative shrink-0">
            <button onclick="toggleTemplatedDropdown(event)" class="btn btn-secondary px-3" title="Templated responses"><i data-lucide="message-square-text" class="w-4 h-4 text-neutral-500"></i><span class="hidden 2xl:inline">Templates</span><i data-lucide="chevron-down" class="w-4 h-4 shrink-0 text-neutral-400"></i></button>
            <div id="templated-dropdown" class="hidden absolute bottom-full left-0 mb-1.5 w-72 menu z-50 max-h-60 overflow-auto">
              ${AppState.templatedResponses.map(tr => `
                <div onclick="insertTemplatedResponse('${tr.id}')" class="menu-item flex-col items-start gap-0.5">
                  <div class="font-medium text-ink">${tr.title}</div>
                  <div class="text-xs text-neutral-500 truncate w-full">${tr.body.slice(0, 50)}…</div>
                </div>
              `).join("")}
            </div>
          </div>
          <input id="compose-input" type="text" placeholder="Type a message..." 
            class="input flex-1 min-w-0"
            onkeydown="if(event.key==='Enter') sendMessage('${thread.id}', '${patient.id}')">
          <button onclick="sendMessage('${thread.id}', '${patient.id}')" class="btn btn-primary shrink-0">Send <i data-lucide="send-horizontal" class="w-4 h-4"></i></button>
        </div>
      </div>
    </div>
    <!-- Right: Patient Context -->
    <div class="w-80 border-l border-neutral-200 bg-white flex flex-col h-full shrink-0">
      <div class="flex items-center justify-between px-4 h-14 border-b border-neutral-200 bg-white shrink-0">
        <span class="font-semibold text-ink text-base">Patient</span>
      </div>
      <div class="flex-1 overflow-auto p-4">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-semibold shrink-0">${patient.firstName[0]}${patient.lastName[0]}</div>
        <div class="min-w-0">
          <button onclick="openPatientSummaryModal('${patient.id}')" class="group flex items-center gap-1.5 text-base font-semibold text-ink hover:text-primary-600">${patient.firstName} ${patient.lastName}<i data-lucide="external-link" class="w-3.5 h-3.5 text-neutral-400 group-hover:text-primary-600 shrink-0"></i></button>
          <div class="text-xs text-neutral-500 mt-0.5">${patient.phone}</div>
          <div class="text-xs text-neutral-500 truncate">${patient.email}</div>
        </div>
      </div>

      ${patient.tags && patient.tags.length ? `
      <div class="flex flex-wrap gap-1.5 mt-3">
        ${patient.tags.map((tag, i) => {
          return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-neutral-100 text-neutral-700 border border-neutral-200">${tag} <span class="opacity-50 cursor-default">&times;</span></span>`;
        }).join("")}
      </div>
      ` : ""}

      <div class="border-t border-neutral-200 mt-4"></div>

      <h3 class="section-label mt-4 mb-2">Last Appointment</h3>
      ${patient.lastAppointment ? `
        <div onclick="openLastAppointment('${patient.id}')" class="card-interactive">
          <div class="text-sm font-semibold text-ink">${formatDate(patient.lastAppointment.date)}</div>
          <div class="text-xs text-neutral-500 mt-0.5">${formatTime(patient.lastAppointment.time)} · ${patient.lastAppointment.provider}</div>
          <div class="text-xs text-neutral-500">${patient.lastAppointment.type}</div>
          <div class="mt-2">${apptBadge(patient.lastAppointment.state)}</div>
        </div>
      ` : '<p class="text-xs text-neutral-400">No previous appointments</p>'}

      ${nextAppt ? `
        <h3 class="section-label mt-5 mb-2">Next Appointment</h3>
        <div onclick="openApptSummaryModalForAppointment('${nextAppt.id}')" class="card-interactive">
          <div class="text-sm font-semibold text-ink">${formatDate(nextAppt.date)}</div>
          <div class="text-xs text-neutral-500 mt-0.5">${formatTime(nextAppt.time)} · ${nextAppt.provider}</div>
          <div class="text-xs text-neutral-500">${nextAppt.type}</div>
          <div class="mt-2">${apptBadge(nextAppt.state)}</div>
        </div>
      ` : '<p class="text-xs text-neutral-400 mt-4">No upcoming appointments</p>'}

      <button onclick="showCreateAppointmentStub('${patient.firstName} ${patient.lastName}')" class="mt-4 w-full btn btn-secondary"><i data-lucide="calendar-plus" class="w-4 h-4 text-neutral-500"></i>Create New Appointment</button>

      <div class="border-t border-neutral-200 mt-5"></div>

      <h3 class="section-label mt-4 mb-2">Consent</h3>
      <div class="divide-y divide-neutral-100 text-xs">
        ${[
          ["SMS",         "sms",         patient.consent.sms,         patient.consent.carrierStop],
          ["Email",       "email",       patient.consent.email,       false],
          ["Appointment", "appointment", patient.consent.appointment, false],
          ["Marketing",   "marketing",   patient.consent.marketing,   false],
        ].map(([label, key, value, isLocked]) => `
          <div class="flex items-center justify-between py-1.5">
            <span class="text-sm text-neutral-700">${label}</span>
            ${isLocked ? `
              <div class="flex items-center gap-1">
                <span class="pill pill-neutral"><i data-lucide="lock" class="w-3 h-3 text-red-500"></i>${value ? 'On' : 'Off'}</span>
              </div>
            ` : `
              <div class="flex items-center p-0.5 rounded-lg bg-neutral-100">
                <button onclick="togglePatientConsent('${patient.id}', '${key}', true)" class="px-2.5 py-0.5 rounded-md text-xs font-medium ${value ? 'bg-primary-600 text-white shadow-sm' : 'text-neutral-500 hover:text-ink'}">On</button>
                <button onclick="togglePatientConsent('${patient.id}', '${key}', false)" class="px-2.5 py-0.5 rounded-md text-xs font-medium ${!value ? 'bg-white text-red-600 shadow-sm' : 'text-neutral-500 hover:text-ink'}">Off</button>
              </div>
            `}
          </div>
        `).join("")}
        ${patient.consent.carrierStop ? '<div class="mt-2 flex items-start gap-2 p-2.5 bg-red-50 border border-red-100 rounded-lg text-red-700 text-xs font-medium"><i data-lucide="lock" class="w-3.5 h-3.5 shrink-0 mt-px"></i>Carrier STOP active — SMS locked until patient texts START.</div>' : ''}
      </div>

      </div>
    </div>
  `;
}

// ─── Appointment Stub Modals ────────────────────────────────────────────────────

function findLastAppointmentId(patientId, lastApptData) {
  const appts = getAppointmentsForPatient(patientId);
  
  // Try exact match first (if lastApptData exists)
  if (lastApptData) {
    const exactMatch = appts.find(a => 
      a.date === lastApptData.date && 
      a.time === lastApptData.time
    );
    if (exactMatch) return exactMatch.id;
  }
  
  // Fall back to most recent completed appointment
  const completedAppts = appts
    .filter(a => a.state === "Completed")
    .sort((a, b) => {
      const dateA = new Date(a.date + "T" + a.time);
      const dateB = new Date(b.date + "T" + b.time);
      return dateB - dateA; // Most recent first
    });
  
  return completedAppts.length > 0 ? completedAppts[0].id : null;
}

function openLastAppointment(patientId) {
  const patient = getPatientById(patientId);
  if (!patient || !patient.lastAppointment) {
    showToast("No last appointment found.", "error");
    return;
  }
  
  const appointmentId = findLastAppointmentId(patientId, patient.lastAppointment);
  if (!appointmentId) {
    showToast("Could not find appointment details.", "error");
    return;
  }
  
  // Check if function exists (from dashboard.js)
  if (typeof openApptSummaryModalForAppointment === 'function') {
    openApptSummaryModalForAppointment(appointmentId);
  } else {
    // Fallback: navigate to dashboard and open modal there
    showToast("Opening appointment details...", "info");
    router.navigateTo('dashboard');
    setTimeout(() => {
      if (typeof openApptSummaryModalForAppointment === 'function') {
        openApptSummaryModalForAppointment(appointmentId);
      }
    }, 100);
  }
}

function showLastApptStub(patientName, status) {
  const modal = document.createElement("div");
  modal.id = "last-appt-stub-modal";
  modal.className = "fixed inset-0 bg-neutral-900/40 backdrop-blur-[2px] flex items-center justify-center z-[200]";
  modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-pop p-6 w-[420px] flex flex-col gap-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-ink">Last Appointment</h2>
        <button onclick="document.getElementById('last-appt-stub-modal').remove()" class="btn-icon -mr-2"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      <div class="flex gap-3 bg-primary-50 border border-primary-100 rounded-xl px-4 py-3 text-sm text-primary-900"><i data-lucide="info" class="w-4 h-4 shrink-0 mt-0.5 text-primary-600"></i><div>
        In the full product, clicking on this will navigate the user to the <strong>Appointment Summary</strong> popup for <strong>${patientName}'s</strong> last appointment marked as <strong>${status}</strong>.
      </div></div>
      <div class="flex justify-end">
        <button onclick="document.getElementById('last-appt-stub-modal').remove()" class="btn btn-secondary">Close</button>
      </div>
    </div>
  `;
  document.getElementById("last-appt-stub-modal")?.remove();
  document.body.appendChild(modal);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function showNextApptStub(patientName) {
  const modal = document.createElement("div");
  modal.id = "next-appt-stub-modal";
  modal.className = "fixed inset-0 bg-neutral-900/40 backdrop-blur-[2px] flex items-center justify-center z-[200]";
  modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-pop p-6 w-[420px] flex flex-col gap-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-ink">Next Appointment</h2>
        <button onclick="document.getElementById('next-appt-stub-modal').remove()" class="btn-icon -mr-2"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      <div class="flex gap-3 bg-primary-50 border border-primary-100 rounded-xl px-4 py-3 text-sm text-primary-900"><i data-lucide="info" class="w-4 h-4 shrink-0 mt-0.5 text-primary-600"></i><div>
        In the full product, clicking this will navigate the user to the <strong>Appointment Summary</strong> popup. The user can reschedule or cancel/delete the appointment by changing its status.
      </div></div>
      <div class="flex justify-end">
        <button onclick="document.getElementById('next-appt-stub-modal').remove()" class="btn btn-secondary">Close</button>
      </div>
    </div>
  `;
  document.getElementById("next-appt-stub-modal")?.remove();
  document.body.appendChild(modal);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

// ─── Create Appointment Stub Modal ─────────────────────────────────────────────

function showCreateAppointmentStub(patientName) {
  const existing = document.getElementById("create-appt-stub-modal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "create-appt-stub-modal";
  modal.className = "fixed inset-0 bg-neutral-900/40 backdrop-blur-[2px] flex items-center justify-center z-[200]";
  modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-pop p-6 w-[420px] flex flex-col gap-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-ink">Create New Appointment</h2>
        <button onclick="document.getElementById('create-appt-stub-modal').remove()" class="btn-icon -mr-2">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div class="flex gap-3 bg-primary-50 border border-primary-100 rounded-xl px-4 py-3 text-sm text-primary-900"><i data-lucide="info" class="w-4 h-4 shrink-0 mt-0.5 text-primary-600"></i><div>
        In the full product, selecting <strong>Create New Appointment</strong> for <strong>${patientName}</strong> navigates the user to the <strong>Schedule New Appointment</strong> popup to schedule an appointment.
      </div></div>
      <div class="flex justify-end">
        <button onclick="document.getElementById('create-appt-stub-modal').remove()" class="btn btn-secondary">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

// ─── Inbox actions ──────────────────────────────────────────────────────────────

function toggleThreadStar(threadId) {
  const thread = getThreadById(threadId);
  if (thread) {
    thread.starred = !thread.starred;
    commitChange();
  }
}

function toggleThreadArchive(threadId) {
  const thread = getThreadById(threadId);
  if (!thread) return;
  thread.archived = !thread.archived;
  persistState();
  const remaining = getThreadsForDisplay(inboxFilter);
  if (remaining.length > 0) {
    router.navigateTo('inbox/thread/' + remaining[0].id);
  } else {
    router.navigateTo('inbox', { filter: inboxFilter });
  }
}

function markThreadUnread(threadId) {
  const thread = getThreadById(threadId);
  if (thread) {
    thread.unread = true;
    commitChange();
  }
}

function resendMessage(messageId) {
  const msg = AppState.messages.find(m => m.id === messageId);
  if (msg) {
    msg.status = "delivered";
    commitChange();
    if (typeof refreshControllerContent === "function") refreshControllerContent();
    showToast("Message resent successfully.", "success");
  }
}

function sendMessage(threadId, patientId) {
  const input = document.getElementById("compose-input");
  if (!input || !input.value.trim()) return;

  const patient = getPatientById(patientId);
  const canSendSms = patient.consent.sms && !patient.consent.carrierStop;
  const canSendEmail = patient.consent.email;
  if (!canSendSms && !canSendEmail) return;

  const channel = canSendSms ? "sms" : "email";
  const body = channel === "sms"
    ? input.value.trim() + " Reply STOP to opt out."
    : input.value.trim();

  const newMsg = {
    id: generateId("m"),
    threadId: threadId,
    appointmentId: null,
    direction: "outbound",
    channel: channel,
    messageEvent: "INDIVIDUAL_MESSAGE",
    body: body,
    status: "delivered",
    timestamp: new Date().toISOString(),
    staffMember: "Staff User"
  };

  AppState.messages.push(newMsg);

  // Mark thread as read
  const thread = getThreadById(threadId);
  if (thread) thread.unread = false;

  commitChange();
}

function toggleTemplatedDropdown(event) {
  if (event) event.stopPropagation();
  const dd = document.getElementById("templated-dropdown");
  if (dd) dd.classList.toggle("hidden");
}

function insertTemplatedResponse(responseId) {
  const resp = AppState.templatedResponses.find(r => r.id === responseId);
  const input = document.getElementById("compose-input");
  if (resp && input) {
    input.value = resp.body;
    input.focus();
  }
  toggleTemplatedDropdown();
}

// ─── Bulk actions ───────────────────────────────────────────────────────────────

function toggleThreadSelection(threadId) {
  if (selectedThreads.has(threadId)) {
    selectedThreads.delete(threadId);
  } else {
    selectedThreads.add(threadId);
  }
  router.rerenderCurrentScreen();
}

function bulkArchive() {
  selectedThreads.forEach(id => {
    const thread = getThreadById(id);
    if (thread) thread.archived = true;
  });
  selectedThreads.clear();
  commitChange();
}

function bulkMarkRead() {
  selectedThreads.forEach(id => {
    const thread = getThreadById(id);
    if (thread) thread.unread = false;
  });
  selectedThreads.clear();
  commitChange();
}

function bulkUnarchive() {
  selectedThreads.forEach(id => {
    const thread = getThreadById(id);
    if (thread) thread.archived = false;
  });
  selectedThreads.clear();
  commitChange();
}

function bulkMarkUnread() {
  selectedThreads.forEach(id => {
    const thread = getThreadById(id);
    if (thread) thread.unread = true;
  });
  selectedThreads.clear();
  commitChange();
}

function bulkToggleStar() {
  const allStarred = [...selectedThreads].every(id => {
    const t = getThreadById(id); return t && t.starred;
  });
  selectedThreads.forEach(id => {
    const thread = getThreadById(id);
    if (thread) thread.starred = !allStarred;
  });
  selectedThreads.clear();
  commitChange();
}

// ─── New Message Modal ──────────────────────────────────────────────────────────

function openNewMessageModal() {
  const modal = document.createElement("div");
  modal.id = "new-message-modal";
  modal.className = "fixed inset-0 bg-neutral-900/40 backdrop-blur-[2px] flex items-center justify-center z-[200]";
  modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-pop w-[520px] max-h-[80vh] flex flex-col">
      <div class="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
        <h2 class="text-lg font-semibold text-ink">New Message</h2>
        <button onclick="document.getElementById('new-message-modal').remove()" class="btn-icon -mr-2"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      <div class="px-6 py-4 flex-1 overflow-auto">
        <label class="block text-sm font-medium text-ink mb-1.5">Patient</label>
        <input id="nm-patient-search" type="text" placeholder="Search by name..." oninput="filterNewMessagePatients()"
          class="input mb-1">
        <div id="nm-patient-results" class="max-h-40 overflow-auto menu mb-3 hidden"></div>
        <div id="nm-selected-patient" class="hidden mb-4 p-3 bg-primary-50 rounded-xl border border-primary-100"></div>
        <div id="nm-channel-section" class="mb-4 opacity-40 pointer-events-none">
          <label class="block text-sm font-medium text-ink mb-1.5">Message Type</label>
          <div class="flex gap-4">
            <label class="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
              <input type="checkbox" id="nm-ch-sms" onchange="toggleNmChannel('sms')" disabled
                class="w-4 h-4 rounded border-neutral-300">
              SMS
            </label>
            <label class="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
              <input type="checkbox" id="nm-ch-email" onchange="toggleNmChannel('email')" disabled
                class="w-4 h-4 rounded border-neutral-300">
              Email
            </label>
          </div>
          <div id="nm-channel-warning" class="hidden mt-1.5 text-xs font-medium text-red-600"></div>
        </div>
        <label class="block text-sm font-medium text-ink mb-1.5">Message</label>
        <div class="flex gap-2 mb-2">
          <div class="relative">
            <button onclick="toggleNmTemplated(event)" class="btn btn-secondary"><i data-lucide="message-square-text" class="w-4 h-4 text-neutral-500"></i>Templates <i data-lucide="chevron-down" class="w-4 h-4 shrink-0 text-neutral-400"></i></button>
            <div id="nm-templated-dropdown" class="hidden absolute top-full left-0 mt-1.5 w-72 menu z-50 max-h-64 overflow-auto">
              ${AppState.templatedResponses.map(tr => `
                <div onclick="insertNmTemplated('${tr.id}')" class="menu-item">
                  <div class="font-medium text-ink">${tr.title}</div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
        <textarea id="nm-body" rows="3" placeholder="Type a message..."
          oninput="validateNewMessageForm()"
          class="input h-auto py-2 leading-relaxed"></textarea>
      </div>
      <div class="px-6 py-4 border-t border-neutral-200 bg-neutral-50 rounded-b-2xl flex justify-end gap-2">
        <button onclick="document.getElementById('new-message-modal').remove()" class="btn btn-secondary">Cancel</button>
        <button id="nm-send-btn" onclick="sendNewMessage()" disabled class="btn btn-primary disabled:pointer-events-none">Send</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

let nmSelectedPatientId = null;
let nmSelectedChannels = { sms: false, email: false };

function filterNewMessagePatients() {
  const input = document.getElementById("nm-patient-search");
  const results = document.getElementById("nm-patient-results");
  if (!input || !results) return;
  const term = input.value.toLowerCase();
  if (!term) { results.classList.add("hidden"); return; }

  const matches = AppState.patients.filter(p =>
    (p.firstName + " " + p.lastName).toLowerCase().includes(term)
  ).slice(0, 5);

  if (matches.length === 0) { results.classList.add("hidden"); return; }

  results.classList.remove("hidden");
  results.innerHTML = matches.map(p => {
    const sms = p.consent.sms && !p.consent.carrierStop;
    const email = p.consent.email;
    return `
      <div onclick="selectNmPatient('${p.id}')" class="menu-item justify-between">
        <span class="text-sm text-ink">${p.firstName} ${p.lastName}</span>
        <span class="text-xs text-neutral-400">${p.phone}</span>
      </div>
    `;
  }).join("");
}

function selectNmPatient(patientId) {
  nmSelectedPatientId = patientId;
  const patient = getPatientById(patientId);
  const results = document.getElementById("nm-patient-results");
  const selected = document.getElementById("nm-selected-patient");
  const searchInput = document.getElementById("nm-patient-search");
  if (results) results.classList.add("hidden");
  if (searchInput) searchInput.value = "";

  const sms = patient.consent.sms && !patient.consent.carrierStop;
  const email = patient.consent.email;

  if (selected) {
    selected.classList.remove("hidden");
    selected.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="text-sm font-semibold text-ink">${patient.firstName} ${patient.lastName}</span>
        <button onclick="nmDeselectPatient()" class="btn-icon w-6 h-6 -mr-1"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
      </div>
      <div class="text-xs text-neutral-500 mt-0.5">${patient.phone} · ${patient.email}</div>
      <div class="flex flex-wrap gap-1.5 mt-2">
        <span class="pill ${sms ? 'pill-success' : 'pill-danger'}"><i data-lucide="${sms ? 'check' : 'ban'}" class="w-3 h-3"></i>SMS ${sms ? 'opted in' : 'opted out'}</span>
        <span class="pill ${email ? 'pill-success' : 'pill-danger'}"><i data-lucide="${email ? 'check' : 'ban'}" class="w-3 h-3"></i>Email ${email ? 'opted in' : 'opted out'}</span>
        ${patient.consent.carrierStop ? '<span class="pill pill-danger"><i data-lucide="lock" class="w-3 h-3"></i>Carrier STOP</span>' : ''}
      </div>
    `;
  }
  nmApplyChannelPresets(sms, email);
  validateNewMessageForm();
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function nmDeselectPatient() {
  nmSelectedPatientId = null;
  nmSelectedChannels = { sms: false, email: false };
  const selected = document.getElementById("nm-selected-patient");
  if (selected) selected.classList.add("hidden");
  const section = document.getElementById("nm-channel-section");
  if (section) {
    section.classList.add("opacity-40", "pointer-events-none");
    ["nm-ch-sms", "nm-ch-email"].forEach(id => {
      const cb = document.getElementById(id);
      if (cb) { cb.checked = false; cb.disabled = true; }
    });
    const warn = document.getElementById("nm-channel-warning");
    if (warn) { warn.textContent = ""; warn.classList.add("hidden"); }
  }
  validateNewMessageForm();
}

function nmApplyChannelPresets(canSms, canEmail) {
  const section = document.getElementById("nm-channel-section");
  if (!section) return;
  section.classList.remove("opacity-40", "pointer-events-none");

  nmSelectedChannels.sms = canSms;
  nmSelectedChannels.email = canEmail;

  const smsCb = document.getElementById("nm-ch-sms");
  const emailCb = document.getElementById("nm-ch-email");
  const warn = document.getElementById("nm-channel-warning");

  if (smsCb) { smsCb.checked = canSms; smsCb.disabled = !canSms; }
  if (emailCb) { emailCb.checked = canEmail; emailCb.disabled = !canEmail; }

  if (warn) {
    if (!canSms && !canEmail) {
      warn.textContent = "This patient cannot receive any messages.";
      warn.classList.remove("hidden");
    } else {
      warn.textContent = "";
      warn.classList.add("hidden");
    }
  }
}

function toggleNmChannel(ch) {
  const cb = document.getElementById("nm-ch-" + ch);
  if (cb) nmSelectedChannels[ch] = cb.checked;
  validateNewMessageForm();
}

function validateNewMessageForm() {
  const btn = document.getElementById("nm-send-btn");
  if (!btn) return;
  const hasPatient = !!nmSelectedPatientId;
  const body = document.getElementById("nm-body");
  const hasMessage = body && body.value.trim().length > 0;
  const hasChannel = nmSelectedChannels.sms || nmSelectedChannels.email;
  btn.disabled = !(hasPatient && hasMessage && hasChannel);
}

function toggleNmTemplated(event) {
  if (event) event.stopPropagation();
  const dd = document.getElementById("nm-templated-dropdown");
  if (dd) dd.classList.toggle("hidden");
}

document.addEventListener("click", function(e) {
  const dd1 = document.getElementById("templated-dropdown");
  const dd2 = document.getElementById("nm-templated-dropdown");
  if (dd1) dd1.classList.add("hidden");
  if (dd2) dd2.classList.add("hidden");

  // Close chat filter dropdown when clicking outside it or the trigger button
  const filterDropdown = document.getElementById("chat-filter-dropdown");
  if (filterDropdown) {
    const filterBtn = document.getElementById("chat-filter-btn");
    if (!filterDropdown.contains(e.target) && !(filterBtn && filterBtn.contains(e.target))) {
      filterDropdown.remove();
    }
  }
});

function insertNmTemplated(responseId) {
  const resp = AppState.templatedResponses.find(r => r.id === responseId);
  const textarea = document.getElementById("nm-body");
  if (resp && textarea) { textarea.value = resp.body; textarea.focus(); }
  toggleNmTemplated();
  validateNewMessageForm();
}

function sendNewMessage() {
  if (!nmSelectedPatientId) { showToast("Please select a patient.", "error"); return; }
  const textarea = document.getElementById("nm-body");
  if (!textarea || !textarea.value.trim()) { showToast("Please enter a message.", "error"); return; }

  const patient = getPatientById(nmSelectedPatientId);
  const thread = getThreadForPatient(nmSelectedPatientId);
  if (!thread) return;

  const channels = [];
  if (nmSelectedChannels.sms) channels.push("sms");
  if (nmSelectedChannels.email) channels.push("email");
  if (channels.length === 0) { showToast("Please select a message type.", "error"); return; }

  const bodyText = textarea.value.trim();
  const now = new Date().toISOString();

  channels.forEach(ch => {
    const body = ch === "sms" ? bodyText + " Reply STOP to opt out." : bodyText;
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: null,
      direction: "outbound",
      channel: ch,
      messageEvent: "INDIVIDUAL_MESSAGE",
      body: body,
      status: "delivered",
      timestamp: now,
      staffMember: "Staff User"
    });
  });
  thread.unread = false;

  document.getElementById("new-message-modal").remove();
  nmSelectedPatientId = null;
  nmSelectedChannels = { sms: false, email: false };
  commitChange();
  navigateToThreadWithControllerUpdate(thread.id);
  showToast("Message sent successfully.", "success");
}

// ─── Thread Navigation with Controller Auto-population ─────────────────────────────

function navigateToThreadWithControllerUpdate(threadId) {
  const savedScroll = document.getElementById("thread-list-rows")?.scrollTop ?? 0;
  router.navigateTo("inbox/thread/" + threadId);
  
  // Restore scroll position and trigger controller auto-population after navigation
  setTimeout(() => {
    const list = document.getElementById("thread-list-rows");
    if (list) {
      list.scrollTop = savedScroll;
      const activeRow = list.querySelector(`[data-thread-id="${threadId}"]`);
      if (activeRow) activeRow.scrollIntoView({ block: "nearest" });
    }
    if (typeof autoPopulateControllerFromThread === 'function') {
      autoPopulateControllerFromThread(threadId);
    }
  }, 50);
}

// ─── Clinic Blast Modal ─────────────────────────────────────────────────────────

function openBlastModal() {
  const modal = document.createElement("div");
  modal.id = "blast-modal";
  modal.className = "fixed inset-0 bg-neutral-900/40 backdrop-blur-[2px] flex items-center justify-center z-[200]";
  modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-pop w-[540px] max-h-[80vh] flex flex-col">
      <div class="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
        <h2 class="text-lg font-semibold text-ink">Clinic Blast</h2>
        <button onclick="document.getElementById('blast-modal').remove()" class="btn-icon -mr-2"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      <div class="px-6 py-4 flex-1 overflow-auto">
        <label class="block text-sm font-medium text-ink mb-1.5">Audience</label>
        <div class="flex flex-col gap-2 mb-5">
          <label class="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
            <input type="radio" name="blast-audience" value="all" onchange="setBlastAudience('all')" checked
              class="w-4 h-4">
            All
          </label>
          <div class="flex items-center gap-3">
            <label class="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
              <input type="radio" name="blast-audience" value="physician" onchange="setBlastAudience('physician')"
                class="w-4 h-4">
              Physician
            </label>
            <select id="blast-physician-select" onchange="setBlastPhysician(this.value)" disabled
              class="input flex-1 disabled:opacity-40 disabled:cursor-not-allowed disabled:bg-neutral-50">
              <option value="">Select a physician...</option>
              ${[...new Set(AppState.appointments.map(a => a.provider))].sort().map(p => `<option value="${p}">${p}</option>`).join("")}
            </select>
          </div>
        </div>
        <label class="block text-sm font-medium text-ink mb-1.5">Channel</label>
        <div class="flex gap-4 mb-5">
          <label class="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
            <input type="checkbox" id="blast-ch-sms" onchange="setBlastChannel()" checked
              class="w-4 h-4 rounded border-neutral-300">
            SMS
          </label>
          <label class="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
            <input type="checkbox" id="blast-ch-email" onchange="setBlastChannel()" checked
              class="w-4 h-4 rounded border-neutral-300">
            Email
          </label>
        </div>
        <div id="blast-audience" class="mb-5 px-3 py-2.5 bg-primary-50 border border-primary-100 rounded-lg text-sm text-primary-900"></div>
        <label class="block text-sm font-medium text-ink mb-1.5">Message Body</label>
        <textarea id="blast-body" rows="3" placeholder="Enter your blast message..."
          oninput="validateBlastForm()"
          class="input h-auto py-2 leading-relaxed"></textarea>
      </div>
      <div class="px-6 py-4 border-t border-neutral-200 bg-neutral-50 rounded-b-2xl flex justify-end gap-2">
        <button onclick="document.getElementById('blast-modal').remove()" class="btn btn-secondary">Cancel</button>
        <button id="blast-send-btn" onclick="sendBlast()" disabled class="btn btn-primary disabled:pointer-events-none">Send Blast</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  if (typeof lucide !== "undefined") lucide.createIcons();
  blastChannel = { sms: true, email: true };
  blastAudience = "all";
  blastPhysician = "";
  updateBlastAudience();
  validateBlastForm();
}

let blastChannel = { sms: true, email: true };
let blastAudience = "all";
let blastPhysician = "";
let blastPending = { bodyText: "", channels: [], count: 0 };

function setBlastChannel() {
  const smsCb = document.getElementById("blast-ch-sms");
  const emailCb = document.getElementById("blast-ch-email");
  blastChannel.sms = smsCb ? smsCb.checked : false;
  blastChannel.email = emailCb ? emailCb.checked : false;
  updateBlastAudience();
  validateBlastForm();
}

function setBlastAudience(val) {
  blastAudience = val;
  const sel = document.getElementById("blast-physician-select");
  if (sel) {
    sel.disabled = val !== "physician";
    if (val !== "physician") { sel.value = ""; blastPhysician = ""; }
  }
  updateBlastAudience();
  validateBlastForm();
}

function setBlastPhysician(val) {
  blastPhysician = val;
  updateBlastAudience();
  validateBlastForm();
}

function validateBlastForm() {
  const btn = document.getElementById("blast-send-btn");
  if (!btn) return;
  const hasChannel = blastChannel.sms || blastChannel.email;
  const body = document.getElementById("blast-body");
  const hasMessage = body && body.value.trim().length > 0;
  const hasAudience = blastAudience === "all" || (blastAudience === "physician" && !!blastPhysician);
  btn.disabled = !(hasChannel && hasMessage && hasAudience);
}

function getBlastAudience() {
  const demoDate = new Date(AppState.demoDate + "T00:00:00");
  return AppState.patients.filter(p => {
    if (blastAudience === "physician") {
      if (!blastPhysician) return false;
      const hasFutureAppt = AppState.appointments.some(a =>
        a.patientId === p.id &&
        a.provider === blastPhysician &&
        new Date(a.date + "T" + a.time) >= demoDate
      );
      if (!hasFutureAppt) return false;
    }
    const canSms = p.consent.sms && !p.consent.carrierStop;
    const canEmail = p.consent.email;
    if (blastChannel.sms && !blastChannel.email && !canSms) return false;
    if (blastChannel.email && !blastChannel.sms && !canEmail) return false;
    if (blastChannel.sms && blastChannel.email && !canSms && !canEmail) return false;
    return true;
  });
}

function updateBlastAudience() {
  const el = document.getElementById("blast-audience");
  if (!el) return;
  const audience = getBlastAudience();
  el.innerHTML = `<strong>${audience.length}</strong> patient${audience.length !== 1 ? 's' : ''} will receive this message.`;
}

function sendBlast() {
  const body = document.getElementById("blast-body");
  if (!body || !body.value.trim()) { showToast("Please enter a message.", "error"); return; }

  const audience = getBlastAudience();
  if (audience.length === 0) { showToast("No eligible patients for this blast.", "error"); return; }

  if (!blastChannel.sms && !blastChannel.email) { showToast("Please select at least one channel.", "error"); return; }

  const count = audience.length;
  const bodyText = body.value.trim();
  const channels = [blastChannel.sms && "sms", blastChannel.email && "email"].filter(Boolean);
  const channelLabel = channels.length === 2 ? "SMS and Email" : channels[0].toUpperCase();

  blastPending = { bodyText, channels, count };

  const confirmModal = document.createElement("div");
  confirmModal.id = "blast-confirm-modal";
  confirmModal.className = "fixed inset-0 bg-neutral-900/40 backdrop-blur-[2px] flex items-center justify-center z-[300]";
  confirmModal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-pop w-[440px] flex flex-col">
      <div class="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
        <h2 class="text-lg font-semibold text-ink">Confirm Blast</h2>
        <button onclick="document.getElementById('blast-confirm-modal').remove()" class="btn-icon -mr-2"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      <div class="px-6 py-5">
        <p class="text-sm text-neutral-700 leading-relaxed">You are about to send a <strong>${channelLabel}</strong> message to <strong>${count} patient${count !== 1 ? 's' : ''}</strong>. Would you like to continue?</p>
      </div>
      <div class="px-6 py-4 border-t border-neutral-200 bg-neutral-50 rounded-b-2xl flex justify-end gap-2">
        <button onclick="document.getElementById('blast-confirm-modal').remove()" class="btn btn-secondary">Cancel</button>
        <button onclick="confirmSendBlast()" class="btn btn-primary">Yes, Send Blast</button>
      </div>
    </div>
  `;
  document.body.appendChild(confirmModal);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function confirmSendBlast() {
  const { bodyText, channels, count } = blastPending;
  const audience = getBlastAudience();
  const now = new Date().toISOString();

  audience.forEach(patient => {
    const thread = getThreadForPatient(patient.id);
    if (!thread) return;
    channels.forEach(ch => {
      if (ch === "sms" && (!patient.consent.sms || patient.consent.carrierStop)) return;
      if (ch === "email" && !patient.consent.email) return;
      AppState.messages.push({
        id: generateId("m"),
        threadId: thread.id,
        appointmentId: null,
        direction: "outbound",
        channel: ch,
        messageEvent: "CLINIC_BLAST",
        body: bodyText,
        status: "delivered",
        timestamp: now,
        staffMember: null
      });
    });
  });

  document.getElementById("blast-confirm-modal")?.remove();
  document.getElementById("blast-modal")?.remove();
  commitChange();
  showToast(`Blast sent to ${count} patient${count !== 1 ? 's' : ''}.`, "success");
}

// ─── Screen registrations ───────────────────────────────────────────────────────

router.registerScreen("inbox", function (container, params) {
  container.innerHTML = `
    <div class="flex h-full -m-6" style="height: calc(100vh - 3.5rem);">
      ${renderThreadList(container, params)}
      <div class="flex-1 flex items-center justify-center text-neutral-500 text-sm">
        <div class="text-center">
          <div class="w-14 h-14 mx-auto mb-4 rounded-2xl bg-primary-100 flex items-center justify-center"><i data-lucide="messages-square" class="w-7 h-7 text-primary-600"></i></div>
          <p class="text-base font-semibold text-ink">No conversation selected</p>
          <p class="mt-1">Select a conversation to view messages</p>
        </div>
      </div>
    </div>
  `;
  if (typeof lucide !== "undefined") lucide.createIcons();
});

router.registerScreen("inbox/thread", function (container, params) {
  // Mark thread as read when opened; add to sticky set so it stays in unread group
  // until the user navigates away from inbox or clicks All
  const openedThread = getThreadById(params.threadId);
  if (openedThread && openedThread.unread) {
    openedThread.unread = false;
    inboxStickyThreadIds.add(openedThread.id);
    persistState();
  }

  container.innerHTML = `
    <div class="flex h-full -m-6" style="height: calc(100vh - 3.5rem);">
      ${renderThreadList(container, params)}
      ${renderDrilldown(params.threadId)}
    </div>
  `;
  if (typeof lucide !== "undefined") lucide.createIcons();

  // Auto-scroll chat to bottom
  setTimeout(() => {
    const chat = document.getElementById("chat-messages");
    if (chat) chat.scrollTop = chat.scrollHeight;
  }, 50);
});
