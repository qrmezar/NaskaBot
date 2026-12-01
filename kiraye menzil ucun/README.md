# 🏠 Mənzil Avtomatik Seçici — Browser Extension

> **Tələbə dərsi üçün hazırlanmış nümunə Extension**

---

## 📁 Fayllar nədir?

| Fayl | Nədir |
|---|---|
| `manifest.json` | Extension-un "pasportu" — Chrome-a kim olduğunu bildirir |
| `content.js` | **Əsas beyin** — Veb səhifəsinin içinə girib işləyir |
| `popup.html` | Uzatma ikonuna basanda açılan panel |
| `popup.js` | Panelin düymələrini idarə edir |

---

## 🚀 Chrome-a necə yükləmək olar?

1. Chrome-da ünvan çubuğuna yaz: `chrome://extensions`
2. Sağ yuxarıda **"Developer mode"** (İnkişafçı rejimi) düyməsini **AÇ**
3. **"Load unpacked"** düyməsinə bas
4. Bu qovluğu seç (manifest.json olan yer)
5. Extension siyahıda görünəcək ✅

---

## ⚙️ Necə işləyir?

```
SƏHİFƏ YÜKLƏNIR
     ↓
content.js → Səhifənin içinə girir (istifadəçi görmür)
     ↓
Ekranda kiçik STATUS PANELİ yaranır
     ↓
İstifadəçi POPUP-u açır (extension ikonuna basır)
     ↓
"İndi Başlat" və ya "03:00-da" seçir
     ↓
Bot hər 5 saniyədə "Axtar" düyməsinə basar
     ↓
5-10-cu sırada mənzil tapanda → "Seç" basar
     ↓
Yeni səhifədə "Təsdiq" düyməsini tapıb basar
     ↓
QR Kod açılır → Bot dayanır
```

---

## 🎓 Tələbələr üçün — Extension nədir?

**Browser Extension** (Brauzer Uzantısı) — Chrome, Firefox kimi brauzerə
əlavə funksiyalar verən kiçik proqramdır.

Extension 3 hissədən ibarətdir:

### 1. `manifest.json` — İcazə sənədi
```json
{
  "permissions": ["activeTab", "scripting"],
  "content_scripts": [...]  ← Hansı səhifələrə girsin?
}
```

### 2. `content.js` — Səhifə içi skript
- Veb səhifəsinin HTML-nə çıxışı var
- `document.querySelector()` ilə düymələri tapa bilər
- `element.click()` ilə avtomatik klik edə bilər

### 3. `popup.html/js` — İstifadəçi interfeysi
- Extension ikonuna basanda açılır
- `chrome.tabs.sendMessage()` ilə content.js-ə mesaj göndərir

---

## 🔑 Əsas konseptlər

| Konsept | İzah |
|---|---|
| `content_script` | Veb səhifəsinin içinə yerləşdirilən kod |
| `popup` | Extension ikonuna basanda görünən UI |
| `chrome.runtime.sendMessage` | Hissələr arasında ünsiyyət |
| `setInterval` | Müəyyən vaxtda bir kodu təkrarlayır |
| `document.querySelector` | HTML elementini tapır |
| `element.click()` | Elementə proqramatik klik edir |

---

*Bu extension tələbə nümunəsidir — real istifadə üçün saytın şərtlərini yoxlayın.*
