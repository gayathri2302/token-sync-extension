// Popup script for configuration UI

let config = {
  tokenKey: 'authToken',
  urls: [],
  enabled: true
};

// Load configuration on popup open
document.addEventListener('DOMContentLoaded', async () => {
  await loadConfig();
  renderUrlList();
  
  // Set up event listeners
  document.getElementById('enableToggle').addEventListener('change', handleToggleChange);
  document.getElementById('addUrlBtn').addEventListener('click', handleAddUrl);
  document.getElementById('saveBtn').addEventListener('click', handleSave);
  document.getElementById('newUrl').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAddUrl();
  });
});

// Load configuration from storage
async function loadConfig() {
  const response = await chrome.runtime.sendMessage({ type: 'GET_CONFIG' });
  if (response) {
    config = response;
    document.getElementById('enableToggle').checked = config.enabled;
    document.getElementById('tokenKey').value = config.tokenKey || 'authToken';
  }
}

// Render URL list
function renderUrlList() {
  const urlList = document.getElementById('urlList');
  urlList.innerHTML = '';
  
  if (config.urls.length === 0) {
    urlList.innerHTML = '<p class="help-text" style="margin: 8px 0;">No URLs configured. All URLs will be synced.</p>';
    return;
  }
  
  config.urls.forEach((url, index) => {
    const item = document.createElement('div');
    item.className = 'url-item';
    item.innerHTML = `
      <span>${url}</span>
      <button data-index="${index}">Remove</button>
    `;
    item.querySelector('button').addEventListener('click', () => handleRemoveUrl(index));
    urlList.appendChild(item);
  });
}

// Handle toggle change
function handleToggleChange(e) {
  config.enabled = e.target.checked;
}

// Handle add URL
function handleAddUrl() {
  const input = document.getElementById('newUrl');
  const url = input.value.trim();
  
  if (!url) {
    showStatus('Please enter a URL pattern', 'error');
    return;
  }
  
  if (config.urls.includes(url)) {
    showStatus('URL pattern already exists', 'error');
    return;
  }
  
  config.urls.push(url);
  input.value = '';
  renderUrlList();
  showStatus('URL pattern added. Click Save to apply.', 'success');
}

// Handle remove URL
function handleRemoveUrl(index) {
  config.urls.splice(index, 1);
  renderUrlList();
  showStatus('URL pattern removed. Click Save to apply.', 'success');
}

// Handle save
async function handleSave() {
  const tokenKey = document.getElementById('tokenKey').value.trim();
  
  if (!tokenKey) {
    showStatus('Please enter a token key', 'error');
    return;
  }
  
  config.tokenKey = tokenKey;
  
  try {
    await chrome.runtime.sendMessage({
      type: 'UPDATE_CONFIG',
      config: config
    });
    
    showStatus('Settings saved successfully!', 'success');
  } catch (error) {
    showStatus('Failed to save settings', 'error');
  }
}

// Show status message
function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = `status ${type}`;
  status.classList.remove('hidden');
  
  setTimeout(() => {
    status.classList.add('hidden');
  }, 3000);
}
