// Temporary mock Spotify data that simulates real API responses
// This provides realistic song data while you set up real Spotify credentials

const mockSpotifyData = {
  // Popular songs that would commonly be searched
  tracks: [
    {
      id: 'mock_1',
      name: 'Blinding Lights',
      artists: [{ name: 'The Weeknd' }],
      album: { 
        name: 'After Hours',
        images: [
          { url: 'https://i.scdn.co/image/ab67616d0000b273c02197671c6e2e6a0c4f2186' },
          { url: 'https://i.scdn.co/image/ab67616d00001e02c02197671c6e2e6a0c4f2186' },
          { url: 'https://i.scdn.co/image/ab67616d000048dcc02197671c6e2e6a0c4f2186' }
        ]
      },
      preview_url: 'https://p.scdn.co/mp3-preview/6967b80f4d2a1b6b7c6c6c6c6c6c6c6c6c6c6c6c',
      external_urls: { spotify: 'https://open.spotify.com/track/0VjIjW4GlULA7cjB5s6Q1r' }
    },
    {
      id: 'mock_2', 
      name: 'Watermelon Sugar',
      artists: [{ name: 'Harry Styles' }],
      album: { 
        name: 'Fine Line',
        images: [
          { url: 'https://i.scdn.co/image/ab67616d0000b273adac93040bffeda7bdcefc9c' },
          { url: 'https://i.scdn.co/image/ab67616d00001e02adac93040bffeda7bdcefc9c' },
          { url: 'https://i.scdn.co/image/ab67616d000048dcadac93040bffeda7bdcefc9c' }
        ]
      },
      preview_url: 'https://p.scdn.co/mp3-preview/7890b80f4d2a1b6b7c6c6c6c6c6c6c6c6c6c6c6c',
      external_urls: { spotify: 'https://open.spotify.com/track/6UelLqGlWMcVH1E5c4H7lY' }
    },
    {
      id: 'mock_3',
      name: 'Levitating',
      artists: [{ name: 'Dua Lipa' }],
      album: { 
        name: 'Future Nostalgia',
        images: [
          { url: 'https://i.scdn.co/image/ab67616d0000b273fe24d7084be4a5b8c9a1a7f5' },
          { url: 'https://i.scdn.co/image/ab67616d00001e02fe24d7084be4a5b8c9a1a7f5' },
          { url: 'https://i.scdn.co/image/ab67616d000048dcfe24d7084be4a5b8c9a1a7f5' }
        ]
      },
      preview_url: 'https://p.scdn.co/mp3-preview/1234b80f4d2a1b6b7c6c6c6c6c6c6c6c6c6c6c6c',
      external_urls: { spotify: 'https://open.spotify.com/track/463CkQjx2Zk1yXoBuierM9' }
    },
    {
      id: 'mock_4',
      name: 'Good 4 U',
      artists: [{ name: 'Olivia Rodrigo' }],
      album: { 
        name: 'SOUR',
        images: [
          { url: 'https://i.scdn.co/image/ab67616d0000b273a91c10fe9472d9bd89802e5a' },
          { url: 'https://i.scdn.co/image/ab67616d00001e02a91c10fe9472d9bd89802e5a' },
          { url: 'https://i.scdn.co/image/ab67616d000048dca91c10fe9472d9bd89802e5a' }
        ]
      },
      preview_url: 'https://p.scdn.co/mp3-preview/5678b80f4d2a1b6b7c6c6c6c6c6c6c6c6c6c6c6c',
      external_urls: { spotify: 'https://open.spotify.com/track/4ZtFanR9U6ndgddUvNcjcG' }
    },
    {
      id: 'mock_5',
      name: 'Stay',
      artists: [{ name: 'The Kid LAROI' }, { name: 'Justin Bieber' }],
      album: { 
        name: 'Stay',
        images: [
          { url: 'https://i.scdn.co/image/ab67616d0000b273e4ae58965b10b19a92c7e5ee' },
          { url: 'https://i.scdn.co/image/ab67616d00001e02e4ae58965b10b19a92c7e5ee' },
          { url: 'https://i.scdn.co/image/ab67616d000048dce4ae58965b10b19a92c7e5ee' }
        ]
      },
      preview_url: 'https://p.scdn.co/mp3-preview/9012b80f4d2a1b6b7c6c6c6c6c6c6c6c6c6c6c6c',
      external_urls: { spotify: 'https://open.spotify.com/track/5PjdY0CKGZdEuoNab3yDmX' }
    }
  ]
}

// Function to search mock data
export function searchMockSpotify(query, limit = 20) {
  if (!query.trim()) return []
  
  const searchTerms = query.toLowerCase().split(' ')
  
  // Filter tracks based on search query
  const filteredTracks = mockSpotifyData.tracks.filter(track => {
    const searchableText = [
      track.name,
      ...track.artists.map(artist => artist.name),
      track.album.name
    ].join(' ').toLowerCase()
    
    return searchTerms.some(term => searchableText.includes(term))
  })
  
  // If no matches, return some popular tracks
  const results = filteredTracks.length > 0 ? filteredTracks : mockSpotifyData.tracks
  
  return results.slice(0, limit)
}

export default mockSpotifyData
