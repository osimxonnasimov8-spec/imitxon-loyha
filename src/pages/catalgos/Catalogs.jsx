import { useState, useEffect } from 'react'
import { API_URL } from '../../config/api'
import { fetchAllReviews, createReview } from '../../utils/reviewsApi'

const defaultCategories = ['Hammasi', 'Klassik', 'Troika', 'Smoking', 'Yozgi']

function parsePriceValue(price) {
  if (typeof price === 'number') return price
  const cleaned = String(price || '').replace(/[^0-9.]/g, '')
  return parseFloat(cleaned) || 0
}

function formatPriceValue(price, discount = 0) {
  const base = parsePriceValue(price)
  if (!base) return price || ''

  const disc = Number(discount) || 0
  const finalNum = disc > 0 ? (base * (100 - disc)) / 100 : base
  const formatted = Number.isInteger(finalNum) ? finalNum : finalNum.toFixed(2)

  return String(price).includes('$') ? `${formatted}$` : `${formatted} so'm`
}

function Catalogs({
  search = '',
  addToCart,
  wishlist = [],
  toggleWishlist,
  categories = defaultCategories,
  user
}) {
  const [suits, setSuits] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('Hammasi')
  const [loading, setLoading] = useState(true)
  const [selectedSuit, setSelectedSuit] = useState(null)

  const [reviews, setReviews] = useState([])
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [reviewAuthor, setReviewAuthor] = useState('')
  const [reviewMsg, setReviewMsg] = useState('')

  useEffect(() => {
    setLoading(true)
    fetch(`${API_URL}/suits`)
      .then((res) => res.json())
      .then((data) => {
        setSuits(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => {
        setSuits([])
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    fetchAllReviews().then((list) => {
      setReviews(Array.isArray(list) ? list : [])
    })
  }, [])

  useEffect(() => {
    const savedUser =
      user ||
      (() => {
        try {
          return JSON.parse(localStorage.getItem('user') || 'null')
        } catch (_) {
          return null
        }
      })()
    const name = `${savedUser?.firstName || ''} ${savedUser?.lastName || ''}`
      .trim() || savedUser?.firstName || ''
    if (name && !reviewAuthor) {
      setReviewAuthor(name)
    }
  }, [user, selectedSuit])

  const filteredSuits = suits.filter((item) => {
    const matchCategory =
      selectedCategory === 'Hammasi' ||
      (item.category &&
        item.category.toLowerCase() === selectedCategory.toLowerCase())
    const matchSearch =
      !search ||
      (item.name && item.name.toLowerCase().includes(search.toLowerCase()))
    return matchCategory && matchSearch
  })

  const suitReviews = selectedSuit
    ? reviews.filter((r) => {
        const sameId =
          r.suitId !== undefined &&
          r.suitId !== null &&
          String(r.suitId) === String(selectedSuit.id)
        const sameName =
          r.product &&
          selectedSuit.name &&
          String(r.product).trim().toLowerCase() ===
            String(selectedSuit.name).trim().toLowerCase()
        return sameId || sameName
      })
    : []

  const handleProductReviewSubmit = async (e) => {
    e.preventDefault()
    if (!selectedSuit) return

    const cleanText = reviewText.trim()
    if (!cleanText) return

    const savedUser =
      user ||
      (() => {
        try {
          return JSON.parse(localStorage.getItem('user') || 'null')
        } catch (_) {
          return null
        }
      })()

    const authorName =
      reviewAuthor.trim() ||
      `${savedUser?.firstName || ''} ${savedUser?.lastName || ''}`.trim() ||
      'Foydalanuvchi'

    const newReview = {
      id: String(Date.now()),
      suitId: String(selectedSuit.id),
      product: selectedSuit.name,
      author: authorName,
      email: savedUser?.email || '',
      rating: Number(reviewRating) || 5,
      text: cleanText,
      adminReply: '',
      date: new Date().toLocaleDateString()
    }

    const updated = await createReview(newReview)
    setReviews(updated)
    setReviewText('')
    setReviewRating(5)
    setReviewMsg("Sharhingiz qo'shildi!")
    setTimeout(() => setReviewMsg(''), 2500)
  }

  const modalSizes = selectedSuit
    ? Array.isArray(selectedSuit.sizes)
      ? selectedSuit.sizes
      : String(selectedSuit.sizes || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
    : []

  return (
    <div className="catalog-page">
      <h1 className="catalog-title">Kostyum-Shimlar Katalogi</h1>

      <div className="catalog-filters">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={
              selectedCategory === cat ? 'filter-btn active' : 'filter-btn'
            }
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ textAlign: 'center' }}>Yuklanmoqda...</p>
      ) : filteredSuits.length === 0 ? (
        <p style={{ textAlign: 'center' }}>Bu bo'limda mahsulot topilmadi.</p>
      ) : (
        <div className="catalog-grid">
          {filteredSuits.map((item) => {
            const isLiked = wishlist.some((w) => w.id === item.id)
            const hasDiscount = Number(item.discount) > 0
            const displayPrice = formatPriceValue(item.price, item.discount)

            return (
              <div
                key={item.id}
                className="catalog-card"
                onClick={() => {
                  setSelectedSuit({
                    ...item,
                    displayPrice
                  })
                  setReviewMsg('')
                }}
                style={{ cursor: 'pointer' }}
              >
                <img src={item.img} alt={item.name} />
                <div className="catalog-card-body">
                  <div className="catalog-badge-row">
                    <span className="catalog-badge">{item.category}</span>
                    {hasDiscount && (
                      <span className="promo-badge">-{item.discount}% AKSIYA</span>
                    )}
                  </div>

                  <h3>{item.name}</h3>

                  <div className="catalog-price-row">
                    {item.oldPrice && (
                      <span className="old-price">{item.oldPrice}</span>
                    )}
                    <p className="catalog-price">{displayPrice}</p>
                  </div>

                  <div className="catalog-actions">
                    <button
                      type="button"
                      className="cart-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        addToCart({
                          ...item,
                          price: displayPrice
                        })
                      }}
                    >
                      Savatchaga
                    </button>
                    <button
                      type="button"
                      className={isLiked ? 'wish-btn liked' : 'wish-btn'}
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleWishlist(item)
                      }}
                    >
                      {isLiked ? '♥' : '♡'}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {selectedSuit && (
        <div
          onClick={() => setSelectedSuit(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 1000
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#0f172a',
              color: '#f8fafc',
              borderRadius: '16px',
              maxWidth: '560px',
              width: '100%',
              padding: '20px',
              border: '1px solid #334155',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '12px'
              }}
            >
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="catalog-badge">{selectedSuit.category}</span>
                {Number(selectedSuit.discount) > 0 && (
                  <span className="promo-badge">-{selectedSuit.discount}% AKSIYA</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedSuit(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#f8fafc',
                  fontSize: '20px',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>

            {selectedSuit.img && (
              <img
                src={selectedSuit.img}
                alt={selectedSuit.name}
                style={{
                  width: '100%',
                  height: '240px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  marginBottom: '14px'
                }}
              />
            )}

            <h2 style={{ margin: '0 0 8px', fontSize: '22px' }}>
              {selectedSuit.name}
            </h2>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '12px',
                flexWrap: 'wrap'
              }}
            >
              <strong style={{ fontSize: '19px', color: '#d4af37' }}>
                {selectedSuit.displayPrice || selectedSuit.price}
              </strong>
              {selectedSuit.oldPrice && (
                <span
                  style={{
                    textDecoration: 'line-through',
                    opacity: 0.65,
                    fontSize: '14px'
                  }}
                >
                  {selectedSuit.oldPrice}
                </span>
              )}
            </div>

            <div style={{ fontSize: '14px', lineHeight: 1.65, marginBottom: '14px' }}>
              {selectedSuit.color && (
                <p style={{ margin: '4px 0' }}>
                  <strong>Rangi:</strong> {selectedSuit.color}
                </p>
              )}
              {selectedSuit.fabric && (
                <p style={{ margin: '4px 0' }}>
                  <strong>Mato turi:</strong> {selectedSuit.fabric}
                </p>
              )}
              {modalSizes.length > 0 && (
                <p style={{ margin: '4px 0' }}>
                  <strong>Razmerlar:</strong> {modalSizes.join(', ')}
                </p>
              )}
              {selectedSuit.description && (
                <p style={{ margin: '8px 0 0' }}>
                  <strong>Mahsulot haqida:</strong> {selectedSuit.description}
                </p>
              )}
            </div>

            <button
              type="button"
              className="cart-btn"
              style={{ width: '100%', marginBottom: '18px' }}
              onClick={() => {
                addToCart({
                  ...selectedSuit,
                  price: selectedSuit.displayPrice || selectedSuit.price
                })
                setSelectedSuit(null)
              }}
            >
              Savatchaga
            </button>

            <div style={{ borderTop: '1px solid #334155', paddingTop: '14px' }}>
              <h3 style={{ margin: '0 0 10px', fontSize: '17px' }}>
                Mahsulot sharhlari ({suitReviews.length})
              </h3>

              <form
                onSubmit={handleProductReviewSubmit}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginBottom: '14px'
                }}
              >
                <input
                  type="text"
                  placeholder="Ismingiz"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  style={{
                    padding: '9px 11px',
                    borderRadius: '8px',
                    border: '1px solid #475569',
                    background: '#1e293b',
                    color: '#f8fafc'
                  }}
                />

                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(e.target.value)}
                  style={{
                    padding: '9px 11px',
                    borderRadius: '8px',
                    border: '1px solid #475569',
                    background: '#1e293b',
                    color: '#f8fafc'
                  }}
                >
                  <option value={5}>★★★★★ (5 - A'lo)</option>
                  <option value={4}>★★★★☆ (4 - Yaxshi)</option>
                  <option value={3}>★★★☆☆ (3 - Qoniqarli)</option>
                  <option value={2}>★★☆☆☆ (2 - Past)</option>
                  <option value={1}>★☆☆☆☆ (1 - Yomon)</option>
                </select>

                <textarea
                  rows="2"
                  placeholder={`"${selectedSuit.name}" haqida sharh qoldiring...`}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  required
                  style={{
                    padding: '9px 11px',
                    borderRadius: '8px',
                    border: '1px solid #475569',
                    background: '#1e293b',
                    color: '#f8fafc',
                    resize: 'vertical'
                  }}
                />

                <button
                  type="submit"
                  className="cart-btn"
                  style={{ width: '100%' }}
                >
                  Sharh qoldirish
                </button>

                {reviewMsg && (
                  <p style={{ margin: 0, fontSize: '13px', color: '#d4af37' }}>
                    {reviewMsg}
                  </p>
                )}
              </form>

              {suitReviews.length === 0 ? (
                <p style={{ fontSize: '13px', opacity: 0.75, margin: 0 }}>
                  Bu mahsulotga hali sharh yozilmagan.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {suitReviews.map((rev) => (
                    <div
                      key={rev.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        background: '#1e293b',
                        border: '1px solid #334155'
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <strong>{rev.author || 'Foydalanuvchi'}</strong>
                        <span style={{ color: '#d4af37' }}>
                          {'★'.repeat(Number(rev.rating) || 5)}
                          {'☆'.repeat(5 - (Number(rev.rating) || 5))}
                        </span>
                      </div>

                      <p style={{ margin: '6px 0', fontSize: '14px' }}>{rev.text}</p>

                      {rev.adminReply && (
                        <div
                          style={{
                            marginTop: '6px',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            background: 'rgba(212, 175, 55, 0.14)',
                            borderLeft: '3px solid #d4af37',
                            fontSize: '13px'
                          }}
                        >
                          <strong>Admin javobi:</strong> {rev.adminReply}
                        </div>
                      )}

                      <div style={{ fontSize: '11px', opacity: 0.7, marginTop: '6px' }}>
                        {rev.date || ''}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Catalogs