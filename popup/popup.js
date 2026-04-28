document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("toggle");
  const columnOptions = document.getElementById("column-options");
  const zoomSlider = document.getElementById("zoom-slider");
  const zoomValue = document.getElementById("zoom-value");
  const statusText = document.getElementById("status-text");
  const controlsEl = document.getElementById("controls");
  const notGdocsEl = document.getElementById("not-gdocs");

  let settings = {
    enabled: false,
    columns: 0,
    zoom: 100,
  };

  // Check if we're on a Google Doc
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab || !tab.url || !tab.url.includes("docs.google.com/document")) {
      controlsEl.style.display = "none";
      notGdocsEl.style.display = "block";
      return;
    }

    // Load settings
    chrome.storage.sync.get("multipageSettings", (result) => {
      if (result.multipageSettings) {
        settings = { ...settings, ...result.multipageSettings };
      }
      updateUI();
      requestStatus(tab.id);
    });
  });

  function updateUI() {
    toggle.checked = settings.enabled;

    columnOptions.querySelectorAll(".col-btn").forEach((btn) => {
      btn.classList.toggle(
        "active",
        parseInt(btn.dataset.cols) === settings.columns
      );
    });

    zoomSlider.value = settings.zoom;
    zoomValue.textContent = settings.zoom + "%";
  }

  function saveSettings() {
    chrome.storage.sync.set({ multipageSettings: settings });
    updateUI();
  }

  function requestStatus(tabId) {
    chrome.tabs.sendMessage(tabId, { type: "getStatus" }, (response) => {
      if (chrome.runtime.lastError || !response) {
        statusText.textContent = "Reload the doc to activate";
        return;
      }
      const cols = response.currentCols;
      const w = response.viewportWidth;
      statusText.textContent = `${cols} columns \u00B7 ${w}px wide`;
    });
  }

  // Event listeners
  toggle.addEventListener("change", () => {
    settings.enabled = toggle.checked;
    saveSettings();
  });

  columnOptions.addEventListener("click", (e) => {
    const btn = e.target.closest(".col-btn");
    if (!btn) return;
    settings.columns = parseInt(btn.dataset.cols);
    saveSettings();
  });

  zoomSlider.addEventListener("input", () => {
    settings.zoom = parseInt(zoomSlider.value);
    zoomValue.textContent = settings.zoom + "%";
  });

  zoomSlider.addEventListener("change", () => {
    settings.zoom = parseInt(zoomSlider.value);
    saveSettings();
  });
});
