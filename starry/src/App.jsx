import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import CreatePost from './pages/CreatePost'
import PostDetail from './pages/PostDetail'
import EditPost from './pages/EditPost'
import './App.css'

function App() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  return (
    <Router>
      <div className="app">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home posts={posts} setPosts={setPosts} />} />
            <Route path="/create" element={<CreatePost setPosts={setPosts} />} />
            <Route path="/post/:id" element={<PostDetail posts={posts} setPosts={setPosts} />} />
            <Route path="/edit/:id" element={<EditPost posts={posts} setPosts={setPosts} />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
