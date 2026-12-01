const statusBadge = document.getElementById('statusBadge');
const btnNow      = document.getElementById('btnNow');
const btnStop     = document.getElementById('btnStop');

// --- Sıra nömrəsi input (yadda saxlanır) ---
const rowInput = document.getElementById('rowInput');
rowInput.value = localStorage.getItem('selectedRow') || '5';
rowInput.addEventListener('change', () => {
  let val = parseInt(rowInput.value);
  if (isNaN(val) || val < 1) val = 1;
  if (val > 100) val = 100;
  rowInput.value = val;
  localStorage.setItem('selectedRow', val);
});

const filterMin = document.getElementById('filterMin');
const filterMax = document.getElementById('filterMax');
filterMin.value = localStorage.getItem('filterMin') || '';
filterMax.value = localStorage.getItem('filterMax') || '';
filterMin.addEventListener('change', () => localStorage.setItem('filterMin', filterMin.value));
filterMax.addEventListener('change', () => localStorage.setItem('filterMax', filterMax.value));

function getSelectedRow() { return parseInt(rowInput.value) || 5; }
function getFilterRange() {
  return {
    min: filterMin.value ? parseFloat(filterMin.value) : null,
    max: filterMax.value ? parseFloat(filterMax.value) : null
  };
}

// --- Status ---
function setUI(running) {
  if (running) {
    statusBadge.textContent = '🟢 Bot işləyir...';
    statusBadge.className = 'status-badge running';
    btnNow.disabled  = true;
    btnStop.disabled = false;
  } else {
    statusBadge.textContent = '⏸ Gözləmə rejimi';
    statusBadge.className = 'status-badge';
    btnNow.disabled  = false;
    btnStop.disabled = true;
  }
}

// --- Content script-ə mesaj göndər ---
function sendToContent(msg) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]) { alert('Aktiv tab tapılmadı!'); return; }
    chrome.tabs.sendMessage(tabs[0].id, msg, (response) => {
      if (chrome.runtime.lastError) {
        alert('Səhifəni yeniləyin (F5) və yenidən cəhd edin.\n\n' + chrome.runtime.lastError.message);
        return;
      }
      if (msg.type === 'START') setUI(true);
      if (msg.type === 'STOP')  setUI(false);
    });
  });
}

btnNow.addEventListener('click', () => {
  sendToContent({ type: 'START', row: getSelectedRow(), filterRange: getFilterRange() });
});

btnStop.addEventListener('click', () => {
  sendToContent({ type: 'STOP' });
  setUI(false);
});

// Popup açılanda status yoxla
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  if (!tabs[0]) return;
  chrome.tabs.sendMessage(tabs[0].id, { type: 'STATUS_REQ' }, (response) => {
    if (chrome.runtime.lastError) return;
    if (response && response.running) setUI(true);
  });
});
