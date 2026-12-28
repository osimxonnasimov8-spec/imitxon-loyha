import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { API_URL } from '../../config/api'
import '../signup/signup.css'

function Login({ setUser }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (email.trim().toLowerCase() === 'admin@gmail.com' && password === '1234') {
      const adminUser = {
        id: 'admin',
        firstName: 'Admin',
        lastName: '',
        email: 'admin@gmail.com'
      }
      localStorage.setItem('isAdmin', 'true')
      localStorage.setItem('hasRegistered', 'true')
      localStorage.setItem('user', JSON.stringify(adminUser))
      if (typeof setUser === 'function') {
        setUser(adminUser)
      }
      setError('')
      navigate('/admin')
      return
    }

    fetch(`${API_URL}/users`)
      .then((res) => res.json())
      .then((users) => {
        const list = Array.isArray(users) ? users : []
        const found = list.find(
          (u) =>
            u.email &&
            u.email.toLowerCase() === email.trim().toLowerCase() &&
            u.password === password
        )

        if (!found) {
          setError("Email yoki parol noto'g'ri!")
          return
        }

        const token = btoa(`${found.id}:${found.email}:${Date.now()}`)
        const activeUser = { ...found, token }
        localStorage.removeItem('isAdmin')
        localStorage.setItem('hasRegistered', 'true')
        localStorage.setItem('user', JSON.stringify(activeUser))
        if (typeof setUser === 'function') {
          setUser(activeUser)
        }
        setError('')
        navigate('/')
      })
      .catch(() => setError("Server bilan bog'lanib bo'lmadi"))
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1 className="auth-logo">AURA CLASSIC</h1>
        <h2 className="auth-title">Kirish</h2>

        <input
          type="email"
          className="auth-inp"
          placeholder="Email manzil"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="pass-box">
          <input
            type={showPass ? 'text' : 'password'}
            className="auth-inp"
            placeholder="Parol"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="eye-btn"
            onClick={() => setShowPass(!showPass)}
            aria-label={showPass ? 'Parolni yashirish' : "Parolni ko'rsatish"}
          >
            {showPass ? <FaEyeSlash /> : <FaEye />}
          </button>
        </div>

        {error && <p className="auth-err">{error}</p>}

        <button type="submit" className="auth-btn">
          Kirish
        </button>

        <p className="auth-link">
          Akkauntingiz yo'qmi? <Link to="/register">Ro'yxatdan o'tish</Link>
        </p>
      </form>
    </div>
  )
}

export default Login