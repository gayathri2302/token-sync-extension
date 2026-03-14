// Content script for token synchronization

let config = null;
let isInitialized = false;

console.log('[Token Sync Content] Script loaded on:', window.location.href);

// Initialize the content script
async function initialize() {
  if (isInitialized) {
    console.log('[Token Sync Content] Already initialized');
    return;
  }

  console.log('[Token Sync Content] Initializing...');

  // Get configuration from background
  config = await new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: 'GET_CONFIG' }, (response) => {
      console.log('[Token Sync Content] Config received:', response);
      resolve(response);
    });
  });

  if (!config.enabled) {
    console.log('[Token Sync Content] Extension disabled');
    return;
  }

  // Check if current URL should be synced
  const shouldSync = shouldSyncCurrentUrl();
  console.log('[Token Sync Content] Should sync this URL?', shouldSync, 'URL:', window.location.href, 'Patterns:', config.urls);

  if (!shouldSync) return;

  isInitialized = true;
  console.log('[Token Sync Content] Initialized successfully');

  // Check if token already exists in localStorage
  const existingToken = localStorage.getItem(config.tokenKey);
  console.log('[Token Sync Content] Existing token in localStorage:', existingToken ? 'Found' : 'Not found');

  if (existingToken) {
    // Notify background about existing token
    console.log('[Token Sync Content] Notifying background about existing token');
    notifyTokenUpdate(existingToken);
  }

  // Request latest token from background (in case other tabs have a newer one)
  requestLatestToken();

  // Monitor localStorage changes
  monitorLocalStorage();
}

// Check if current URL matches configured patterns
function shouldSyncCurrentUrl() {
  if (!config.urls || config.urls.length === 0) {
    return true; // Sync all URLs if none specified
  }

  const currentUrl = window.location.href;
  return config.urls.some(pattern => urlMatchesPattern(currentUrl, pattern));
}

// Match URL against pattern
function urlMatchesPattern(url, pattern) {
  const regexPattern = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(url);
}

// Request the latest token from background storage
async function requestLatestToken() {
  const response = await new Promise((resolve) => {
    chrome.runtime.sendMessage({
      type: 'GET_TOKEN',
      tokenKey: config.tokenKey
    }, resolve);
  });

  if (response && response.token) {
    // Update localStorage with the latest token
    updateLocalStorageToken(response.token);
  }
}

// Monitor localStorage for token changes
function monitorLocalStorage() {
  console.log('[Token Sync Content] Setting up localStorage monitoring for key:', config.tokenKey);

  // Store original setItem
  const originalSetItem = localStorage.setItem;

  // Override setItem to detect token changes
  localStorage.setItem = function(key, value) {
    console.log('[Token Sync Content] localStorage.setItem called:', key);
    const result = originalSetItem.apply(this, arguments);

    // If the token key was updated, notify background
    if (key === config.tokenKey) {
      console.log('[Token Sync Content] Token key updated via setItem');
      notifyTokenUpdate(value);
    }

    return result;
  };

  console.log('[Token Sync Content] localStorage.setItem override installed');

  // Also listen for storage events from same origin
  window.addEventListener('storage', (e) => {
    console.log('[Token Sync Content] Storage event:', e.key);
    if (e.key === config.tokenKey && e.newValue) {
      console.log('[Token Sync Content] Token key updated via storage event');
      notifyTokenUpdate(e.newValue);
    }
  });
}

// Notify background script of token update
function notifyTokenUpdate(token) {
  console.log('[Token Sync Content] Notifying background of token update:', { tokenKey: config.tokenKey, token: token?.substring(0, 20) + '...' });

  chrome.runtime.sendMessage({
    type: 'TOKEN_UPDATED',
    token: token,
    tokenKey: config.tokenKey
  }).catch((err) => {
    console.error('[Token Sync Content] Failed to notify background:', err);
  });
}

// Update localStorage with synced token
function updateLocalStorageToken(token) {
  console.log('[Token Sync Content] Updating localStorage with synced token:', { tokenKey: config.tokenKey, token: token?.substring(0, 20) + '...' });

  try {
    const currentToken = localStorage.getItem(config.tokenKey);
    console.log('[Token Sync Content] Current token:', currentToken?.substring(0, 20) + '...');

    // Only update if token is different
    if (currentToken !== token) {
      // Directly set the token without monitoring to avoid circular updates
      localStorage.setItem(config.tokenKey, token);

      console.log('[Token Sync Content] Token synchronized from another tab');

      // Dispatch custom event for app to react to token change
      window.dispatchEvent(new CustomEvent('tokenSynced', {
        detail: { token, tokenKey: config.tokenKey }
      }));
    } else {
      console.log('[Token Sync Content] Token already matches, no update needed');
    }
  } catch (error) {
    console.error('[Token Sync Content] Failed to update token:', error);
  }
}

// Listen for messages from background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[Token Sync Content] Message received:', message.type);

  if (message.type === 'SYNC_TOKEN') {
    console.log('[Token Sync Content] Syncing token to localStorage');
    updateLocalStorageToken(message.token);
  } else if (message.type === 'CONFIG_UPDATED') {
    console.log('[Token Sync Content] Config updated');
    config = message.config;
    if (config.enabled && shouldSyncCurrentUrl()) {
      if (!isInitialized) {
        initialize();
      }
    }
  }
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  initialize();
}
