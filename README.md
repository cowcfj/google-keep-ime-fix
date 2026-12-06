# Google Keep Full-Width Punctuation Fix

修復 macOS 第三方輸入法在 Chrome / Chromium 瀏覽器中使用 **Google Keep** 時，無法直接上屏全形中文標點符號（如 `，`、`。`、`、`、`；`、`「」` 等）的問題。

## 問題背景

在 macOS 上使用第三方 IMK 輸入法（如鼠鬚管 Squirrel、青簡、Fcitx5-macOS 等）時，若在空白組字緩衝區直接按下標點鍵（不經過候選欄、直接上屏），該字元在 Google Keep 網頁版會憑空消失，必須切換回 macOS 內建輸入法或改用非 Chromium 瀏覽器才能正常輸入。

### 技術根因

透過 Chrome DevTools 追蹤事件流（`keydown` → `keypress` → `beforeinput` → `input`）後發現：

1. 當第三方輸入法在無組字狀態（未先呼叫 `setMarkedText:`）下直接呼叫 macOS IMK 的 `insertText:` 送出非 ASCII 標點時，Chromium 會派發帶有 `charCode > 127` 的舊式 `keypress` 事件。
2. Google Keep 網頁版的遺留 `keypress` 事件監聽器會攔截此事件並呼叫 `preventDefault()`。
3. `keypress` 被取消後，後續的 `beforeinput` 與 `input` 事件隨即被瀏覽器中止，導致全形標點無法寫入 `contenteditable` 編輯器。

### 解決原理

本腳本透過 `@run-at document-start` 在頁面腳本載入前，於 `window` 的捕獲（`capture`）階段註冊監聽器，針對非快捷鍵組合的非 ASCII `keypress` 事件呼叫 `e.stopImmediatePropagation()`，阻止其傳遞給 Keep 的異常監聽器，讓瀏覽器正常完成後續的 `beforeinput` 與 `input` 流程。

- 無需修改任何輸入法 YAML 配置或 Lua 腳本，完整保留盲打直上屏手感。
- 核心邏輯僅 7 行原生 JavaScript，`@grant none` 零額外權限請求。

## 適用環境

- **作業系統**：macOS
- **瀏覽器**：Google Chrome、Microsoft Edge、Arc、Brave 等 Chromium 核心瀏覽器
- **已驗證輸入法**：
  - 鼠鬚管（Squirrel / Rime，含薄荷輸入法 `oh-my-rime` 等方案）
  - 青簡輸入法
  - 其他基於 macOS `IMKInputController` 且支援標點直上屏的第三方輸入法

## 安裝方式

1. 確認瀏覽器已安裝 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/) 擴充功能。
   > **Chrome 用戶注意**：若為新安裝的擴充功能，請至 `chrome://extensions/` 開啟該擴充功能詳細資訊中的「**允許使用者腳本（Allow User Scripts）**」。
2. 點擊下方連結一鍵安裝腳本：
   - **[點此從 GitHub Raw 安裝](https://raw.githubusercontent.com/cowcfj/google-keep-ime-fix/main/google-keep-ime-fix.user.js)**
3. 重新整理已開啟的 [Google Keep](https://keep.google.com/) 分頁即可生效。

## 授權條款

[MIT License](LICENSE)
