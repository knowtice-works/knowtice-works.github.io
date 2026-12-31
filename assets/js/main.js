/**
 * knowtice 公式サイト 共通スクリプト
 * モバイルナビゲーションの開閉およびスクリーンショット拡大表示（ライトボックス）を提供する。
 */

// ========================================
// 定数
// ========================================

/**
 * モバイルメニュー開閉を制御するCSSクラス名
 * @type {string}
 */
const NAV_OPEN_CLASS = "is-open";

/**
 * ライトボックス表示中に背景スクロールを抑止するbodyクラス名
 * @type {string}
 */
const MODAL_OPEN_CLASS = "modal-open";

/**
 * デスクトップ表示へ切り替わるメディアクエリ文字列
 * @type {string}
 */
const DESKTOP_MEDIA_QUERY = "(min-width: 761px)";

// ========================================
// モバイルナビゲーション制御
// ========================================

/**
 * モバイルナビゲーションの開閉状態を切り替える。
 * @param {HTMLButtonElement} toggleButton - 開閉トグルボタン要素
 * @param {HTMLElement} navElement - ナビゲーションコンテナ要素
 * @param {boolean} isOpen - 開いた状態にする場合は true
 * @returns {void}
 */
function setNavigationOpen(toggleButton, navElement, isOpen) {
  toggleButton.setAttribute("aria-expanded", String(isOpen));
  toggleButton.setAttribute(
    "aria-label",
    isOpen ? "メニューを閉じる" : "メニューを開く"
  );
  navElement.classList.toggle(NAV_OPEN_CLASS, isOpen);
}

/**
 * モバイルナビゲーションメニューを初期化する。
 * リンク押下・ESC・メニュー外クリック・PC幅へのリサイズ時に自動で閉じる。
 * @returns {void}
 */
function initMobileNavigation() {
  const toggleButton = document.querySelector("[data-menu-toggle]");
  const navElement = document.querySelector("[data-site-nav]");

  if (!toggleButton || !navElement) {
    return;
  }

  toggleButton.addEventListener("click", () => {
    const currentlyOpen = toggleButton.getAttribute("aria-expanded") === "true";
    setNavigationOpen(toggleButton, navElement, !currentlyOpen);
  });

  navElement.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setNavigationOpen(toggleButton, navElement, false);
    });
  });

  document.addEventListener("click", (event) => {
    if (!navElement.classList.contains(NAV_OPEN_CLASS)) {
      return;
    }
    const target = event.target;
    if (target instanceof Node && !navElement.contains(target) && !toggleButton.contains(target)) {
      setNavigationOpen(toggleButton, navElement, false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navElement.classList.contains(NAV_OPEN_CLASS)) {
      setNavigationOpen(toggleButton, navElement, false);
      toggleButton.focus();
    }
  });

  const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
  const handleMediaChange = (event) => {
    if (event.matches && navElement.classList.contains(NAV_OPEN_CLASS)) {
      setNavigationOpen(toggleButton, navElement, false);
    }
  };
  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", handleMediaChange);
  }
}

// ========================================
// ライトボックス（画像拡大表示）制御
// ========================================

/**
 * ライトボックス内のフォーカス可能要素を取得する。
 * @param {HTMLElement} lightbox - ライトボックスのルート要素
 * @returns {Array<HTMLElement>} フォーカス可能要素の一覧
 */
function getFocusableElements(lightbox) {
  return Array.from(
    lightbox.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el instanceof HTMLElement);
}

/**
 * ライトボックスモーダルを開き、指定画像とキャプションを表示する。
 * @param {HTMLElement} lightbox - ライトボックスのルート要素
 * @param {HTMLImageElement} imageElement - 拡大表示用の img 要素
 * @param {HTMLElement} captionElement - キャプション表示用の要素
 * @param {HTMLButtonElement} closeButton - 閉じるボタン要素
 * @param {string} src - 表示する画像のURL
 * @param {string} alt - 表示する画像の代替テキスト
 * @param {string} caption - 表示するキャプション文字列
 * @returns {void}
 */
function openLightbox(
  lightbox,
  imageElement,
  captionElement,
  closeButton,
  src,
  alt,
  caption
) {
  imageElement.setAttribute("src", src);
  imageElement.alt = alt;
  captionElement.textContent = caption;
  lightbox.hidden = false;
  document.body.classList.add(MODAL_OPEN_CLASS);
  closeButton.focus();
}

/**
 * ライトボックスモーダルを閉じ、呼び出し元要素へフォーカスを戻す。
 * 空の src="" による不要な再リクエストを防ぐため removeAttribute を使用する。
 * @param {HTMLElement} lightbox - ライトボックスのルート要素
 * @param {HTMLImageElement} imageElement - 拡大表示用の img 要素
 * @param {HTMLElement | null} lastTrigger - 開いた際のトリガー要素
 * @returns {void}
 */
function closeLightbox(lightbox, imageElement, lastTrigger) {
  lightbox.hidden = true;
  imageElement.removeAttribute("src");
  imageElement.alt = "";
  document.body.classList.remove(MODAL_OPEN_CLASS);

  if (lastTrigger && typeof lastTrigger.focus === "function") {
    lastTrigger.focus();
  }
}

/**
 * スクリーンショットギャラリーのライトボックス機能（フォーカストラップ含む）を初期化する。
 * @returns {void}
 */
function initLightbox() {
  const lightbox = document.querySelector("[data-lightbox]");
  const triggers = document.querySelectorAll("[data-lightbox-trigger]");

  if (!lightbox || triggers.length === 0) {
    return;
  }

  const imageElement = lightbox.querySelector("[data-lightbox-image]");
  const captionElement = lightbox.querySelector("[data-lightbox-caption]");
  const closeButton = lightbox.querySelector("[data-lightbox-close]");

  if (!imageElement || !captionElement || !closeButton) {
    return;
  }

  /** @type {HTMLElement | null} */
  let lastTrigger = null;

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const thumb = trigger.querySelector("img");
      const src = trigger.getAttribute("data-full-src") || (thumb ? thumb.src : "");
      const alt = thumb ? thumb.alt : "";
      const caption = trigger.getAttribute("data-caption") || alt;

      if (!src) {
        return;
      }

      lastTrigger = trigger;
      openLightbox(
        lightbox,
        imageElement,
        captionElement,
        closeButton,
        src,
        alt,
        caption
      );
    });
  });

  closeButton.addEventListener("click", () => {
    closeLightbox(lightbox, imageElement, lastTrigger);
  });

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox(lightbox, imageElement, lastTrigger);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) {
      return;
    }

    if (event.key === "Escape") {
      closeLightbox(lightbox, imageElement, lastTrigger);
      return;
    }

    if (event.key === "Tab") {
      const focusable = getFocusableElements(lightbox);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

// ========================================
// 初期化処理
// ========================================

/**
 * ページ読み込み完了後に全共通UI機能を初期化する。
 * @returns {void}
 */
function initSite() {
  initMobileNavigation();
  initLightbox();
}

document.addEventListener("DOMContentLoaded", initSite);
