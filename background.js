// Background service worker for token synchronization

// Default configuration
const DEFAULT_CONFIG = {
  tokenKey: 'authToken', // The localStorage key to sync
  urls: [], // URLs that should share the token
  enabled: true
};

// Load configuration from storage
async function getConfig() {
  const result = await chrome.storage.sync.get('config');
  return result.config || DEFAULT_CONFIG;
}

// Save configuration to storage
async function saveConfig(config) {
  await chrome.storage.sync.set({ config });
}

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'TOKEN_UPDATED') {
    handleTokenUpdate(message.token, message.tokenKey, sender.tab?.id);
  } else if (message.type === 'GET_TOKEN') {
    handleGetToken(message.tokenKey, sendResponse);
    return true; // Keep channel open for async response
  } else if (message.type === 'GET_CONFIG') {
    getConfig().then(sendResponse);
    return true;
  } else if (message.type === 'UPDATE_CONFIG') {
    saveConfig(message.config).then(() => {
      sendResponse({ success: true });
      // Notify all tabs about config change
      broadcastConfigUpdate(message.config);
    });
    return true;
  }
});

// Handle token updates from any tab
async function handleTokenUpdate(token, tokenKey, sourceTabId) {
  const config = await getConfig();

  console.log('[Token Sync BG] Token update received:', { tokenKey, sourceTabId, enabled: config.enabled });

  if (!config.enabled) {
    console.log('[Token Sync BG] Extension disabled, skipping sync');
    return;
  }

  // Store the token in chrome.storage
  await chrome.storage.local.set({
    [`token_${tokenKey}`]: token,
    [`token_${tokenKey}_timestamp`]: Date.now()
  });

  console.log('[Token Sync BG] Token stored in chrome.storage');

  // Broadcast to all matching tabs except the source
  const tabs = await chrome.tabs.query({});

  console.log('[Token Sync BG] Broadcasting to tabs:', tabs.length);

  for (const tab of tabs) {
    if (tab.id === sourceTabId) continue;
    if (!tab.url) continue;

    // Check if this tab's URL matches any configured URL pattern
    const shouldSync = shouldSyncToUrl(tab.url, config.urls);
    console.log('[Token Sync BG] Tab check:', { url: tab.url, shouldSync, patterns: config.urls });

    if (shouldSync) {
      chrome.tabs.sendMessage(tab.id, {
        type: 'SYNC_TOKEN',
        token: token,
        tokenKey: tokenKey
      }).catch((err) => {
        console.log('[Token Sync BG] Failed to send to tab:', tab.id, err.message);
      });
    }
  }
}

// Handle token requests from tabs
async function handleGetToken(tokenKey, sendResponse) {
  const result = await chrome.storage.local.get([`token_${tokenKey}`]);
  sendResponse({ token: result[`token_${tokenKey}`] || null });
}

// Broadcast config updates to all tabs
async function broadcastConfigUpdate(config) {
  const tabs = await chrome.tabs.query({});

  for (const tab of tabs) {
    if (!tab.url) continue;

    chrome.tabs.sendMessage(tab.id, {
      type: 'CONFIG_UPDATED',
      config: config
    }).catch(() => {
      // Ignore errors for tabs that aren't ready
    });
  }
}

// Check if a URL should receive token sync
function shouldSyncToUrl(url, configuredUrls) {
  if (!configuredUrls || configuredUrls.length === 0) {
    // If no URLs configured, sync to all
    return true;
  }

  for (const pattern of configuredUrls) {
    if (urlMatchesPattern(url, pattern)) {
      return true;
    }
  }

  return false;
}

// Match URL against pattern (supports wildcards)
function urlMatchesPattern(url, pattern) {
  // Simple wildcard matching - convert pattern to regex
  // Escape special regex chars except *
  const regexPattern = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&') // Escape special chars
    .replace(/\\\*/g, '.*'); // Convert escaped * back to .* for wildcard

  const regex = new RegExp(`^${regexPattern}`); // Match from start, allow anything after
  const matches = regex.test(url);

  console.log('[Token Sync BG] Pattern match:', { url, pattern, regexPattern, matches });

  return matches;
}

// Initialize extension
chrome.runtime.onInstalled.addListener(async () => {
  console.log('Token Sync Extension installed');

  // Set default config if not exists
  const config = await getConfig();
  if (!config.urls) {
    await saveConfig(DEFAULT_CONFIG);
  }
});

// Listen for tab updates to inject content script if needed
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Content script will auto-inject via manifest
  }
});
