// ============================================================
//  MƏNZIL AVTOMATİK SEÇİCİ - Content Script
// ============================================================

// --- VƏZİYYƏT ---
let isRunning = false;
let searchInterval = null;
let statusDiv = null;
let targetRow = 5;    // popup-dan gəlir
let filterRange = { min: null, max: null }; // ödəniş aralığı

function createStatusPanel() {} // ekranda panel yoxdur

function setStatus(msg) {
  console.log(`[Bot Status] ${msg}`);
}

function log(msg) {
  const time = new Date().toLocaleTimeString('az-AZ');
  console.log(`[Bot] ${time} → ${msg}`);
}

function clickAxtarButton() {
  // Əvvəlcə id ilə tap (daha etibarlı)
  const byId = document.querySelector('#search, button#search, input#search');
  if (byId) {
    byId.click();
    log('🔍 "Axtar" id ilə tapıldı və basıldı');
    return true;
  }

  // id yoxdursa mətn ilə axtar
  const buttons = document.querySelectorAll('button, input[type="button"], input[type="submit"]');
  for (const btn of buttons) {
    const text = (btn.textContent || btn.value || '').trim();
    if (text === 'Axtar' || text.includes('Axtar')) {
      btn.click();
      log('🔍 "Axtar" mətnlə tapıldı və basıldı');
      return true;
    }
  }
  return false;
}

function checkAndSelectMenzel() {
  const rows = document.querySelectorAll('table tbody tr, .table tbody tr');
  if (rows.length === 0) {
    checkBySelectButtons();
    return;
  }

  const idx = targetRow - 1;
  if (idx >= rows.length) {
    setStatus(`⏳ №${targetRow} sıra hələ yoxdur. Gözlənilir...`);
    return;
  }

  const secBtn = findSecButton(rows[idx]);
  if (secBtn) {
    // Filtr yoxlaması — sətirdəki rəqəmlər aralığa uyğundurmu?
    if (filterRange.min !== null || filterRange.max !== null) {
      const rowText = rows[idx].textContent || '';
      const numbers = rowText.match(/[\d]+\.?\d*/g) || [];
      const inRange = numbers.some(n => {
        const val = parseFloat(n);
        const aboveMin = filterRange.min === null || val >= filterRange.min;
        const belowMax = filterRange.max === null || val <= filterRange.max;
        return aboveMin && belowMax;
      });
      if (!inRange) {
        setStatus(`⏳ №${targetRow} filtrə uyğun deyil. Gözlənilir...`);
        return;
      }
    }
    setStatus(`✅ №${targetRow} mənzil tapıldı! Seçilir...`);
    log(`🏠 Sıra №${targetRow} seçilir!`);
    if (searchInterval) { clearInterval(searchInterval); searchInterval = null; }
    sessionStorage.setItem('waitingForTesdiq', '1');
    secBtn.click();
    return;
  }

  setStatus(`⏳ №${targetRow} sırada mənzil yoxdur. Gözlənilir...`);
}

function findSecButton(row) {
  const buttons = row.querySelectorAll('button, a, input[type="button"]');
  for (const btn of buttons) {
    const text = (btn.textContent || btn.value || '').trim();
    if (text === 'Seç' || text.includes('Seç')) return btn;
  }
  return null;
}

function checkBySelectButtons() {
  const allSecButtons = [];
  document.querySelectorAll('button, a[class*="btn"]').forEach(btn => {
    const text = (btn.textContent || '').trim();
    if (text === 'Seç' || text === 'Sec') allSecButtons.push(btn);
  });

  if (allSecButtons.length === 0) return;

  const idx = targetRow - 1;
  if (idx < allSecButtons.length) {
    setStatus(`✅ №${targetRow} mənzil seçilir!`);
    log(`🏠 Mənzil №${targetRow} seçilir`);
    if (searchInterval) { clearInterval(searchInterval); searchInterval = null; }
    sessionStorage.setItem('waitingForTesdiq', '1');
    allSecButtons[idx].click();
  }
}

function clickTesdiqButton() {
  const buttons = document.querySelectorAll('button, input[type="button"], input[type="submit"], a');

  // Görünən "Bağla" varsa bas, 50ms sonra yenidən yoxla
  for (const btn of buttons) {
    const text = (btn.textContent || btn.value || '').trim();
    if (text === 'Bağla' || text === 'Bagla') {
      const rect = btn.getBoundingClientRect();
      const isVisible = rect.width > 0 && rect.height > 0 &&
                        rect.top >= 0 && rect.top <= window.innerHeight;
      if (isVisible) {
        log('⚠️ "Bağla" basıldı');
        btn.click();
        setTimeout(clickTesdiqButton, 50);
        return;
      }
    }
  }

  // "Razıyam" varsa bas
  const keywords = ['Razıyam', 'Raziyam', 'Təsdiq', 'Tesdiq', 'Təsdiqlə', 'Tesdiqle', 'Confirm', 'Təsdiq et'];
  for (const btn of buttons) {
    const text = (btn.textContent || btn.value || '').trim();
    for (const kw of keywords) {
      if (text.includes(kw)) {
        log(`✅ "${text}" basıldı!`);
        btn.click();
        setStatus('🎉 Təsdiq edildi! QR kod gözlənilir...');
        stopBot();
        setTimeout(handleQRCode, 50);
        return;
      }
    }
  }

  // Tapılmadı — 50ms sonra yenidən yoxla
  setTimeout(clickTesdiqButton, 50);
}

function handleQRCode() {
  const qrSelectors = ['img[src*="qr"]','img[alt*="QR"]','img[alt*="qr"]',
    'canvas[id*="qr"]','.qr-code','#qr-code','[class*="qr"]'];
  for (const sel of qrSelectors) {
    if (document.querySelector(sel)) {
      log('📱 QR Kod tapıldı!');
      setStatus('📱 QR Kod uğurla açıldı! Proses tamamlandı.');
      return;
    }
  }
  log('📱 QR kodun açılması gözlənilir...');
  setStatus('📱 QR Kod yüklənir...');
}

function startBot() {
  if (isRunning) return;
  isRunning = true;
  setStatus('🤖 Bot işləyir...');
  log(`▶️ Bot başladı — Hədəf: №${targetRow}`);
  clickAxtarButton();
  setTimeout(checkAndSelectMenzel, 50);
  searchInterval = setInterval(() => {
    if (!isRunning) return;
    clickAxtarButton();
    setTimeout(checkAndSelectMenzel, 50);
  }, 100);
  chrome.runtime.sendMessage({ type: 'STATUS', running: true });
}

function stopBot() {
  isRunning = false;
  if (searchInterval) { clearInterval(searchInterval); searchInterval = null; }
  log('⏹ Bot dayandırıldı');
  chrome.runtime.sendMessage({ type: 'STATUS', running: false });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'START') {
    targetRow = msg.row || 5;
    filterRange = msg.filterRange || { min: null, max: null };
    log(`🎯 Hədəf: №${targetRow} | Aralıq: ${filterRange.min || '∞'} - ${filterRange.max || '∞'}`);
    startBot();
    sendResponse({ ok: true });
  }
  if (msg.type === 'STOP') {
    stopBot();
    setStatus('⏹ Dayandırıldı.');
    sendResponse({ ok: true });
  }
  if (msg.type === 'STATUS_REQ') {
    sendResponse({ running: isRunning });
  }
});

createStatusPanel();
log('🔌 Extension yükləndi. Hazır.');

// Əgər əvvəlki səhifədə "Seç" basılıbsa — bu yeni səhifədə "Razıyam" axtar
if (sessionStorage.getItem('waitingForTesdiq') === '1') {
  sessionStorage.removeItem('waitingForTesdiq');
  log('🔄 Yeni səhifə — "Razıyam" axtarılır...');
  setStatus('🔄 "Razıyam" axtarılır...');
  setTimeout(clickTesdiqButton, 300);
}
