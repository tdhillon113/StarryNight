import express from 'express'
import cors from 'cors'
import fetch from 'node-fetch'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

let accessToken = null
let tokenExpiration = null

const SPOTIFY_CLIENT_ID = '1e956a7b85b44bb49b1e10c8cf0e6b4b'
const SPOTIFY_CLIENT_SECRET = '9c1d17e3e28146ff8faa94e24bd2e5ce'

// Get Spotify access token
async function getAccessToken() {
  const currentTime = Date.now()
  
  // Check if we have a valid token
  if (accessToken && tokenExpiration && currentTime < tokenExpiration) {
    return accessToken
  }

  try {
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString('base64')}`
      },
      body: 'grant_type=client_credentials'
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    accessToken = data.access_token
    tokenExpiration = currentTime + (data.expires_in * 1000) - 60000 // Refresh 1 minute early

    console.log('✓ Got new Spotify access token')
    return accessToken
  } catch (error) {
    console.error('Failed to get access token:', error)
    return null
  }
}

// Search endpoint
app.get('/api/search', async (req, res) => {
  const { q, limit = 20 } = req.query
  
  if (!q) {
    return res.status(400).json({ error: 'Query parameter q is required' })
  }

  console.log(`🔍 Searching for: "${q}"`)

  try {
    const token = await getAccessToken()
    if (!token) {
      return res.status(500).json({ error: 'Failed to get Spotify access token' })
    }

    const response = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track&limit=${limit}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )

    if (!response.ok) {
      throw new Error(`Spotify API error: ${response.status}`)
    }

    const data = await response.json()
    console.log(`✓ Found ${data.tracks.items.length} tracks`)
    
    res.json(data)
  } catch (error) {
    console.error('Search error:', error)
    res.status(500).json({ error: 'Failed to search Spotify' })
  }
})

app.listen(PORT, () => {
  console.log(`🎵 Spotify proxy server running on http://localhost:${PORT}`)
  console.log('🔑 Attempting to get initial access token...')
  getAccessToken().then(token => {
    if (token) {
      console.log('✅ Server ready! You can now search for songs.')
    } else {
      console.log('❌ Failed to get access token. Check your credentials.')
    }
  })
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`❌ Port ${PORT} is already in use. Server may already be running.`)
  } else {
    console.error('❌ Server error:', err)
  }
})