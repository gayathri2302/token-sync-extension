# Installation Instructions

## Quick Start

1. **Download the Extension**
   - You have all the files in `/Users/********/****/token-sync-extension/`

2. **Create Icon Files**
   - Open `create-icons.html` in your browser
   - Three PNG files will download automatically: `icon16.png`, `icon48.png`, `icon128.png`
   - Move these icon files to the `token-sync-extension` folder

3. **Load Extension in Chrome**
   - Open Chrome browser
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the `/Users/********/****/token-sync-extension` folder
   - Extension should now appear in your toolbar!

4. **Configure the Extension**
   - Click the extension icon
   - Set your token key (e.g., `authToken`, `selectedClient`, etc.)
   - Add URL patterns for sites that should share tokens
   - Click "Save Settings"

## Example Configuration

### For your GitLab MR Dashboard:
- **Token Key**: `authToken` (or whatever key your app uses)
- **URL Patterns**:
  - `http://localhost:*` (all localhost ports)
  - `http://localhost:3000/*` (specific port)

### For multiple development servers:
- **Token Key**: `selectedClient`
- **URL Patterns**:
  - `http://localhost:3000/*`
  - `http://localhost:4001/*`
  - `http://localhost:5173/*`

## Troubleshooting

If icons are missing, the extension will still work but won't have an icon. You can:
1. Use the `create-icons.html` file to generate them
2. Or use any 16x16, 48x48, and 128x128 PNG images as placeholders

## Testing

1. Open two tabs with matching URLs
2. In one tab, update the token in localStorage
3. Check the other tab - the token should sync automatically!
4. Check browser console for sync messages

## Next Steps

- The extension is now ready to use!
- Tokens will automatically sync across all configured tabs
- You can update settings anytime by clicking the extension icon
