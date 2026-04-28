# Google Docs Multi-Page View

A Chrome extension that lets you view multiple pages of a Google Doc side by side. Perfect for wide monitors.

![Multi-Page View](icons/icon128.png)

## Features

- **Side-by-side pages** - View 2, 3, 4, 5, or 6 pages at once
- **Auto-detect mode** - Automatically fits as many pages as your monitor allows
- **Zoom control** - Scale pages from 25% to 150% to fit more or fewer on screen
- **Toggle on/off** - Quick enable/disable from the extension popup
- **Status indicator** - Small badge shows current column count (click to disable)
- **Persistent settings** - Your preferences are saved across sessions

## Install (Developer Mode)

1. Clone or download this repository
2. Open `chrome://extensions/` in Chrome
3. Enable **Developer mode** (top right toggle)
4. Click **Load unpacked** and select the project folder
5. Open any Google Doc and click the extension icon to configure

## Usage

1. Open a Google Doc in Chrome
2. Click the extension icon in the toolbar
3. Toggle **Enable** to activate multi-page view
4. Choose column count:
   - **Auto** - detects optimal columns based on your screen width
   - **2-6** - manually set a specific column count
5. Adjust **Zoom** to scale pages up or down

## How It Works

The extension injects CSS into Google Docs pages that changes the document layout from vertical stacking to a horizontal flex layout. Each `.kix-page` element (the individual page containers in Google Docs' DOM) is rearranged to flow left-to-right with wrapping.

Key CSS modifications:
- The outer document container is expanded to full viewport width
- The inner page container uses `display: flex` with `flex-wrap: wrap`
- Individual pages are sized and optionally scaled via CSS transforms

## Limitations

- **Read-only recommended** - Cursor positioning may be off when editing in multi-page mode. Best used for reviewing and reading documents.
- **Canvas rendering** - Google Docs uses canvas-based rendering for text. The page containers still exist in the DOM, so the layout works, but some visual glitches may occur.
- **Print Layout only** - Only works in Print Layout view (the default view mode).

## Project Structure

```
gdocs-multipage/
├── manifest.json          # Chrome extension manifest (V3)
├── content/
│   ├── content.js         # Content script - handles layout logic
│   └── content.css        # Injected CSS for multi-page layout
├── popup/
│   ├── popup.html         # Extension popup UI
│   ├── popup.js           # Popup logic and settings management
│   └── popup.css          # Popup styles
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## License

MIT
