import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../config/supabase'
import { Search, Calendar, Heart, MessageCircle, Music, Stars } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

// PostCard component with audio preview
const PostCard = ({ post }) => {
  const audioRef = useRef(null)

  const handleMouseEnter = () => {
    if (post.spotify_tracks?.preview_url) {
      audioRef.current.src = post.spotify_tracks.preview_url
      audioRef.current.volume = 0.3
      audioRef.current.play().catch(error => {
        console.log('Audio play failed:', error)
      })
    }
  }

  const handleMouseLeave = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
  }

  return (
    <Link 
      to={`/post/${post.id}`} 
      className="post-card"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {post.image_url && (
        <img
          src={post.image_url}
          alt={post.title}
          className="post-image"
        />
      )}
      
      <div className="post-content">
        <h3 className="post-title">{post.title}</h3>
        
        <div className="post-meta">
          <div className="post-date">
            <Calendar size={16} />
            {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
          </div>
        </div>

        <div className="post-stats">
          <div className="stat-item">
            <Heart size={16} />
            {post.upvotes}
          </div>
          <div className="stat-item">
            <MessageCircle size={16} />
            {post.comments_count || 0}
          </div>
        </div>

        {post.spotify_tracks && (
          <div className="music-info">
            <Music size={16} />
            <span>
              🎵 {post.spotify_tracks.name} by {post.spotify_tracks.artist}
              {post.spotify_tracks.preview_url ? ' (Hover to preview)' : ' (No preview)'}
            </span>
          </div>
        )}
      </div>
      <audio ref={audioRef} />
    </Link>
  )
}

const Home = ({ posts, setPosts }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredPosts, setFilteredPosts] = useState([])

  useEffect(() => {
    fetchPosts()
  }, [])

  useEffect(() => {
    filterPosts()
  }, [posts, searchTerm])

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          spotify_tracks (
            id,
            spotify_id,
            name,
            artist,
            album,
            image_url,
            preview_url,
            external_url
          )
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      setPosts(data || [])
    } catch (error) {
      console.error('Error fetching posts:', error)
    }
  }

  const filterPosts = () => {
    let filtered = posts.filter(post =>
      post.title.toLowerCase().includes(searchTerm.toLowerCase())
    )

    // Always sort by newest first (created_at descending)
    filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

    setFilteredPosts(filtered)
  }

  return (
    <div className="home">
      <div className="home-header">
        <h1 className="home-title">✨ The Community of Stars ✨</h1>
        <p className="home-subtitle">
          Share photos of starry moments with others!
        </p>
      </div>

      <div className="controls">
        <div className="search-container">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search posts by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="empty-state">
          <h2 className="empty-state-title">No posts found</h2>
          <p>Be the first to share your photos!</p>
          <Link to="/create" className="btn btn-primary">
            Create First Post
          </Link>
        </div>
      ) : (
        <div className="posts-grid">
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Home
