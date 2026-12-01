// ============================================================
//  MƏNZIL AVTOMATİK SEÇİCİ - Content Script
//  Bu skript birbaşa veb səhifəsinin içində işləyir
// ============================================================

// --- VƏZİYYƏT (STATE) ---
let isRunning = false;       // Bot işləyirmi?
let searchInterval = null;   // Axtarış intervalı
let statusDiv = null;        // Ekrandakı status paneli

// ---------------------------------------------------------------
// 1. EKRANDA STATUS PANELİ YARAT
//    Extension işləyəndə nə etdiyini göstərmək üçün
// ---------------------------------------------------------------
function createStatusPanel() {
  // Əgər artıq varsa, ikinci dəfə yaratma
  if (document.getElementById('ext-status-panel')) return;

  statusDiv = document.createElement('div');
  statusDiv.id = 'ext-status-panel';
  statusDiv.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: #1a3c34;
    color: white;
    padding: 14px 18px;
    border-radius: 10px;
    font-family: Arial, sans-serif;
    font-size: 13px;
    z-index: 999999;
    box-shadow: 0 4px 20px rgba(0,0,0,0.4);
    min-width: 260px;
    border: 2px solid #2d6a4f;
  `;
  statusDiv.innerHTML = `
    <div style="font-weight:bold; font-size:14px; margin-bottom:8px;">
      🤖 Mənzil Botu
    </div>
    <div id="ext-status-text">Hazır. Popup-dan başlat.</div>
    <div id="ext-log" style="margin-top:8px; font-size:11px; color:#90e0c0; max-height:80px; overflow-y:auto;"></div>
  `;
  document.body.appendChild(statusDiv);
}

// Status mətnini yenilə
function setStatus(msg) {
  const el = document.getElementById('ext-status-text');
  if (el) el.textContent = msg;
}

// Loga mesaj əlavə et (tarix+saat ilə)
function log(msg) {
  const el = document.getElementById('ext-log');
  if (!el) return;
  const time = new Date().toLocaleTimeString('az-AZ');
  el.innerHTML = `<span>${time} → ${msg}</span><br>` + el.innerHTML;
}

// ---------------------------------------------------------------
// 2. "AXTAR" DÜYMƏSİNƏ BAS
//    Səhifədəki "Axtar" düyməsini tapıb klik edir
// ---------------------------------------------------------------
function clickAxtarButton() {
  // "Axtar" yazılı button axtarırıq
  // (Səhifəyə görə selector dəyişə bilər)
  const buttons = document.querySelectorAll('button, input[type="button"], input[type="submit"]');
  
  for (const btn of buttons) {
    const text = (btn.textContent || btn.value || '').trim();
    if (text === 'Axtar' || text.includes('Axtar')) {
      btn.click();
      log('🔍 "Axtar" düyməsinə basıldı');
      return true;
    }
  }
  
  log('⚠️ "Axtar" düyməsi tapılmadı');
  return false;
}

// ---------------------------------------------------------------
// 3. CƏDVƏLDƏKİ MƏNZİLLƏRİ YOXLA
//    5-10-cu sıralar arasında mənzil varmı bax
// ---------------------------------------------------------------
function checkAndSelectMenzel() {
  // Cədvəldəki bütün sətirləri tap
  // "Seç" düyməsi olan sətirləri axtarırıq
  const rows = document.querySelectorAll('table tbody tr, .table tbody tr');
  
  if (rows.length === 0) {
    // Bəlkə fərqli bir struktur var
    log('📋 Cədvəl sətirləri tapılmadı, alternativ axtarılır...');
    checkBySelectButtons();
    return;
  }

  log(`📊 ${rows.length} sətir tapıldı`);

  // 5-ci ilə 10-cu sətir arasındakıları yoxla (index 4-dən 9-a qədər)
  for (let i = 4; i <= Math.min(9, rows.length - 1); i++) {
    const row = rows[i];
    const rowNum = i + 1; // İnsan üçün sıra №

    // Bu sətirdə "Seç" düyməsi varmı?
    const secBtn = findSecButton(row);
    
    if (secBtn) {
      setStatus(`✅ ${rowNum}-ci mənzil tapıldı! Seçilir...`);
      log(`🏠 Sıra №${rowNum} seçilir!`);
      
      secBtn.click();
      
      // Əvvəlcə axtarış intervalını dayandır (amma isRunning-i dəyişmə)
      if (searchInterval) {
        clearInterval(searchInterval);
        searchInterval = null;
      }

      // 300ms gözlə, səhifə açılsın, sonra Razıyam bas
      setTimeout(clickTesdiqButton, 50);
      return;
    }
  }

  setStatus('⏳ 5-10 arası mənzil yoxdur. Gözlənilir...');
}

// "Seç" düyməsini sətirdə tap
function findSecButton(row) {
  const buttons = row.querySelectorAll('button, a, input[type="button"]');
  for (const btn of buttons) {
    const text = (btn.textContent || btn.value || '').trim();
    if (text === 'Seç' || text.includes('Seç')) {
      return btn;
    }
  }
  return null;
}

// Alternativ: Bütün "Seç" düymələrini say, 5-10-cunu seç
function checkBySelectButtons() {
  const allSecButtons = [];
  
  // Bütün "Seç" düymələrini tap
  document.querySelectorAll('button, a[class*="btn"]').forEach(btn => {
    const text = (btn.textContent || '').trim();
    if (text === 'Seç' || text === 'Sec') {
      allSecButtons.push(btn);
    }
  });

  if (allSecButtons.length === 0) {
    log('⚠️ Heç bir "Seç" düyməsi tapılmadı');
    return;
  }

  log(`🔘 ${allSecButtons.length} "Seç" düyməsi tapıldı`);

  // 5-10-cu arasındakını seç (index 4-9)
  for (let i = 4; i <= Math.min(9, allSecButtons.length - 1); i++) {
    setStatus(`✅ ${i + 1}-ci mənzil seçilir!`);
    log(`🏠 Mənzil №${i + 1} seçilir (Seç düyməsi ${i + 1})`);
    allSecButtons[i].click();
    setTimeout(clickTesdiqButton, 50);
    stopBot();
    return;
  }
}

// ---------------------------------------------------------------
// 4. TƏSDİQ SƏHİFƏSİ
//    "Seç"dən sonra açılan pəncərədə "Təsdiq" düyməsini bas
// ---------------------------------------------------------------
function clickTesdiqButton() {
  // Hər dəfə DOM-dan TƏZƏDən oxu — köhnə dəyişən işləmir
  const buttons = document.querySelectorAll('button, input[type="button"], input[type="submit"], a');

  // 1. "Bağla" varsa və GÖRÜNÜRSƏ bas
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

  // 2. "Razıyam" varsa bas
  const keywords = ['Razıyam', 'Raziyam', 'Təsdiq', 'Tesdiq', 'Təsdiqlə', 'Tesdiqle', 'Confirm', 'Təsdiq et'];
  for (const btn of buttons) {
    const text = (btn.textContent || btn.value || '').trim();
    for (const kw of keywords) {
      if (text.includes(kw)) {
        log(`✅ "${text}" basıldı!`);
        btn.click();
        setStatus('🎉 Təsdiq edildi! QR kod gözlənilir...');
        stopBot(); // ← Razıyam basıldıqdan SONRA dayandır
        setTimeout(handleQRCode, 50);
        return;
      }
    }
  }

  // Hələ tapılmadı — 200ms sonra yenidən yoxla
  setTimeout(clickTesdiqButton, 50);
}

// ---------------------------------------------------------------
// 5. QR KOD
//    QR kod açılanda bildiriş göstər
// ---------------------------------------------------------------
function handleQRCode() {
  // QR kod adətən img, canvas, ya da xüsusi div kimi olur
  const qrSelectors = [
    'img[src*="qr"]',
    'img[alt*="QR"]',
    'img[alt*="qr"]',
    'canvas[id*="qr"]',
    '.qr-code',
    '#qr-code',
    '[class*="qr"]'
  ];

  for (const sel of qrSelectors) {
    const el = document.querySelector(sel);
    if (el) {
      log('📱 QR Kod tapıldı!');
      setStatus('📱 QR Kod uğurla açıldı! Proses tamamlandı.');
      return;
    }
  }

  log('📱 QR kodun açılması gözlənilir...');
  setStatus('📱 QR Kod yüklənir...');
}

// ---------------------------------------------------------------
// 6. SAAT 3:00-I GÖZLƏ
//    Gecə saat 3:00 olanda avtomatik işə düş
// ---------------------------------------------------------------
function scheduleFor3AM() {
  const now = new Date();
  const target = new Date();
  
  // Bu gün saat 3:00 AM ayarla
  target.setHours(3, 0, 0, 0);
  
  // Əgər 3:00 keçibsə, sabah üçün ayarla
  if (now >= target) {
    target.setDate(target.getDate() + 1);
  }
  
  const msUntil3AM = target - now;
  const minutesUntil = Math.round(msUntil3AM / 60000);
  
  log(`⏰ Saat 03:00-a ${minutesUntil} dəqiqə qalır`);
  setStatus(`⏰ Saat 03:00 gözlənilir (${minutesUntil} dəq)`);

  setTimeout(() => {
    log('🕒 Saat 03:00 oldu! Bot başlayır...');
    startBot();
  }, msUntil3AM);
}

// ---------------------------------------------------------------
// 7. BOT BAŞLAT / DAYANDИР
// ---------------------------------------------------------------
function startBot() {
  if (isRunning) return;
  isRunning = true;
  
  setStatus('🤖 Bot işləyir...');
  log('▶️ Bot başladı');

  // İlk dəfə dərhal axtar
  clickAxtarButton();
  setTimeout(checkAndSelectMenzel, 50);

  // Hər 0.1 saniyədən bir axtarışı təkrarla (saniyədə 10 dəfə!)
  searchInterval = setInterval(() => {
    if (!isRunning) return;
    clickAxtarButton();
    // Axtar basıldıqdan 50ms sonra nəticəni yoxla
    setTimeout(checkAndSelectMenzel, 50);
  }, 100);
  
  // Popup-a xəbər ver
  chrome.runtime.sendMessage({ type: 'STATUS', running: true });
}

function stopBot() {
  isRunning = false;
  if (searchInterval) {
    clearInterval(searchInterval);
    searchInterval = null;
  }
  log('⏹ Bot dayandırıldı');
  chrome.runtime.sendMessage({ type: 'STATUS', running: false });
}

// ---------------------------------------------------------------
// 8. POPUP-DAN GƏLƏN MESAJLARI DİNLƏ
//    Popup "Başlat" düyməsinə basdıqda bu işləyir
// ---------------------------------------------------------------
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'START') {
    if (msg.immediate) {
      startBot();              // Dərhal başlat
    } else {
      scheduleFor3AM();        // Saat 3:00-a plan qur
    }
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

// ---------------------------------------------------------------
// BAŞLANĞIC: Səhifə yükləndikdə paneli yarat
// ---------------------------------------------------------------
createStatusPanel();
log('🔌 Extension yükləndi. Hazır.');
