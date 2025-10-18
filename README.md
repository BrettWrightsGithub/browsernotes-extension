# Browser Notes

Browser Notes is a lightweight Chrome extension that keeps quick notes scoped to the domain of the page you are currently visitin
g. Every domain acts like a folder, and each note has a title that expands to reveal its details. All information is stored local
ly using Chrome's `storage.local` API—no accounts or external services required.

## Features

- Detects the active tab's domain automatically and loads the notes associated with it.
- Clean popup interface with collapsible notes that show their contents on demand.
- Create and delete notes quickly with simple text inputs.
- Stores all data locally in your browser profile.
- Handles non-standard pages (such as Chrome Web Store, extensions, or internal pages) gracefully by explaining that notes are un
available.

## Getting Started

1. Clone or download this repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** and choose the folder that contains this project.
5. Pin the extension from the toolbar to access it easily.

Once loaded, open any website and click the Browser Notes icon. The popup will show the domain, any existing notes, and the form t
o create a new one.

## Usage Tips

- Notes are saved per domain, not per individual page. Visiting different paths on the same site shows the same collection of not
es.
- Clicking a note title expands it to reveal the full content and the last updated timestamp.
- Use the **Delete** button inside an expanded note to remove it.
- Data is stored locally; removing the extension or clearing Chrome's site data can delete your notes. Use Chrome's developer tools to export storage data if you need a manual backup.

## Project Structure

```
.
├── manifest.json   # Chrome extension manifest (MV3)
├── popup.css       # Styles for the popup UI
├── popup.html      # Popup markup loaded by the browser action
└── popup.js        # Popup logic for rendering and persisting notes
```

## Roadmap

- Editing existing notes.
- Domain-wide search and filtering.
- Import/export helpers for backups.
- Optional keyboard shortcuts for quicker note capture.

Contributions and suggestions are welcome—feel free to open an issue or pull request.
