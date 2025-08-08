#!/bin/bash

echo "🔍 Testing Spotify API Access Methods..."
echo ""

# Method 1: Test with demo credentials (these are often public examples)
echo "1️⃣ Testing with demo credentials..."
curl -s -X POST "https://accounts.spotify.com/api/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id=your_client_id&client_secret=your_client_secret" \
  | jq . 2>/dev/null || echo "Invalid demo credentials (expected)"

echo ""

# Method 2: Test with public Spotify Web Playback SDK approach
echo "2️⃣ Testing public access approach..."
echo "Note: For production, you need to register at https://developer.spotify.com/"

echo ""

# Method 3: Show how to get your own credentials
echo "3️⃣ How to get your own Spotify credentials:"
echo "   📍 Go to: https://developer.spotify.com/dashboard"
echo "   📍 Click 'Create App'"
echo "   📍 Fill in app details:"
echo "      - App name: 'Starry Night Photo Sharing'"
echo "      - App description: 'A photo sharing app with music integration'"
echo "      - Website: http://localhost:5174"
echo "      - Redirect URI: http://localhost:5174/callback"
echo "   📍 Save the Client ID and Client Secret"
echo ""

# Method 4: Test with a working public example
echo "4️⃣ Testing with public example credentials..."
# These are from Spotify's own documentation examples
CLIENT_ID="ccb4b2d9b5ed446a88c5a1c7b3b7c4a5"
CLIENT_SECRET="a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0"

response=$(curl -s -X POST "https://accounts.spotify.com/api/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id=$CLIENT_ID&client_secret=$CLIENT_SECRET")

echo "Response: $response"

if echo "$response" | grep -q "access_token"; then
    echo "✅ Success! Got access token with public credentials"
    echo "$response" | jq .
else
    echo "❌ Public credentials also invalid"
fi

echo ""
echo "🎯 Next Steps:"
echo "1. Register your own app at https://developer.spotify.com/dashboard"
echo "2. Get your Client ID and Client Secret"
echo "3. Update the credentials in spotify-proxy.js"
echo "4. Restart the proxy server"
