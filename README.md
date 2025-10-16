# Browser Notes Extension Plan

## Goal
Create a Chrome browser extension that lets users capture and organize notes locally, grouped by website domain. Each domain acts as a folder containing named notes that expand to reveal their contents.

## Core Functionality
- Detect the current tab's domain and use it as the container for notes.
- Allow users to add, edit, and delete notes associated with the active domain.
- Display a list of note titles; clicking a title expands the full note.
- Persist notes using Chrome's `storage.local` API so everything remains on the user's machine.
- Provide search and sorting capabilities within the domain's notes for quick access.
- Offer basic rich-text support (Markdown or limited formatting) for better readability.

## User Experience
- Clean, minimal popup UI with a domain selector and note list.
- Dedicated options page for managing settings (e.g., default sort order, autosave interval).
- Inline validation and autosave while typing to prevent data loss.
- Keyboard shortcuts to create a new note and focus the note editor.

## Technical Architecture
1. **Manifest**: Use Manifest V3 with popup UI, background service worker, and optional content script.
2. **Popup UI**: Built with lightweight framework (e.g., vanilla JS + lit-html or React if justified). Displays current domain's notes and allows CRUD operations.
3. **Background/Service Worker**: Listens for tab changes, maintains cached domain info, handles context menu entries (e.g., "Add note for this page").
4. **Content Script (optional)**: Enables page selection-to-note functionality and future enhancements.
5. **Storage Layer**: Wrapper around `chrome.storage.local` with schema `{ [domain: string]: { notes: Note[] } }` where `Note` includes id, title, body, timestamps, and optional URL metadata.
6. **Sync & Backup**: Provide export/import of notes as JSON for manual backups.

## Key Components & Tasks
- **Data Model**: Define TypeScript interfaces for DomainNotes and Note. Implement helper functions for CRUD, sorting, and filtering.
- **Popup Interface**: Layout with sidebar of note titles and main editor pane. Implement collapsible list items or accordion behavior.
- **Note Editor**: Textarea or lightweight Markdown editor with autosave debounce and preview toggle.
- **Domain Detection**: Use `chrome.tabs` APIs to determine the active tab's domain and update UI reactively.
- **Context Menu Integration**: Optional feature to capture highlighted text into a new note entry.
- **Settings Page**: Manage preferences stored locally (sorting, default editor mode, optional keyboard shortcuts toggle).

## Security & Privacy Considerations
- All data stays in `chrome.storage.local`; communicate clearly in UI.
- Request minimal permissions (`tabs`, `storage`, maybe `contextMenus`).
- Avoid loading remote resources; bundle assets locally.

## Milestones
1. **MVP (Week 1)**: Manifest, popup with domain detection, basic CRUD, local storage persistence.
2. **Enhancements (Week 2)**: Note search, sorting, context menu quick capture.
3. **Polish (Week 3)**: Options page, keyboard shortcuts, styling refinements, documentation.

## Testing & Distribution
- Manual testing across common domains and edge cases (subdomains, localhost).
- Write unit tests for storage helpers (using Jest with ts-jest if TypeScript).
- Use Chrome Extension Developer Mode for iterative testing.
- Prepare Chrome Web Store assets: icons, promo images, detailed description.

## Documentation
- README with usage instructions and screenshots.
- User onboarding tooltip within popup for first run.

