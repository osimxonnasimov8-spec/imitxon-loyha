import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './admin.css'

function AdminLogin() {
  const navigate = useNavigate()
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = (e) => {
    e.preventDefault()

    if (login.trim() === 'admin' && password === '1234') {
      localStorage.setItem('isAdmin', 'true')
      setError('')
      navigate('/admin')
    } else {
      setError("Admin login yoki parol noto'g'ri!")
    }
  }

  return (
    <div className="container login-box">
      <form className="admin-form" onSubmit={handleLogin}>
        <h2 className="title">Admin Panelga Kirish</h2>

        <input
          type="text"
          className="admin-inp"
          placeholder="Admin login (admin)"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          required
        />

        <input
          type="password"
          className="admin-inp"
          placeholder="Admin parol (1234)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="err-text">{error}</p>}

        <button type="submit" className="btn">
          Kirish
        </button>
      </form>
    </div>
  )
}

export default AdminLogin