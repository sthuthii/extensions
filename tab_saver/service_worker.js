// service-worker.js

const STORAGE_KEY = 'savedSessions';

// Main listener for all messages from popup.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    
    // Need to return true to indicate that sendResponse will be called asynchronously
    if (request.action === "save_session") {
        handleSave(request.name, request.tabs, sendResponse);
        return true; 
    }
    
    if (request.action === "restore_session") {
        handleRestore(request.name, sendResponse);
        return true;
    }

    if (request.action === "delete_session") {
        handleDelete(request.name, sendResponse);
        return true;
    }
});


function handleSave(sessionName, tabsToSave, sendResponse) {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
        const allSessions = result[STORAGE_KEY] || {};
        
        // Store the tabs under the given session name
        allSessions[sessionName] = tabsToSave;
        
        chrome.storage.local.set({ [STORAGE_KEY]: allSessions }, () => {
            sendResponse({ status: "success" });
        });
    });
}

function handleRestore(sessionName, sendResponse) {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
        const allSessions = result[STORAGE_KEY] || {};
        const tabsToRestore = allSessions[sessionName];

        if (tabsToRestore && tabsToRestore.length > 0) {
            tabsToRestore.forEach((tab, index) => {
                // Create a new tab for each URL
                chrome.tabs.create({ 
                    url: tab.url,
                    active: index === 0 // Make the first tab active
                });
            });
            sendResponse({ status: "success", message: "Tabs restored." });
        } else {
            sendResponse({ status: "error", message: "Session not found." });
        }
    });
}

function handleDelete(sessionName, sendResponse) {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
        const allSessions = result[STORAGE_KEY] || {};
        
        if (allSessions[sessionName]) {
            // Remove the session key
            delete allSessions[sessionName]; 
            
            // Save the updated list back to storage
            chrome.storage.local.set({ [STORAGE_KEY]: allSessions }, () => {
                sendResponse({ status: "success" });
            });
        } else {
            sendResponse({ status: "error" });
        }
    });
}