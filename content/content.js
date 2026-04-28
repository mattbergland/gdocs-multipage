(() => {
  "use strict";

  const DEFAULT_SETTINGS = {
    enabled: false,
    columns: 0, // 0 = auto
    zoom: 100,
  };

  let settings = { ...DEFAULT_SETTINGS };
  let indicator = null;
  let styleEl = null;

  function getOptimalColumns(pageWidth) {
    if (settings.columns > 0) return settings.columns;
    const viewportWidth = window.innerWidth;
    const gap = 20;
    const padding = 40;
    const available = viewportWidth - padding;
    const scaledPageWidth = pageWidth * (settings.zoom / 100);
    const cols = Math.floor((available + gap) / (scaledPageWidth + gap));
    return Math.max(1, Math.min(cols, 6));
  }

  function getPageWidth() {
    const page =
      document.querySelector(".kix-page-paginated") ||
      document.querySelector(".kix-page");
    if (!page) return 816; // default US Letter width in px at 100%
    return page.offsetWidth || 816;
  }

  function injectDynamicStyles(cols) {
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "gdocs-multipage-dynamic";
      document.head.appendChild(styleEl);
    }

    const scale = settings.zoom / 100;
    const pageWidth = getPageWidth();
    const gap = 20;
    const padding = 40;
    const scaledWidth = pageWidth * scale;
    const containerMaxWidth = cols * scaledWidth + (cols - 1) * gap + padding;

    styleEl.textContent = `
      body.gdocs-multipage-active .kix-rotatingtilemanager-content {
        max-width: ${containerMaxWidth}px !important;
        margin: 0 auto !important;
      }
      body.gdocs-multipage-active .kix-paginateddocumentplugin-inner {
        max-width: ${containerMaxWidth}px !important;
        margin: 0 auto !important;
      }
      body.gdocs-multipage-active .kix-page,
      body.gdocs-multipage-active .kix-page-paginated {
        zoom: ${scale} !important;
      }
    `;
  }

  function applyMultiPageView() {
    if (!settings.enabled) {
      document.body.classList.remove("gdocs-multipage-active");
      removeIndicator();
      return;
    }

    document.body.classList.add("gdocs-multipage-active");
    const pageWidth = getPageWidth();
    const cols = getOptimalColumns(pageWidth);
    injectDynamicStyles(cols);
    showIndicator(cols);
  }

  function showIndicator(cols) {
    if (!indicator) {
      indicator = document.createElement("div");
      indicator.className = "gdocs-multipage-indicator";
      indicator.addEventListener("click", () => {
        settings.enabled = false;
        chrome.storage.sync.set({ multipageSettings: settings });
        applyMultiPageView();
      });
      document.body.appendChild(indicator);
    }
    const label = settings.columns === 0 ? `${cols} cols (auto)` : `${cols} cols`;
    indicator.textContent = `Multi-Page: ${label}`;
  }

  function removeIndicator() {
    if (indicator) {
      indicator.remove();
      indicator = null;
    }
  }

  function init() {
    chrome.storage.sync.get("multipageSettings", (result) => {
      if (result.multipageSettings) {
        settings = { ...DEFAULT_SETTINGS, ...result.multipageSettings };
      }
      applyMultiPageView();
    });

    chrome.storage.onChanged.addListener((changes) => {
      if (changes.multipageSettings) {
        settings = {
          ...DEFAULT_SETTINGS,
          ...changes.multipageSettings.newValue,
        };
        applyMultiPageView();
      }
    });

    window.addEventListener("resize", () => {
      if (settings.enabled) {
        applyMultiPageView();
      }
    });

    // Re-apply when pages are dynamically loaded
    const observer = new MutationObserver((mutations) => {
      if (!settings.enabled) return;
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (
            node.nodeType === 1 &&
            (node.classList?.contains("kix-page") ||
              node.classList?.contains("kix-page-paginated") ||
              node.querySelector?.(".kix-page, .kix-page-paginated"))
          ) {
            applyMultiPageView();
            return;
          }
        }
      }
    });

    const editorContainer = document.querySelector(".kix-appview-editor");
    if (editorContainer) {
      observer.observe(editorContainer, { childList: true, subtree: true });
    } else {
      // Editor may not be loaded yet, wait and retry
      const waitForEditor = setInterval(() => {
        const editor = document.querySelector(".kix-appview-editor");
        if (editor) {
          clearInterval(waitForEditor);
          observer.observe(editor, { childList: true, subtree: true });
        }
      }, 500);
      // Stop waiting after 30 seconds
      setTimeout(() => clearInterval(waitForEditor), 30000);
    }
  }

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "getStatus") {
      const pageWidth = getPageWidth();
      const cols = getOptimalColumns(pageWidth);
      sendResponse({
        enabled: settings.enabled,
        columns: settings.columns,
        zoom: settings.zoom,
        currentCols: cols,
        pageWidth: pageWidth,
        viewportWidth: window.innerWidth,
      });
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
