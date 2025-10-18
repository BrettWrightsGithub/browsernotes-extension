const domainLabel = document.getElementById("domainLabel");
const notesList = document.getElementById("notesList");
const emptyState = document.getElementById("emptyState");
const noteTemplate = document.getElementById("noteTemplate");
const noteForm = document.getElementById("noteForm");
const noteTitleInput = document.getElementById("noteTitle");
const noteContentInput = document.getElementById("noteContent");

let currentDomain = null;
let currentNotes = [];

const STORAGE_KEY = "domains";

async function init() {
  const activeTab = await getActiveTab();
  currentDomain = extractDomain(activeTab?.url);

  if (!currentDomain) {
    domainLabel.textContent = "Notes are unavailable for this page";
    noteForm.hidden = true;
    emptyState.hidden = false;
    emptyState.textContent =
      "Open a standard website to start capturing notes by domain.";
    return;
  }

  domainLabel.textContent = currentDomain;

  noteForm.addEventListener("submit", onSubmitNote);
  notesList.addEventListener("click", onDeleteNote);

  await loadNotesForDomain();
}

async function getActiveTab() {
  ensureTabsApi();

  const queryOptions = { active: true, currentWindow: true };
  const [tab] = await chrome.tabs.query(queryOptions);
  return tab;
}

function extractDomain(url) {
  if (!url) {
    return null;
  }

  try {
    const parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol)) {
      return null;
    }
    return parsed.hostname;
  } catch (error) {
    console.warn("Unable to parse tab URL", error);
    return null;
  }
}

async function loadNotesForDomain() {
  ensureStorageApi();
  const storage = await chrome.storage.local.get(STORAGE_KEY);
  const domains = storage[STORAGE_KEY] ?? {};
  const domainEntry = domains[currentDomain] ?? { notes: [] };
  currentNotes = sortNotes(domainEntry.notes ?? []);
  renderNotes();
}

function renderNotes() {
  notesList.innerHTML = "";

  if (!currentNotes.length) {
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  currentNotes.forEach((note) => {
    const fragment = noteTemplate.content.cloneNode(true);
    const listItem = fragment.querySelector(".note");
    const summary = fragment.querySelector(".note__summary");
    const content = fragment.querySelector(".note__content");
    const timestamp = fragment.querySelector(".note__timestamp");

    listItem.dataset.noteId = note.id;
    summary.textContent = note.title || "Untitled note";
    content.textContent = note.content || "";

    let date = new Date(note.updatedAt ?? note.createdAt ?? Date.now());
    if (Number.isNaN(date.getTime())) {
      date = new Date();
    }
    timestamp.dateTime = date.toISOString();
    timestamp.textContent = `Updated ${date.toLocaleString()}`;

    notesList.appendChild(fragment);
  });
}

async function onSubmitNote(event) {
  event.preventDefault();
  const title = noteTitleInput.value.trim();
  const content = noteContentInput.value.trim();

  if (!title || !content) {
    return;
  }

  const now = Date.now();
  const note = {
    id: generateId(),
    title,
    content,
    createdAt: now,
    updatedAt: now,
  };

  await persistNotes((notes) => [note, ...notes]);
  noteForm.reset();
  noteTitleInput.focus();
}

async function onDeleteNote(event) {
  const deleteButton = event.target.closest(".note__delete");
  if (!deleteButton) {
    return;
  }

  const noteElement = deleteButton.closest(".note");
  const noteId = noteElement?.dataset.noteId;
  if (!noteId) {
    return;
  }

  await persistNotes((notes) => notes.filter((note) => note.id !== noteId));
}

async function persistNotes(updateFn) {
  ensureStorageApi();
  const storage = await chrome.storage.local.get(STORAGE_KEY);
  const domains = storage[STORAGE_KEY] ?? {};
  const existing = domains[currentDomain]?.notes ?? [];
  const updatedNotes = updateFn(existing);

  domains[currentDomain] = { notes: updatedNotes };
  await chrome.storage.local.set({ [STORAGE_KEY]: domains });

  currentNotes = sortNotes(updatedNotes);
  renderNotes();
}

function generateId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

function ensureStorageApi() {
  if (
    typeof chrome === "undefined" ||
    !chrome.storage ||
    !chrome.storage.local ||
    typeof chrome.storage.local.get !== "function" ||
    typeof chrome.storage.local.set !== "function"
  ) {
    throw new Error("Chrome Storage API is unavailable in this context.");
  }
}

function ensureTabsApi() {
  if (
    typeof chrome === "undefined" ||
    !chrome.tabs ||
    typeof chrome.tabs.query !== "function"
  ) {
    throw new Error("Chrome Tabs API is unavailable in this context.");
  }
}

function sortNotes(notes) {
  return [...notes].sort((a, b) => {
    const scoreA = a.updatedAt ?? a.createdAt ?? 0;
    const scoreB = b.updatedAt ?? b.createdAt ?? 0;
    return scoreB - scoreA;
  });
}

init().catch((error) => {
  console.error("Failed to initialise Browser Notes", error);
  domainLabel.textContent = "Something went wrong loading notes.";
  emptyState.hidden = false;
  emptyState.textContent = "Reload the popup to try again.";
});
