# 🎵 How to Get Your Own Spotify API Credentials

## Quick Setup (5 minutes)

### Step 1: Go to Spotify Developer Dashboard
1. Open: https://developer.spotify.com/dashboard
2. Log in with your Spotify account (create one if needed)

### Step 2: Create a New App
1. Click "Create App" (green button)
2. Fill in the form:
   ```
   App name: Starry Night Photo Sharing
   App description: A photo sharing app with music integration
   Website: http://localhost:5174
   Redirect URIs: http://localhost:5174/callback
   Which API/SDKs are you planning to use: Web API
   ```
3. Check the terms of service box
4. Click "Save"

### Step 3: Get Your Credentials
1. Click on your newly created app
2. Click "Settings" (top right)
3. You'll see:
   - **Client ID**: Copy this (it's not secret)
   - **Client Secret**: Click "View client secret" and copy it

### Step 4: Update Your Code
Replace the credentials in `spotify-proxy.js`:

```javascript
const SPOTIFY_CLIENT_ID = 'your_client_id_here'
const SPOTIFY_CLIENT_SECRET = 'your_client_secret_here'
```

### Step 5: Test Your Setup
1. Restart the proxy server:
   ```bash
   node spotify-proxy.js
   ```
2. You should see: "✅ Server ready! You can now search for songs."

## Alternative: Use Mock Data
If you want to skip Spotify setup for now, the app automatically uses realistic mock song data as a fallback. You'll see popular songs like:
- Blinding Lights by The Weeknd
- Watermelon Sugar by Harry Styles
- Levitating by Dua Lipa
- And more...

## Troubleshooting

### "invalid_client" error
- Double-check your Client ID and Client Secret
- Make sure there are no extra spaces
- Verify your app is saved on Spotify Developer Dashboard

### "CORS" error
- This is expected when calling Spotify directly from browser
- Use the proxy server (spotify-proxy.js) to bypass this

### Port 3001 in use
- The proxy server might already be running
- Kill it with: `pkill -f "node spotify-proxy"`
- Then restart: `node spotify-proxy.js`

## Need Help?
- Spotify API Docs: https://developer.spotify.com/documentation/web-api
- Your app dashboard: https://developer.spotify.com/dashboard
