const noteArea = document.getElementById("note");
const statusText = document.getElementById("status");

// Load saved note when popup opens
chrome.storage.local.get(["note"], (result) => {
  if (result.note) {
    noteArea.value = result.note;
  }
});

// Save note on typing
noteArea.addEventListener("input", () => {
  chrome.storage.local.set({ note: noteArea.value }, () => {
    statusText.textContent = "Saved!";
    setTimeout(() => statusText.textContent = "", 10000);
  });
});
