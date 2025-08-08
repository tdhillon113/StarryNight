// Spotify Web API configuration
import { searchMockSpotify } from './mockSpotifyData.js'

const CLIENT_ID = '1e956a7b85b44bb49b1e10c8cf0e6b4b'
const CLIENT_SECRET = '9c1d17e3e28146ff8faa94e24bd2e5ce'

class SpotifyAPI {
  constructor() {
    this.accessToken = null
    this.tokenExpiration = null
  }

  async getAccessToken() {
    // Check if we have a valid token
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken
    }

    try {
      console.log('Getting new Spotify access token...')
      
      // Try a direct approach with fetch and proper headers
      const credentials = btoa(`${CLIENT_ID}:${CLIENT_SECRET}`)
      
      const response = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${credentials}`,
          'Origin': window.location.origin
        },
        body: 'grant_type=client_credentials',
        mode: 'cors'
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      if (!data.access_token) {
        throw new Error('No access token received from Spotify')
      }
      
      this.accessToken = data.access_token
      this.tokenExpiry = Date.now() + (data.expires_in * 1000)
      
      console.log('Spotify access token obtained successfully')
      return this.accessToken
    } catch (error) {
      console.error('Direct Spotify API failed:', error)
      console.log('This is expected due to CORS. Trying alternative methods...')
      return this.getTokenWithProxy()
    }
  }

  async getTokenWithProxy() {
    // Try using our local proxy if available
    try {
      const response = await fetch('http://localhost:3001/api/token', {
        method: 'GET'
      })
      
      if (response.ok) {
        const data = await response.json()
        this.accessToken = data.access_token
        this.tokenExpiry = Date.now() + (data.expires_in * 1000)
        console.log('Got token from local proxy')
        return this.accessToken
      }
    } catch (error) {
      console.log('Local proxy not available, using mock data')
    }
    
    return null
  }

  async searchTracks(query, limit = 20) {
    console.log('Searching for tracks:', query)
    
    if (!query.trim()) {
      return []
    }
    
    // First try local proxy if available
    try {
      const response = await fetch(`http://localhost:3001/api/search?q=${encodeURIComponent(query)}&limit=${limit}`)
      
      if (response.ok) {
        const data = await response.json()
        console.log('Got data from local proxy:', data)
        
        if (data.tracks && data.tracks.items) {
          const tracks = data.tracks.items.map(track => ({
            id: track.id,
            name: track.name,
            artists: track.artists,
            album: track.album,
            preview_url: track.preview_url,
            external_urls: track.external_urls
          }))
          
          console.log(`Successfully fetched ${tracks.length} tracks from local proxy`)
          return tracks
        }
      }
    } catch (error) {
      console.log('Local proxy not available:', error.message)
    }
    
    // Try direct Spotify API (will likely fail due to CORS)
    const token = await this.getAccessToken()
    if (token) {
      try {
        const response = await fetch(
          `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=${limit}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Origin': window.location.origin
            },
            mode: 'cors'
          }
        )

        if (response.ok) {
          const data = await response.json()
          console.log('Got data from direct Spotify API:', data)
          
          if (data.tracks && data.tracks.items) {
            const tracks = data.tracks.items.map(track => ({
              id: track.id,
              name: track.name,
              artists: track.artists,
              album: track.album,
              preview_url: track.preview_url,
              external_urls: track.external_urls
            }))
            
            console.log(`Successfully fetched ${tracks.length} tracks from Spotify API`)
            return tracks
          }
        }
      } catch (error) {
        console.log('Direct Spotify API failed (expected due to CORS):', error.message)
      }
    }
    
    // Fall back to showing a helpful message
    console.log('All methods failed, showing setup instructions')
    return this.fallbackSearch(query, limit)
  }

  // Realistic mock data fallback
  fallbackSearch(query, limit = 20) {
    console.warn('Using realistic mock data - set up Spotify API for real songs')
    
    // Use mock data that feels like real Spotify results
    const mockResults = searchMockSpotify(query, limit)
    
    if (mockResults.length > 0) {
      console.log(`Found ${mockResults.length} mock songs for "${query}"`)
      return mockResults
    }
    
    // If no mock results, show setup instructions
    return [
      {
        id: 'setup-1',
        name: '� Real Spotify API Setup',
        artists: [{ name: 'Get your credentials at developer.spotify.com' }],
        album: { 
          name: 'Replace CLIENT_ID and CLIENT_SECRET in spotify.js',
          images: []
        },
        preview_url: null,
        external_urls: { spotify: 'https://developer.spotify.com/dashboard' }
      }
    ]
  }
}

export const spotifyAPI = new SpotifyAPI()
