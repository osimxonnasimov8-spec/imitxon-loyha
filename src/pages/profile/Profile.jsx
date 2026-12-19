import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_URL } from '../../config/api'
import {
  fetchAllReviews,
  createReview,
  removeReview,
  replyToReview
} from '../../utils/reviewsApi'
import './profile.css'

function Profile({ user, setUser, isAdmin }) {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('info')

  const [firstName, setFirstName] = useState(user?.firstName || '')
  const [lastName, setLastName] = useState(user?.lastName || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [avatar, setAvatar] = useState(user?.avatar || '')
  const [savedMsg, setSavedMsg] = useState('')

  const [suits, setSuits] = useState([])
  const [selectedSuitId, setSelectedSuitId] = useState('')

  const [reviews, setReviews] = useState([])
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [adminReplyInputs, setAdminReplyInputs] = useState({})

  useEffect(() => {
    setFirstName(user?.firstName || '')
    setLastName(user?.lastName || '')
    setPhone(user?.phone || '')
    setAvatar(user?.avatar || '')
  }, [user])

  useEffect(() => {
    fetch(`${API_URL}/suits`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : []
        setSuits(list)
        if (list.length > 0) {
          setSelectedSuitId((prev) => prev || String(list[0].id))
        }
      })
      .catch(() => setSuits([]))
  }, [])

  useEffect(() => {
    fetchAllReviews().then((list) => {
      const arr = Array.isArray(list) ? list : []
      setReviews(arr)
      const nextReplies = {}
      arr.forEach((item) => {
        nextReplies[item.id] = item.adminReply || ''
      })
      setAdminReplyInputs(nextReplies)
    })
  }, [])

  const fullName =
    `${firstName} ${lastName}`.trim() || user?.firstName || 'Foydalanuvchi'

  const showToast = (text) => {
    setSavedMsg(text)
    setTimeout(() => setSavedMsg(''), 2500)
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result
      setAvatar(base64)
      const updatedUser = {
        ...(user || {}),
        firstName,
        lastName,
        phone,
        avatar: base64
      }
      localStorage.setItem('user', JSON.stringify(updatedUser))
      if (typeof setUser === 'function') {
        setUser(updatedUser)
      }
      showToast('Profil rasmi saqlandi!')
    }
    reader.readAsDataURL(file)
  }

  const handleSaveInfo = (e) => {
    e.preventDefault()
    const updatedUser = {
      ...(user || {}),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      avatar
    }
    localStorage.setItem('user', JSON.stringify(updatedUser))
    if (typeof setUser === 'function') {
      setUser(updatedUser)
    }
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
          <span className="profile-avatar-badge">📷</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            hidden
          />
        </label>

        <div>
          <h1 className="profile-name">{fullName}</h1>
          {phone && <p className="profile-phone-sub">📞 {phone}</p>}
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
          Ma'lumotlarim
        </button>

        <button
          type="button"
          className={activeTab === 'reviews' ? 'profile-item active' : 'profile-item'}
          onClick={() => setActiveTab('reviews')}
        >
          <span>Sharhlar ({reviews.length})</span>
          <span className="profile-dot"></span>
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
          <h3>Shaxsiy ma'lumotlar</h3>

          <label className="profile-label">Ism</label>
          <input
            type="text"
            className="profile-input"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Ismingiz"
          />

          <label className="profile-label">Familiya</label>
          <input
            type="text"
            className="profile-input"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Familiyangiz"
          />

          <label className="profile-label">Telefon raqam</label>
          <input
            type="tel"
            className="profile-input"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+998 90 123 45 67"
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

          <form onSubmit={handleAddReview} style={{ marginBottom: '16px' }}>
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
              <option value={5}>★★★★★ (5 - A'lo)</option>
              <option value={4}>★★★★☆ (4 - Yaxshi)</option>
              <option value={3}>★★★☆☆ (3 - Qoniqarli)</option>
              <option value={2}>★★☆☆☆ (2 - Past)</option>
              <option value={1}>★☆☆☆☆ (1 - Yomon)</option>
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
            <p>Hozircha sharhlar yo'q. Birinchi bo'lib fikr qoldiring!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {reviews.map((rev) => {
                const authorLabel = rev.author || 'Foydalanuvchi'
                return (
                  <div
                    key={rev.id}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <strong>{authorLabel}</strong>
                      <span>
                        {'★'.repeat(Number(rev.rating) || 5)}
                        {'☆'.repeat(5 - (Number(rev.rating) || 5))}
                      </span>
                    </div>

                    <div style={{ fontSize: '12px', opacity: 0.85, marginTop: '4px' }}>
                      Mahsulot: <strong>{rev.product || 'Mahsulot'}</strong>
                    </div>

                    <p style={{ margin: '8px 0' }}>{rev.text}</p>

                    {rev.adminReply && (
                      <p
                        style={{
                          margin: '6px 0',
                          padding: '8px',
                          borderRadius: '6px',
                          background: 'rgba(148,163,184,0.15)'
                        }}
                      >
                        <strong>Admin javobi ({authorLabel} uchun):</strong>{' '}
                        {rev.adminReply}
                      </p>
                    )}

                    {isAdmin && (
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          flexWrap: 'wrap',
                          marginTop: '8px'
                        }}
                      >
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
                          className="profile-save-btn"
                          style={{ width: 'auto', padding: '8px 14px', marginTop: 0 }}
                          onClick={() => handleAdminReplySave(rev.id, authorLabel)}
                        >
                          Javob yozish
                        </button>
                      </div>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                        marginTop: '8px'
                      }}
                    >
                      <span>{rev.date || ''}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          fontWeight: 600
                        }}
                      >
                        O'chirish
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