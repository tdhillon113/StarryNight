import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../config/supabase'
import { spotifyAPI } from '../config/spotify'
import { Search, Music, X } from 'lucide-react'

const CreatePost = ({ setPosts }) => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image_url: ''
  })
  const [spotifyQuery, setSpotifyQuery] = useState('')
  const [spotifyResults, setSpotifyResults] = useState([])
  const [selectedTrack, setSelectedTrack] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searchingSpotify, setSearchingSpotify] = useState(false)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const searchSpotify = async (query) => {
    if (!query.trim()) {
      setSpotifyResults([])
      return
    }

    console.log('Searching Spotify with query:', query)
    setSearchingSpotify(true)
    
    try {
      const tracks = await spotifyAPI.searchTracks(query)
      console.log('Search results received:', tracks)
      setSpotifyResults(tracks)
    } catch (error) {
      console.error('Error searching Spotify:', error)
      setSpotifyResults([])
    } finally {
      setSearchingSpotify(false)
    }
  }

  const handleSpotifySearch = (e) => {
    const value = e.target.value
    setSpotifyQuery(value)
    
    console.log('Search query changed to:', value)
    
    // Debounce the search
    const timeoutId = setTimeout(() => {
      if (value.trim()) {
        console.log('Starting Spotify search for:', value)
        searchSpotify(value)
      } else {
        setSpotifyResults([])
      }
    }, 500)

    return () => clearTimeout(timeoutId)
  }

  const playPreview = (previewUrl) => {
    if (previewUrl) {
      const audio = new Audio(previewUrl)
      audio.volume = 0.3
      audio.play()
      
      // Stop after 15 seconds
      setTimeout(() => {
        audio.pause()
        audio.currentTime = 0
      }, 15000)
    }
  }

  const selectTrack = async (track) => {
    try {
      // First, check if this track already exists in our database
      const { data: existingTrack, error: searchError } = await supabase
        .from('spotify_tracks')
        .select('*')
        .eq('spotify_id', track.id)
        .single()

      let selectedTrackData;

      if (existingTrack) {
        // Track already exists, use it
        selectedTrackData = existingTrack
      } else {
        // Track doesn't exist, create a new record
        const trackData = {
          spotify_id: track.id,
          name: track.name,
          artist: track.artists[0].name,
          album: track.album?.name || null,
          image_url: track.album?.images?.[0]?.url || null,
          preview_url: track.preview_url,
          external_url: track.external_urls?.spotify || null
        }

        const { data: newTrack, error: insertError } = await supabase
          .from('spotify_tracks')
          .insert([trackData])
          .select()
          .single()

        if (insertError) {
          console.error('Error saving track to database:', insertError)
          // Still use the track data even if we can't save it
          selectedTrackData = trackData
        } else {
          selectedTrackData = newTrack
        }
      }

      setSelectedTrack(selectedTrackData)
      setSpotifyQuery('')
      setSpotifyResults([])
    } catch (error) {
      console.error('Error selecting track:', error)
      // Fallback to original track data
      setSelectedTrack({
        spotify_id: track.id,
        name: track.name,
        artist: track.artists[0].name,
        album: track.album?.name || null,
        image_url: track.album?.images?.[0]?.url || null,
        preview_url: track.preview_url
      })
      setSpotifyQuery('')
      setSpotifyResults([])
    }
  }

  const removeSelectedTrack = () => {
    setSelectedTrack(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.title.trim()) {
      alert('Please enter a title for your post')
      return
    }

    setLoading(true)
    try {
      const postData = {
        title: formData.title,
        content: formData.content || null,
        image_url: formData.image_url || null,
        spotify_track_id: selectedTrack?.id || null, // Reference to spotify_tracks table
        upvotes: 0,
        created_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('posts')
        .insert([postData])
        .select()

      if (error) throw error

      // Update posts state
      setPosts(prev => [data[0], ...prev])

      // Navigate to the new post
      navigate(`/post/${data[0].id}`)
    } catch (error) {
      console.error('Error creating post:', error)
      alert('Failed to create post. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="form-container">
      <h1 className="form-title">✨ Share Your Starry Moment ✨</h1>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title" className="form-label">
            Title 
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Give your starry photo a magical title..."
            className="form-input"
            required
          />
        </div>

                <div className="form-group">
          <label htmlFor="image_url" className="form-label">
            Image URL
          </label>
          <input
            type="url"
            id="image_url"
            name="image_url"
            value={formData.image_url}
            onChange={handleInputChange}
            placeholder="Paste the URL of your photo..."
            className="form-input"
          />
          {formData.image_url && (
            <div className="image-preview" style={{ marginTop: '0.5rem' }}>
              <p style={{ fontSize: '0.85rem', color: '#ffb3d9', marginBottom: '0.5rem' }}>
                Image Preview:
              </p>
              <img
                src={formData.image_url}
                alt="Preview"
                style={{
                  width: '100%',
                  maxHeight: '200px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  display: 'block'
                }}
                onError={(e) => {
                  console.error('Image failed to load:', formData.image_url)
                  e.target.style.display = 'none'
                  // Show error message
                  if (!e.target.nextSibling || !e.target.nextSibling.classList?.contains('error-message')) {
                    const errorMsg = document.createElement('div')
                    errorMsg.className = 'error-message'
                    errorMsg.style.cssText = 'color: #ff6b6b; fontSize: 0.8rem; marginTop: 0.5rem;'
                    errorMsg.textContent = 'Failed to load image. Please check the URL.'
                    e.target.parentNode.appendChild(errorMsg)
                  }
                }}
                onLoad={(e) => {
                  console.log('Image loaded successfully:', formData.image_url)
                  // Remove any error messages
                  const errorMsg = e.target.parentNode.querySelector('.error-message')
                  if (errorMsg) {
                    errorMsg.remove()
                  }
                  e.target.style.display = 'block'
                }}
              />
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="content" className="form-label">
            Description
          </label>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleInputChange}
            placeholder="Tell us about your photo!"
            className="form-textarea"
            rows={4}
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            Add a Soundtrack
          </label>
          <div className="spotify-search" style={{ position: 'relative' }}>
            <input
              type="text"
              value={spotifyQuery}
              onChange={handleSpotifySearch}
              placeholder="Search for a song that matches your moment..."
              className="form-input"
            />
            
            {searchingSpotify && (
              <div style={{ 
                color: '#ffb3d9', 
                padding: '0.5rem', 
                background: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '4px',
                marginTop: '0.5rem'
              }}>
                🔍 Searching Spotify...
              </div>
            )}

            {/* Debug info */}
            {spotifyQuery && !searchingSpotify && (
              <div style={{ 
                color: '#ffb3d9', 
                fontSize: '0.8rem', 
                padding: '0.25rem',
                opacity: 0.7
              }}>
                {spotifyResults.length > 0 ? `Found ${spotifyResults.length} results` : 'No results found'} for "{spotifyQuery}"
              </div>
            )}

            {spotifyResults.length > 0 && (
              <div 
                className="spotify-results" 
                style={{ 
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  background: 'rgba(10, 10, 35, 0.98)',
                  border: '1px solid rgba(255, 179, 217, 0.3)',
                  borderRadius: '8px',
                  maxHeight: '300px',
                  overflowY: 'auto',
                  zIndex: 1000,
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                  marginTop: '4px'
                }}
              >
                {spotifyResults.map((track, index) => (
                  <div
                    key={track.id}
                    className="spotify-result"
                    onClick={() => selectTrack(track)}
                    onMouseEnter={() => playPreview(track.preview_url)}
                    style={{ 
                      cursor: 'pointer',
                      padding: '12px',
                      borderBottom: index < spotifyResults.length - 1 ? '1px solid rgba(255, 179, 217, 0.1)' : 'none',
                      transition: 'all 0.2s ease',
                      ':hover': {
                        backgroundColor: 'rgba(255, 179, 217, 0.1)'
                      }
                    }}
                    onMouseOver={(e) => {
                      e.target.style.backgroundColor = 'rgba(255, 179, 217, 0.1)'
                    }}
                    onMouseOut={(e) => {
                      e.target.style.backgroundColor = 'transparent'
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '12px' 
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ 
                          fontWeight: '500', 
                          color: '#ffb3d9',
                          marginBottom: '2px'
                        }}>
                          {track.name}
                        </div>
                        <div style={{ 
                          fontSize: '0.85rem', 
                          color: '#ffb3d9', 
                          opacity: 0.8 
                        }}>
                          by {track.artists.map(artist => artist.name).join(', ')}
                        </div>
                        {track.album?.name && (
                          <div style={{ 
                            fontSize: '0.75rem', 
                            color: '#ffb3d9', 
                            opacity: 0.6 
                          }}>
                            {track.album.name}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedTrack && (
            <div className="selected-song" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px',
              background: 'rgba(255, 179, 217, 0.1)',
              border: '1px solid rgba(255, 179, 217, 0.3)',
              borderRadius: '8px',
              marginTop: '12px'
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ 
                  fontWeight: '500', 
                  color: '#ffb3d9',
                  marginBottom: '2px'
                }}>
                  {selectedTrack.name}
                </div>
                <div style={{ 
                  fontSize: '0.85rem', 
                  color: '#ffb3d9', 
                  opacity: 0.8 
                }}>
                  by {selectedTrack.artist}
                </div>
                {selectedTrack.album && (
                  <div style={{ 
                    fontSize: '0.75rem', 
                    color: '#ffb3d9', 
                    opacity: 0.6 
                  }}>
                    {selectedTrack.album}
                  </div>
                )}
              </div>
              {selectedTrack.preview_url && (
                <button
                  type="button"
                  onClick={() => playPreview(selectedTrack.preview_url)}
                  style={{
                    background: 'rgba(255, 179, 217, 0.2)',
                    border: '1px solid rgba(255, 179, 217, 0.3)',
                    color: '#ffb3d9',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.8rem'
                  }}
                >
                  Preview
                </button>
              )}
              <button
                type="button"
                onClick={removeSelectedTrack}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ff6b6b',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? 'Creating...' : 'Share Your Moment ✨'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreatePost
