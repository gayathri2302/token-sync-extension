# Token Sync Chrome Extension

A Chrome extension that automatically synchronizes authentication tokens across multiple tabs for specified URLs.

## Features

- 🔄 **Automatic Token Sync**: Tokens are automatically synchronized across all tabs
- 🎯 **URL Pattern Matching**: Configure specific URLs that should share tokens
- 🔐 **Secure Storage**: Uses Chrome's storage API for secure token management
- ⚡ **Real-time Updates**: Instant synchronization when tokens change
- 🎨 **Easy Configuration**: Simple popup UI for managing settings

## Installation

1. Clone or download this extension to your local machine
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right corner)
4. Click "Load unpacked"
5. Select the `token-sync-extension` folder
6. The extension icon should appear in your toolbar

## Configuration

1. Click the extension icon in your toolbar
2. Configure the following settings:

### Token Key
- Enter the localStorage key where your token is stored (e.g., `authToken`, `token`, `accessToken`)
- This is the key that will be synchronized across tabs

### URL Patterns
- Add URL patterns that should share the token
- Use `*` as a wildcard (e.g., `https://example.com/*`, `http://localhost:*`)
- Leave empty to sync tokens across ALL URLs
- Examples:
  - `http://localhost:3000/*` - All localhost:3000 pages
  - `https://*.example.com/*` - All subdomains of example.com
  - `https://api.example.com/*` - Specific subdomain

3. Click "Save Settings" to apply your configuration

## How It Works

1. **Token Detection**: The extension monitors localStorage changes for your configured token key
2. **Synchronization**: When a token is updated in one tab, it's automatically synced to all other matching tabs
3. **Pattern Matching**: Only tabs matching your configured URL patterns receive the token
4. **Real-time**: Changes are propagated instantly across all tabs

## Usage Example

### Scenario: Syncing tokens across localhost ports

If you have multiple development servers running:
- Frontend: `http://localhost:3000`
- Backend Dashboard: `http://localhost:4001`
- Admin Panel: `http://localhost:5000`

**Configuration:**
- Token Key: `authToken`
- URL Patterns:
  - `http://localhost:3000/*`
  - `http://localhost:4001/*`
  - `http://localhost:5000/*`

Now when you log in on any of these apps, the token will automatically sync to all other tabs!

## API for Your Application

Your application can listen for token sync events:

```javascript
// Listen for token synchronization
window.addEventListener('tokenSynced', (event) => {
  console.log('Token synced:', event.detail.token);
  console.log('Token key:', event.detail.tokenKey);
  
  // Refresh your app state, update headers, etc.
  updateAuthState(event.detail.token);
});
```

## Troubleshooting

### Token not syncing?
1. Check that the extension is enabled
2. Verify the token key matches your localStorage key exactly
3. Ensure URL patterns match your current URLs
4. Check browser console for any errors

### Extension not working?
1. Reload the extension from `chrome://extensions/`
2. Refresh all tabs
3. Check that you have the latest version

## Security Notes

- Tokens are stored in Chrome's local storage (not synced across devices)
- Only tabs matching your URL patterns can access synced tokens
- The extension requires `storage` and `tabs` permissions
- Review the source code - it's fully transparent!

## Development

### File Structure
```
token-sync-extension/
├── manifest.json       # Extension configuration
├── background.js       # Service worker for token sync
├── content.js          # Content script injected into pages
├── popup.html          # Settings UI
├── popup.js            # Settings UI logic
└── README.md          # This file
```

### Testing
1. Make changes to the code
2. Go to `chrome://extensions/`
3. Click the refresh icon on the extension card
4. Test in your target URLs

## License

MIT License - Feel free to modify and use as needed!

## Support

For issues or questions, check the browser console for error messages and verify your configuration matches your application's setup.
