import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiCamera, FiPhone, FiStar } from 'react-icons/fi'
import { API_URL } from '../../config/api'
import {
  fetchAllReviews,
  createReview,
  removeReview,
  replyToReview
} from '../../utils/reviewsApi'
import './profile.css'

function safeParseJson(raw, fallback) {
  if (!raw) return fallback
  try {
    return JSON.parse(raw)
  } catch (_) {
    return fallback
  }
}

function sanitizeName(value) {
  return String(value || '')
    .replace(/[^A-Za-zА-Яа-яЁёЎўҚқҒғҲҳʻ’'\-\s]/g, '')
    .slice(0, 15)
}

function sanitizePhone(value) {
  return String(value || '')
    .replace(/\D/g, '')
    .slice(0, 15)
}

function Profile({ user, setUser, isAdmin }) {
  const navigate = useNavigate()
  const toastTimerRef = useRef(null)

  const [activeTab, setActiveTab] = useState('info')

  const [firstName, setFirstName] = useState(() =>
    sanitizeName(user?.firstName || '')
  )
  const [lastName, setLastName] = useState(() =>
    sanitizeName(user?.lastName || '')
  )
  const [phone, setPhone] = useState(() => sanitizePhone(user?.phone || ''))
  const [avatar, setAvatar] = useState(user?.avatar || '')
  const [savedMsg, setSavedMsg] = useState('')

  const [suits, setSuits] = useState([])
  const [selectedSuitId, setSelectedSuitId] = useState('')

  const [reviews, setReviews] = useState([])
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [adminReplyInputs, setAdminReplyInputs] = useState({})

  useEffect(() => {
    setFirstName(sanitizeName(user?.firstName || ''))
    setLastName(sanitizeName(user?.lastName || ''))
    setPhone(sanitizePhone(user?.phone || ''))
    setAvatar(user?.avatar || '')
  }, [user])

  useEffect(() => {
    const controller = new AbortController()

    fetch(`${API_URL}/suits`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : []
        setSuits(list)
        if (list.length > 0) {
          setSelectedSuitId((prev) => prev || String(list[0].id))
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setSuits([])
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    let active = true

    fetchAllReviews().then((list) => {
      if (!active) return
      const arr = Array.isArray(list) ? list : []
      setReviews(arr)
      const nextReplies = {}
      arr.forEach((item) => {
        nextReplies[item.id] = item.adminReply || ''
      })
      setAdminReplyInputs(nextReplies)
    })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  const fullName =
    `${firstName} ${lastName}`.trim() || user?.firstName || 'Foydalanuvchi'

  const showToast = (text) => {
    setSavedMsg(text)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setSavedMsg(''), 2500)
  }

  const persistUser = (nextUser) => {
    localStorage.setItem('user', JSON.stringify(nextUser))
    if (typeof setUser === 'function') {
      setUser(nextUser)
    }
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result
      setAvatar(base64)
      const updatedUser = {
        ...(user || safeParseJson(localStorage.getItem('user'), {})),
        firstName: sanitizeName(firstName).trim(),
        lastName: sanitizeName(lastName).trim(),
        phone: sanitizePhone(phone),
        avatar: base64
      }
      persistUser(updatedUser)
      showToast('Profil rasmi saqlandi!')
    }
    reader.readAsDataURL(file)
  }

  const handleSaveInfo = (e) => {
    e.preventDefault()
    const cleanFirst = sanitizeName(firstName).trim()
    const cleanLast = sanitizeName(lastName).trim()
    const cleanPhone = sanitizePhone(phone)

    setFirstName(cleanFirst)
    setLastName(cleanLast)
    setPhone(cleanPhone)

    const updatedUser = {
      ...(user || safeParseJson(localStorage.getItem('user'), {})),
      firstName: cleanFirst,
      lastName: cleanLast,
      phone: cleanPhone,
      avatar
    }
    persistUser(updatedUser)
    showToast("Ma'lumotlar saqlandi!")
  }

  const handleAddReview = async (e) => {
    e.preventDefault()
    const text = reviewText.trim()
    if (!text) return

    const chosenSuit = suits.find((s) => String(s.id) === String(selectedSuitId))
    if (!chosenSuit) {
      showToast("Sharh qoldirish uchun mahsulotni tanlang!")
      return
    }

    const newReview = {
      id: String(Date.now()),
      suitId: String(chosenSuit.id),
      product: chosenSuit.name,
      author: fullName,
      email: user?.email || '',
      rating: Number(reviewRating) || 5,
      text,
      adminReply: '',
      date: new Date().toLocaleDateString()
    }

    const updated = await createReview(newReview)
    setReviews(updated)
    setReviewText('')
    setReviewRating(5)
    showToast(`"${chosenSuit.name}" mahsulotiga sharh qo'shildi!`)
  }

  const handleDeleteReview = async (id) => {
    const updated = await removeReview(id)
    setReviews(updated)
    showToast("Sharh o'chirildi!")
  }

  const handleAdminReplySave = async (reviewId, authorName) => {
    const replyText = (adminReplyInputs[reviewId] || '').trim()
    if (!replyText) {
      showToast("Avval javob matnini yozing!")
      return
    }
    const updated = await replyToReview(reviewId, replyText)
    setReviews(updated)
    showToast(`${authorName || 'Foydalanuvchi'} sharhiga javob yozildi!`)
  }

  const handleCopyPromo = (code) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code)
    }
    showToast(`${code} promokodi nusxalandi!`)
  }

  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('isAdmin')
    if (typeof setUser === 'function') {
      setUser(null)
    }
    navigate('/login')
  }

  return (
    <div className="container profile-page">
      <div className="profile-header">
        <label className="profile-avatar-wrap" title="Rasm qo'yish">
          {avatar ? (
            <img src={avatar} alt={fullName} className="profile-avatar-img" />
          ) : (
            <div className="profile-avatar-placeholder">
              {fullName.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="profile-avatar-badge" aria-hidden="true">
            <FiCamera className="profile-badge-icon" />
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            hidden
          />
        </label>

        <div>
          <h1 className="profile-name">{fullName}</h1>
          {phone && (
            <p className="profile-phone-sub">
              <FiPhone className="profile-inline-icon" aria-hidden="true" />
              <span>{phone}</span>
            </p>
          )}
        </div>
      </div>

      {savedMsg && <div className="profile-toast">{savedMsg}</div>}

      <div className="profile-menu">
        <button
          type="button"
          className={activeTab === 'orders' ? 'profile-item active' : 'profile-item'}
          onClick={() => {
            setActiveTab('orders')
            navigate('/orders')
          }}
        >
          Buyurtmalarim
        </button>

        <button
          type="button"
          className={activeTab === 'info' ? 'profile-item active' : 'profile-item'}
          onClick={() => setActiveTab('info')}
        >
          Ma&apos;lumotlarim
        </button>

        <button
          type="button"
          className={activeTab === 'reviews' ? 'profile-item active' : 'profile-item'}
          onClick={() => setActiveTab('reviews')}
        >
          <span>Sharhlar ({reviews.length})</span>
          <span className="profile-dot" />
        </button>

        <button
          type="button"
          className={activeTab === 'promo' ? 'profile-item active' : 'profile-item'}
          onClick={() => setActiveTab('promo')}
        >
          Ijtimoiy promokodlar
        </button>

        <button
          type="button"
          className="profile-item"
          onClick={() => navigate('/about')}
        >
          Biz haqimizda
        </button>

        {isAdmin && (
          <button
            type="button"
            className="profile-item"
            onClick={() => navigate('/admin')}
          >
            Admin Panel
          </button>
        )}

        <button
          type="button"
          className="profile-item profile-logout"
          onClick={handleLogout}
        >
          Tizimdan chiqish
        </button>
      </div>

      {activeTab === 'info' && (
        <form className="profile-box" onSubmit={handleSaveInfo}>
          <h3>Shaxsiy ma&apos;lumotlar</h3>

          <label className="profile-label">Ism</label>
          <input
            type="text"
            className="profile-input profile-compact-input"
            maxLength={15}
            value={firstName}
            onChange={(e) => setFirstName(sanitizeName(e.target.value))}
            placeholder="Ismingiz (max 15)"
          />

          <label className="profile-label">Familiya</label>
          <input
            type="text"
            className="profile-input profile-compact-input"
            maxLength={15}
            value={lastName}
            onChange={(e) => setLastName(sanitizeName(e.target.value))}
            placeholder="Familiyangiz (max 15)"
          />

          <label className="profile-label">Telefon raqam</label>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={15}
            className="profile-input profile-compact-input"
            value={phone}
            onChange={(e) => setPhone(sanitizePhone(e.target.value))}
            placeholder="998901234567"
          />

          <p className="profile-email-line">
            <strong>Email:</strong> {user?.email || 'Kiritilmagan'}
          </p>

          <button type="submit" className="profile-save-btn">
            Saqlash
          </button>
        </form>
      )}

      {activeTab === 'reviews' && (
        <div className="profile-box">
          <h3>Sharhlar ({reviews.length})</h3>

          <form className="profile-review-form" onSubmit={handleAddReview}>
            <label className="profile-label">Mahsulotni tanlang</label>
            <select
              className="profile-input"
              value={selectedSuitId}
              onChange={(e) => setSelectedSuitId(e.target.value)}
              required
            >
              {suits.length === 0 ? (
                <option value="">Mahsulotlar topilmadi</option>
              ) : (
                suits.map((s) => (
                  <option key={s.id} value={String(s.id)}>
                    {s.name} ({s.category} — {s.price})
                  </option>
                ))
              )}
            </select>

            <label className="profile-label">Baho</label>
            <select
              className="profile-input"
              value={reviewRating}
              onChange={(e) => setReviewRating(e.target.value)}
            >
              <option value={5}>5 - A&apos;lo</option>
              <option value={4}>4 - Yaxshi</option>
              <option value={3}>3 - Qoniqarli</option>
              <option value={2}>2 - Past</option>
              <option value={1}>1 - Yomon</option>
            </select>

            <label className="profile-label">Sharh matni</label>
            <textarea
              rows="3"
              className="profile-input"
              placeholder="Tanlangan mahsulot sifati yoki kiyilishi haqida fikringizni yozing..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              required
            />

            <button
              type="submit"
              className="profile-save-btn"
              disabled={suits.length === 0}
            >
              Sharh qoldirish
            </button>
          </form>

          {reviews.length === 0 ? (
            <p>Hozircha sharhlar yo&apos;q. Birinchi bo&apos;lib fikr qoldiring!</p>
          ) : (
            <div className="profile-reviews-list">
              {reviews.map((rev) => {
                const authorLabel = rev.author || 'Foydalanuvchi'
                const ratingNum = Math.min(5, Math.max(1, Number(rev.rating) || 5))

                return (
                  <div key={rev.id} className="profile-review-card">
                    <div className="profile-review-top">
                      <strong>{authorLabel}</strong>
                      <span className="profile-stars" aria-label={`${ratingNum} yulduz`}>
                        {Array.from({ length: 5 }, (_, idx) => (
                          <FiStar
                            key={idx}
                            className={
                              idx < ratingNum
                                ? 'profile-star is-filled'
                                : 'profile-star'
                            }
                          />
                        ))}
                      </span>
                    </div>

                    <div className="profile-review-product">
                      Mahsulot: <strong>{rev.product || 'Mahsulot'}</strong>
                    </div>

                    <p className="profile-review-text">{rev.text}</p>

                    {rev.adminReply && (
                      <p className="profile-admin-reply">
                        <strong>Admin javobi ({authorLabel} uchun):</strong>{' '}
                        {rev.adminReply}
                      </p>
                    )}

                    {isAdmin && (
                      <div className="profile-reply-row">
                        <input
                          type="text"
                          className="profile-input"
                          placeholder={`${authorLabel} sharhiga javob yozing...`}
                          value={adminReplyInputs[rev.id] ?? ''}
                          onChange={(e) =>
                            setAdminReplyInputs((prev) => ({
                              ...prev,
                              [rev.id]: e.target.value
                            }))
                          }
                        />
                        <button
                          type="button"
                          className="profile-save-btn profile-reply-btn"
                          onClick={() => handleAdminReplySave(rev.id, authorLabel)}
                        >
                          Javob yozish
                        </button>
                      </div>
                    )}

                    <div className="profile-review-meta">
                      <span>{rev.date || ''}</span>
                      <button
                        type="button"
                        className="profile-delete-btn"
                        onClick={() => handleDeleteReview(rev.id)}
                      >
                        O&apos;chirish
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'promo' && (
        <div className="profile-box">
          <h3>Ijtimoiy promokodlar</h3>

          <div className="promo-card">
            <div>
              <strong>AURA10</strong>
              <p>Barcha kostyumlarga 10% chegirma</p>
            </div>
            <button
              type="button"
              className="promo-copy-btn"
              onClick={() => handleCopyPromo('AURA10')}
            >
              Nusxalash
            </button>
          </div>

          <div className="promo-card">
            <div>
              <strong>ROYAL20</strong>
              <p>20% maxsus bayram chegirmasi</p>
            </div>
            <button
              type="button"
              className="promo-copy-btn"
              onClick={() => handleCopyPromo('ROYAL20')}
            >
              Nusxalash
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile