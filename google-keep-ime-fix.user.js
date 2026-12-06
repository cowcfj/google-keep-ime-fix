// ==UserScript==
// @name               Google Keep Full-Width Punctuation Fix
// @name:zh-TW         Google Keep 全形中文標點修復（解決鼠鬚管／青簡／Fcitx5 無法直上屏）
// @name:zh-CN         Google Keep 全角中文标点修复（解决鼠须管／青简／Fcitx5 无法直上屏）
// @namespace          https://github.com/cowcfj/google-keep-ime-fix
// @version            1.0.0
// @description        Fixes an issue where macOS third-party IMEs (Squirrel/Rime, Qingjian, Fcitx5-macOS) fail to input direct-commit full-width punctuation in Google Keep on Chromium browsers.
// @description:zh-TW  修復 macOS 第三方輸入法（鼠鬚管 Squirrel、青簡、Fcitx5 等）在 Chrome / Chromium 瀏覽器中，於 Google Keep 無法直接上屏全形中文標點符號的問題。
// @description:zh-CN  修复 macOS 第三方输入法（鼠须管 Squirrel、青简、Fcitx5 等）在 Chrome / Chromium 浏览器中，于 Google Keep 无法直接上屏全角中文标点符号的问题。
// @author             Cow Chan
// @license            MIT
// @match              https://keep.google.com/*
// @icon               https://ssl.gstatic.com/keep/keep_2023q4v2.ico
// @run-at             document-start
// @grant              none
// ==/UserScript==

(function () {
  'use strict';

  /**
   * 根因說明：
   * 當 macOS 第三方 IMK 輸入法在無組字（composition）狀態下直接呼叫 insertText: 送出全形標點時，
   * Chromium 會派發帶有非 ASCII charCode (> 127) 的 keypress 事件。
   * Google Keep 的遺留 keypress 監聽器會對此呼叫 preventDefault()，導致後續 beforeinput 與 input 被取消。
   * 在 capture 階段搶先攔截並阻止該事件傳遞至 Keep 監聽器，即可恢復原生直上屏輸入。
   */
  window.addEventListener(
    'keypress',
    function (e) {
      if (e.charCode > 127 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.stopImmediatePropagation();
      }
    },
    true
  );
})();