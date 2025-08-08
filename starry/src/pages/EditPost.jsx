import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../config/supabase'
import { spotifyAPI } from '../config/spotify'
import { Search, Music, X } from 'lucide-react'

const EditPost = ({ posts, setPosts }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image_url: ''
  })
  const [spotifyQuery, setSpotifyQuery] = useState('')
  const [spotifyResults, setSpotifyResults] = useState([])
  const [selectedTrack, setSelectedTrack] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [searchingSpotify, setSearchingSpotify] = useState(false)

  useEffect(() => {
    fetchPost()
  }, [id])

  const fetchPost = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          spotify_tracks (*)
        `)
        .eq('id', id)
        .single()

      if (error) throw error

      setFormData({
        title: data.title,
        content: data.content || '',
        image_url: data.image_url || ''
      })
      setSelectedTrack(data.spotify_tracks)
    } catch (error) {
      console.error('Error fetching post:', error)
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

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
          .select('name', 'preview_url')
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

    setSaving(true)
    try {
      const updateData = {
        title: formData.title,
        content: formData.content || null,
        image_url: formData.image_url || null,
        spotify_track_id: selectedTrack?.id || null
      }

      const { data, error } = await supabase
        .from('posts')
        .update(updateData)
        .eq('id', id)
        .select(`
          *,
          spotify_tracks (*)
        `)

      if (error) throw error

      // Update posts state
      setPosts(prev => prev.map(post => 
        post.id === id ? data[0] : post
      ))

      // Navigate back to the post
      navigate(`/post/${id}`)
    } catch (error) {
      console.error('Error updating post:', error)
      alert('Failed to update post. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div>Loading post...</div>
      </div>
    )
  }

  return (
    <div className="form-container">
      <h1 className="form-title">✨ Edit Your Starry Moment ✨</h1>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title" className="form-label">
            Title *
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
            placeholder="https://example.com/your-amazing-photo.jpg"
            className="form-input"
          />
          {formData.image_url && (
            <div className="image-preview" style={{ marginTop: '0.5rem' }}>
              <img
                src={formData.image_url}
                alt="Preview"
                style={{
                  width: '100%',
                  maxHeight: '200px',
                  objectFit: 'cover',
                  borderRadius: '8px'
                }}
                onError={(e) => {
                  e.target.style.display = 'none'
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
            placeholder="Tell us about this magical moment... Where was it taken? What made it special?"
            className="form-textarea"
            rows={4}
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            🎵 Add a Soundtrack
          </label>
          <div className="spotify-search">
            <input
              type="text"
              value={spotifyQuery}
              onChange={handleSpotifySearch}
              placeholder="Search for a song that matches your moment..."
              className="form-input"
            />
            
            {searchingSpotify && (
              <div className="spotify-loading">Searching Spotify...</div>
            )}

            {spotifyResults.length > 0 && (
              <div className="spotify-results">
                {spotifyResults.map((track) => (
                  <div
                    key={track.id}
                    className="spotify-result"
                    onClick={() => selectTrack(track)}
                    onMouseEnter={() => playPreview(track.preview_url)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div style={{ fontWeight: '500' }}>{track.name}</div>
                    <div style={{ fontSize: '0.85rem', color: '#ffb3d9' }}>
                      by {track.artists.map(artist => artist.name).join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedTrack && (
            <div className="selected-song">
              <Music size={16} />
              <span 
                onClick={() => playPreview(selectedTrack.preview_url)}
                style={{ cursor: selectedTrack.preview_url ? 'pointer' : 'default' }}
              >
                {selectedTrack.name} by {selectedTrack.artist}
              </span>
              <button
                type="button"
                onClick={removeSelectedTrack}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ff6b6b',
                  cursor: 'pointer',
                  marginLeft: 'auto'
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
            onClick={() => navigate(`/post/${id}`)}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary"
          >
            {saving ? 'Saving...' : 'Update Post ✨'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default EditPost
