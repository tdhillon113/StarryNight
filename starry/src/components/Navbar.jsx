import { Link } from 'react-router-dom'
import { Stars, Plus } from 'lucide-react'

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="logo">
          <Stars size={28} />
          StarryNight
        </Link>
        <div className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/create" className="create-btn">
            <Plus size={18} style={{ marginRight: '0.5rem' }} />
            Create Post
          </Link>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
