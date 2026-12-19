import { useState, useEffect } from 'react'
import { fetchAllReviews } from '../../utils/reviewsApi'
import './reviews.css'

function ReviewsSection({ title = "Mijozlar Sharhlari" }) {
  const [reviews, setReviews] = useState([])

  useEffect(() => {
    fetchAllReviews().then((list) => setReviews(Array.isArray(list) ? list : []))
  }, [])

  return (
    <section className="reviews-public-section">
      <h2 className="title">{title} ({reviews.length})</h2>

      {reviews.length === 0 ? (
        <p className="review-empty">Hozircha sharhlar yo'q.</p>
      ) : (
        <div className="reviews-public-grid">
          {reviews.map((rev) => (
            <div className="review-card" key={rev.id}>
              <div className="review-card-top">
                <div>
                  <strong>{rev.author || 'Foydalanuvchi'}</strong>
                  {rev.product && (
                    <span className="review-product-tag"> · {rev.product}</span>
                  )}
                </div>
                <span className="review-stars">
                  {'★'.repeat(Number(rev.rating) || 5)}
                  {'☆'.repeat(5 - (Number(rev.rating) || 5))}
                </span>
              </div>

              <p className="review-text">{rev.text}</p>

              {rev.adminReply && (
                <div className="admin-reply-box">
                  <span className="admin-reply-badge">Admin javobi:</span>
                  <p className="admin-reply-text">{rev.adminReply}</p>
                </div>
              )}

              <div className="review-card-bottom">
                <span className="review-date">{rev.date || ''}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default ReviewsSection