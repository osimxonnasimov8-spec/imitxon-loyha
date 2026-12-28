import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { API_URL } from '../../config/api'
import './signup.css'

function SignUp() {
  const navigate = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    fetch(`${API_URL}/users`)
      .then((res) => res.json())
      .then((users) => {
        const list = Array.isArray(users) ? users : []
        const exists = list.find(
          (u) => u.email && u.email.toLowerCase() === email.trim().toLowerCase()
        )
        if (exists) {
          setError("Bu email allaqachon ro'yxatdan o'tgan!")
          return
        }

        fetch(`${API_URL}/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            password
          })
        })
          .then((res) => res.json())
          .then(() => {
            localStorage.setItem('hasRegistered', 'true')
            setError('')
            navigate('/login')
          })
          .catch(() => setError("Ro'yxatdan o'tishda xatolik yuz berdi"))
      })
      .catch(() => setError("Server bilan bog'lanib bo'lmadi"))
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1 className="auth-logo">AURA CLASSIC</h1>
        <h2 className="auth-title">Ro'yxatdan o'tish</h2>

        <div className="auth-row">
          <input
            type="text"
            className="auth-inp"
            placeholder="Ism"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
          <input
            type="text"
            className="auth-inp"
            placeholder="Familiya"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>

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
          Ro'yxatdan o'tish
        </button>

        <p className="auth-link">
          Akkauntingiz bormi? <Link to="/login">Kirish</Link>
        </p>
      </form>
    </div>
  )
}

export default SignUp