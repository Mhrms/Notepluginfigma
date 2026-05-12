# 📝 Notes RTL Widget — ويدجت الملاحظات

Figma Widget for leaving structured notes to developers, with full Arabic/RTL support.

ويدجت Figma لترك ملاحظات منظمة للمطورين، مع دعم كامل للعربية والـ RTL.

---

## Setup / الإعداد

```bash
npm install
npm run build
```

For live development:
```bash
npm run watch
```

---

## Loading in Figma / التحميل في Figma

1. Open **Figma Desktop App**
2. Main Menu → **Plugins** → **Development** → **Import widget from manifest...**
3. Select `manifest.json` from this folder
4. The widget appears in **Resources → Widgets → Development**

---

## How it works / كيف يعمل

When you place the widget on the canvas:
1. The **card shell** renders (header + body placeholder + footer)
2. A **Figma text node** is automatically created overlaid on the body area
3. The card and text node are **grouped together** — move them as one unit
4. **Double-click the text** to edit with full Figma text formatting:
   - Bullet points
   - Bold / Thin / Medium weights
   - Any font family
   - RTL / LTR alignment
   - Any Figma text feature

If the text layer is missing, select the widget and click **"+"** in the property menu to recreate it.

---

## 6 Note States / حالات الملاحظة

| Emoji | EN | AR | Color |
|-------|----|----|-------|
| 🎉 | New | جديد | Green |
| ❗️ | Changes | تغييرات | Red |
| ⚙️ | Conditions | شروط | Orange |
| ♻️ | Update | تحديث | Blue |
| 🙋 | Question | سؤال | Purple |
| 📝 | Notes | ملاحظات | Blue |

---

## Property Menu / قائمة الخصائص

| Property | Options |
|----------|---------|
| State | 6 note states |
| Direction | LTR / RTL |
| Connector | Left / Right / Top / Bottom / None |
| Size | Small (260px) / Medium (340px) / Large (420px) |
| + button | Add / recreate the text layer |

---

## RTL / Arabic Notes

- Toggle **Direction → RTL** in property menu
- Layout mirrors: header and footer reverse direction
- Text layer alignment set to `RIGHT` on creation
- Font: **IBM Plex Sans Arabic** (falls back to Inter if not available)
- Date placeholder and hints display in Arabic when RTL is active

---

## Fonts / الخطوط

- **LTR**: Inter (Figma default)
- **RTL**: IBM Plex Sans Arabic
  - Must be installed in Figma: [google.com/fonts](https://fonts.google.com/specimen/IBM+Plex+Sans+Arabic)
  - Or use any Arabic font available in your Figma account
