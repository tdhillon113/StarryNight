import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../config/supabase'
import { Calendar, Heart, Music, Edit, Trash2, MessageCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const PostDetail = ({ posts, setPosts }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [commentLoading, setCommentLoading] = useState(false)

  useEffect(() => {
    fetchPost()
    fetchComments()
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

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows returned - post doesn't exist
          console.error('Post not found:', id)
          setPost(null)
          return
        }
        throw error
      }
      setPost(data)
    } catch (error) {
      console.error('Error fetching post:', error)
      setPost(null)
    } finally {
      setLoading(false)
    }
  }

  const fetchComments = async () => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('post_id', id)
        .order('created_at', { ascending: true })

      if (error) throw error
      setComments(data || [])
    } catch (error) {
      console.error('Error fetching comments:', error)
    }
  }

  const handleUpvote = async () => {
    if (!post) return

    try {
      const newUpvotes = post.upvotes + 1
      
      const { error } = await supabase
        .from('posts')
        .update({ upvotes: newUpvotes })
        .eq('id', post.id)

      if (error) throw error

      setPost(prev => ({ ...prev, upvotes: newUpvotes }))
      
      // Update posts in parent state
      setPosts(prev => prev.map(p => 
        p.id === post.id ? { ...p, upvotes: newUpvotes } : p
      ))
    } catch (error) {
      console.error('Error upvoting post:', error)
    }
  }

  const handleDeletePost = async () => {
    try {
      // First delete all comments
      await supabase
        .from('comments')
        .delete()
        .eq('post_id', post.id)

      // Then delete the post
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', post.id)

      if (error) throw error

      // Update posts state
      setPosts(prev => prev.filter(p => p.id !== post.id))
      
      navigate('/')
    } catch (error) {
      console.error('Error deleting post:', error)
      alert('Failed to delete post')
    }
  }

  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    
    if (!newComment.trim()) return

    // Check if post exists before trying to comment
    if (!post || !post.id) {
      alert('Cannot add comment: Post not found')
      return
    }

    console.log('Attempting to comment on post:', post.id, 'Type:', typeof post.id)
    console.log('Post data:', post)

    setCommentLoading(true)
    try {
      const commentData = {
        post_id: parseInt(post.id), // Ensure it's an integer
        content: newComment,
        author: 'Anonymous', // In a real app, you'd have user authentication
      }

      console.log('Comment data being sent:', commentData)

      const { data, error } = await supabase
        .from('comments')
        .insert([commentData])
        .select()

      if (error) {
        console.error('Comment error details:', error)
        if (error.code === '23503') {
          alert(`Cannot add comment: The post with ID ${post.id} doesn't exist in the database. Please check if the post was created successfully.`)
          // Refresh the post data
          await fetchPost()
          return
        }
        throw error
      }

      console.log('Comment created successfully:', data[0])
      setComments(prev => [...prev, data[0]])
      setNewComment('')
    } catch (error) {
      console.error('Error adding comment:', error)
      alert('Failed to add comment: ' + (error.message || 'Unknown error'))
    } finally {
      setCommentLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div>Loading post...</div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="empty-state">
        <h2>Post not found</h2>
        <Link to="/" className="btn btn-primary">Back to Home</Link>
      </div>
    )
  }

  return (
    <div className="post-detail">
      <div className="post-detail-header">
        <h1 className="post-detail-title">{post.title}</h1>
        
        <div className="post-detail-meta">
          <div className="meta-item">
            <Calendar size={16} />
            {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
          </div>
          <div className="meta-item">
            <Heart size={16} />
            {post.upvotes} upvotes
          </div>
          <div className="meta-item">
            <MessageCircle size={16} />
            {comments.length} comments
          </div>
        </div>
      </div>

      {post.image_url && (
        <img
          src={post.image_url}
          alt={post.title}
          className="post-detail-image"
        />
      )}

      {post.content && (
        <div className="post-detail-content">
          <p>{post.content}</p>
        </div>
      )}

      {post.spotify_tracks && (
        <div className="music-info" style={{ 
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
          padding: '1.5rem',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Music size={20} />
            <span style={{ fontWeight: '600' }}>Soundtrack for this moment</span>
          </div>
          <div style={{ fontSize: '1.1rem' }}>
            🎵 <strong>{post.spotify_tracks.name}</strong> by {post.spotify_tracks.artist}
          </div>
          {post.spotify_tracks.preview_url && (
            <audio
              controls
              src={post.spotify_tracks.preview_url}
              style={{ width: '100%', marginTop: '1rem' }}
            >
              Your browser does not support the audio element.
            </audio>
          )}
        </div>
      )}

      <div className="post-actions">
        <button
          onClick={handleUpvote}
          className="upvote-btn"
        >
          <Heart size={20} />
          Upvote ({post.upvotes})
        </button>
        
        <Link
          to={`/edit/${post.id}`}
          className="btn btn-secondary"
        >
          <Edit size={18} />
          Edit
        </Link>
        
        <button
          onClick={handleDeletePost}
          className="btn btn-danger"
        >
          <Trash2 size={18} />
          Delete
        </button>
      </div>

      <div className="comments-section">
        <h3 className="comments-title">Comments ({comments.length})</h3>
        
        <form onSubmit={handleCommentSubmit} className="comment-form">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your thoughts about this starry moment..."
            className="comment-input"
            rows={3}
          />
          <button
            type="submit"
            disabled={commentLoading || !newComment.trim()}
            className="btn btn-primary"
          >
            {commentLoading ? 'Adding...' : 'Add Comment'}
          </button>
        </form>

        <div className="comments-list">
          {comments.length === 0 ? (
            <p style={{ color: '#ffb3d9', textAlign: 'center', padding: '2rem' }}>
              No comments yet. Be the first to share your thoughts!
            </p>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="comment">
                <div className="comment-meta">
                  <strong>{comment.author}</strong> • {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                </div>
                <div className="comment-text">{comment.content}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default PostDetail
