#!/bin/bash

echo "🎵 Spotify Credentials Setup Helper"
echo "=================================="
echo ""

# Check if credentials file exists
if [ ! -f "spotify-credentials.env" ]; then
    echo "📝 Creating spotify-credentials.env file..."
    cat > spotify-credentials.env << EOL
# Add your Spotify API credentials here
# Get them from: https://developer.spotify.com/dashboard

SPOTIFY_CLIENT_ID=your_client_id_here
SPOTIFY_CLIENT_SECRET=your_client_secret_here
EOL
    echo "✅ Created spotify-credentials.env"
fi

echo "📖 Current credentials:"
cat spotify-credentials.env
echo ""

# Check if user wants to update credentials
read -p "Do you want to update your credentials? (y/N): " update_creds

if [[ $update_creds =~ ^[Yy]$ ]]; then
    echo ""
    echo "📝 Enter your new credentials:"
    read -p "Client ID: " new_client_id
    read -p "Client Secret: " new_client_secret
    
    # Update the env file
    cat > spotify-credentials.env << EOL
# Spotify API credentials from https://developer.spotify.com/dashboard
SPOTIFY_CLIENT_ID=$new_client_id
SPOTIFY_CLIENT_SECRET=$new_client_secret
EOL
    
    # Update the proxy file
    if [ -f "spotify-proxy.js" ]; then
        echo "🔄 Updating spotify-proxy.js..."
        sed -i.bak "s/const SPOTIFY_CLIENT_ID = .*/const SPOTIFY_CLIENT_ID = '$new_client_id'/" spotify-proxy.js
        sed -i.bak "s/const SPOTIFY_CLIENT_SECRET = .*/const SPOTIFY_CLIENT_SECRET = '$new_client_secret'/" spotify-proxy.js
        echo "✅ Updated spotify-proxy.js"
    fi
    
    echo ""
    echo "✅ Credentials updated!"
    echo "🚀 Now run: node spotify-proxy.js"
else
    echo ""
    echo "💡 To get your credentials:"
    echo "   1. Go to https://developer.spotify.com/dashboard"
    echo "   2. Create a new app"
    echo "   3. Copy your Client ID and Client Secret"
    echo "   4. Run this script again to update them"
fi

echo ""
echo "📋 Quick test commands:"
echo "   node spotify-proxy.js          # Start the proxy server"
echo "   npm run dev                     # Start the web app"
echo "   curl 'localhost:3001/api/search?q=test'  # Test the API"
