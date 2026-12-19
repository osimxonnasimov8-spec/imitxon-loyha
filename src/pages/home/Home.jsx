import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { suits as defaultSuits } from '../../data/data'
import { API_URL } from '../../config/api'
import './home.css'

function parseHomePrice(price) {
  if (typeof price === 'number') return price
  const cleaned = String(price || '').replace(/[^0-9.]/g, '')
  return parseFloat(cleaned) || 0
}

function formatHomePrice(price, discount = 0) {
  const base = parseHomePrice(price)
  if (!base) return price || ''

  const disc = Number(discount) || 0
  const finalNum = disc > 0 ? (base * (100 - disc)) / 100 : base
  const formatted = Number.isInteger(finalNum) ? finalNum : finalNum.toFixed(2)

  return String(price).includes('$') ? `${formatted}$` : `${formatted} so'm`
}

function Home() {
  const [suits, setSuits] = useState(defaultSuits)

  useEffect(() => {
    fetch(`${API_URL}/suits`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setSuits(data)
        }
      })
      .catch(() => {})
  }, [])

  return (
    <div className="home">
      <div className="hero">
        <div className="container hero-box">
          <h1>Haqiqiy Klassika va Zamonaviy Uslub</h1>
          <p>To'y, ofis va maxsus tadbirlar uchun eng sara kostyum-shimlar to'plami.</p>
          <Link to="/catalgos" className="btn">Katalogni ko'rish</Link>
        </div>
      </div>

      <div className="container box3">
        <h2 className="title">Ommabop Modellar</h2>
        <div className="cards">
          {suits.map((item) => {
            const hasDiscount = Number(item.discount) > 0
            const displayPrice = formatHomePrice(item.price, item.discount)

            return (
              <div className="card" key={item.id}>
                <img src={item.img} alt={item.name} />
                <div className="card-body">
                  <div className="card-badge-row">
                    <span>{item.category}</span>
                    {hasDiscount && (
                      <span className="promo-badge">-{item.discount}% AKSIYA</span>
                    )}
                  </div>

                  <h3>{item.name}</h3>

                  <div className="card-price-row">
                    {item.oldPrice && (
                      <span className="old-price">{item.oldPrice}</span>
                    )}
                    <p className="price">{displayPrice}</p>
                  </div>

                  <Link to="/catalgos" className="btn">Batafsil</Link>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default Home