// popup.js

const SAVE_BUTTON = document.getElementById('save-button');
const SAVE_INPUT = document.getElementById('save-input');
const SESSION_LIST_DIV = document.getElementById('session-list');
const LOADING_MESSAGE = document.getElementById('loading-message');
const STORAGE_KEY = 'savedSessions';

// --- A. Rendering Functions ---

// Creates and returns the HTML elements for a single saved session
function createSessionElement(sessionName) {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'session-item';
    
    // Session Name Display
    const nameSpan = document.createElement('span');
    nameSpan.textContent = sessionName;
    itemDiv.appendChild(nameSpan);

    // Restore Button
    const restoreButton = document.createElement('button');
    restoreButton.textContent = 'Restore';
    restoreButton.addEventListener('click', () => restoreSession(sessionName));
    itemDiv.appendChild(restoreButton);
    
    // Delete Button (Optional, but good practice)
    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Delete';
    deleteButton.style.backgroundColor = '#dc3545'; // Simple styling
    deleteButton.style.color = 'white';
    deleteButton.addEventListener('click', () => deleteSession(sessionName));
    itemDiv.appendChild(deleteButton);
    
    return itemDiv;
}

// Fetches saved sessions and updates the UI list
function renderSessionList() {
    // Clear the loading message and previous list items
    SESSION_LIST_DIV.innerHTML = '<h4>Saved Sessions:</h4>'; 

    chrome.storage.local.get(STORAGE_KEY, (result) => {
        const allSessions = result[STORAGE_KEY] || {};
        const sessionNames = Object.keys(allSessions).sort();

        if (sessionNames.length === 0) {
            const emptyMsg = document.createElement('p');
            emptyMsg.textContent = 'No sessions saved yet.';
            SESSION_LIST_DIV.appendChild(emptyMsg);
        } else {
            sessionNames.forEach(name => {
                SESSION_LIST_DIV.appendChild(createSessionElement(name));
            });
        }
    });
}

// --- B. Action Handlers ---

// Handles the logic for saving the current set of tabs
function handleSaveSession() {
    const sessionName = SAVE_INPUT.value.trim();
    if (!sessionName) {
        alert("Please enter a name for the session.");
        return;
    }

    // 1. Get all tabs in the current window
    chrome.tabs.query({ currentWindow: true }, (tabs) => {
        // Map the tabs to a clean array of objects with only url and title
        const tabsToSave = tabs.map(tab => ({
            url: tab.url, 
            title: tab.title
        }));
        
        // 2. Send the data to the Service Worker
        chrome.runtime.sendMessage({
            action: "save_session",
            name: sessionName,
            tabs: tabsToSave
        }, (response) => {
            // 3. Handle response and update UI
            if (response && response.status === "success") {
                SAVE_INPUT.value = ''; // Clear input
                renderSessionList();    // Refresh the list
                alert(`Session "${sessionName}" saved!`);
            } else {
                alert("Error saving session. Check console for details.");
            }
        });
    });
}

// Sends a request to restore a session
function restoreSession(sessionName) {
    if (confirm(`Are you sure you want to restore "${sessionName}"? This will open new tabs.`)) {
         chrome.runtime.sendMessage({
            action: "restore_session",
            name: sessionName
        }, (response) => {
            if (response && response.status === "success") {
                // Close the popup after successful request
                window.close(); 
            } else {
                alert("Error restoring session: " + (response ? response.message : "Unknown error"));
            }
        });
    }
}

// Sends a request to delete a session
function deleteSession(sessionName) {
    if (confirm(`Are you sure you want to delete "${sessionName}"?`)) {
        chrome.runtime.sendMessage({
            action: "delete_session",
            name: sessionName
        }, (response) => {
            if (response && response.status === "success") {
                renderSessionList(); // Refresh the list
            } else {
                alert("Error deleting session.");
            }
        });
    }
}

// --- C. Event Listeners and Initialization ---

// Set up the listener for the Save button
SAVE_BUTTON.addEventListener('click', handleSaveSession);

// Initial call to load and display saved sessions when the popup opens
document.addEventListener('DOMContentLoaded', renderSessionList);