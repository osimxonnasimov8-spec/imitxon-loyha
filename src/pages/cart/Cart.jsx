import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './cart.css'

const PROMO_CODES = {
  AURA10: 10,
  ROYAL20: 20
}

function getItemNumericPrice(item) {
  const raw =
    typeof item.price === 'number'
      ? item.price
      : parseFloat(String(item.price || 0).replace(/[^0-9.]/g, '')) || 0

  if (item.discount && Number(item.discount) > 0) {
    return (raw * (100 - Number(item.discount))) / 100
  }
  return raw
}

function formatMoney(num) {
  return Number.isInteger(num) ? `${num}$` : `${num.toFixed(2)}$`
}

function Cart({ cart = [], setCart }) {
  const navigate = useNavigate()
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')

  const [firstName, setFirstName] = useState(currentUser.firstName || '')
  const [lastName, setLastName] = useState(currentUser.lastName || '')
  const [phone, setPhone] = useState(currentUser.phone || '')
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(null)
  const [promoError, setPromoError] = useState('')

  const subtotal = cart.reduce((sum, item) => sum + getItemNumericPrice(item), 0)
  const discountAmount = appliedPromo
    ? (subtotal * appliedPromo.percent) / 100
    : 0
  const finalTotal = Math.max(0, subtotal - discountAmount)

  const handleRemove = (id) => {
    const updated = cart.filter((item) => item.id !== id)
    if (typeof setCart === 'function') {
      setCart(updated)
    }
    localStorage.setItem('cart', JSON.stringify(updated))
  }

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase()
    if (!code) {
      setAppliedPromo(null)
      setPromoError('Promokod kiriting (masalan: AURA10)')
      return
    }

    if (PROMO_CODES[code]) {
      setAppliedPromo({ code, percent: PROMO_CODES[code] })
      setPromoError('')
    } else {
      setAppliedPromo(null)
      setPromoError("Bunday promokod topilmadi! AURA10 yoki ROYAL20 sinab ko'ring.")
    }
  }

  const handleOrderAll = (e) => {
    e.preventDefault()

    if (cart.length === 0) {
      alert("Savatchangiz bo'sh!")
      return
    }

    if (!firstName.trim() || !lastName.trim() || !phone.trim()) {
      alert("Iltimos, ism, familiya va telefon raqamingizni to'liq kiriting!")
      return
    }

    const fullName = `${firstName.trim()} ${lastName.trim()}`
    const oldOrders = JSON.parse(localStorage.getItem('orders') || '[]')
    const multiplier = appliedPromo ? (100 - appliedPromo.percent) / 100 : 1

    const newOrders = cart.map((item, index) => {
      const itemFinalPrice = getItemNumericPrice(item) * multiplier
      return {
        id: Date.now() + index,
        suitName: appliedPromo
          ? `${item.name} (${appliedPromo.code} -${appliedPromo.percent}%)`
          : item.name,
        price: formatMoney(itemFinalPrice),
        promoCode: appliedPromo ? appliedPromo.code : null,
        customerName: fullName,
        customerEmail: currentUser.email || '',
        phone: phone.trim(),
        date: new Date().toLocaleString(),
        status: "Yig'ilyapti"
      }
    })

    localStorage.setItem('orders', JSON.stringify([...newOrders, ...oldOrders]))

    if (typeof setCart === 'function') {
      setCart([])
    }
    localStorage.setItem('cart', JSON.stringify([]))
    setAppliedPromo(null)
    setPromoInput('')
    alert("Buyurtmangiz qabul qilindi!")
    navigate('/orders')
  }

  return (
    <div className="container cart-page">
      <h1 className="title">Savatcha ({cart.length})</h1>

      {cart.length === 0 ? (
        <p className="empty-cart">Savatchangizda hozircha mahsulot yo'q.</p>
      ) : (
        <div className="cart-content">
          <div className="cart-list">
            {cart.map((item) => {
              const itemPrice = getItemNumericPrice(item)
              return (
                <div className="cart-item" key={item.id}>
                  <div className="cart-info">
                    <img src={item.img} alt={item.name} />
                    <div>
                      <h3>{item.name}</h3>
                      <p>
                        {item.category} — <strong>{formatMoney(itemPrice)}</strong>
                        {item.discount > 0 && (
                          <span className="cart-discount-tag">
                            {' '}
                            (-{item.discount}% aksiya)
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="del-btn"
                    onClick={() => handleRemove(item.id)}
                  >
                    O'chirish
                  </button>
                </div>
              )
            })}
          </div>

          <form className="cart-order-form" onSubmit={handleOrderAll}>
            <h3>Buyurtmani rasmiylashtirish</h3>

            <input
              type="text"
              className="admin-inp"
              placeholder="Ismingiz"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
            />

            <input
              type="text"
              className="admin-inp"
              placeholder="Familiyangiz"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
            />

            <input
              type="tel"
              className="admin-inp"
              placeholder="Telefon raqamingiz (+998 90 123 45 67)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />

            <div className="promo-row">
              <input
                type="text"
                className="admin-inp promo-inp"
                placeholder="Promokod (AURA10, ROYAL20)"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
              <button
                type="button"
                className="promo-apply-btn"
                onClick={handleApplyPromo}
              >
                Qo'llash
              </button>
            </div>

            {promoError && <p className="promo-error">{promoError}</p>}

            {appliedPromo && (
              <p className="promo-success">
                ✅ <strong>{appliedPromo.code}</strong> qo'llandi (-
                {appliedPromo.percent}% chegirma: -{formatMoney(discountAmount)})
              </p>
            )}

            <div className="cart-summary">
              <p>Mahsulotlar: {formatMoney(subtotal)}</p>
              {appliedPromo && (
                <p>Chegirma: -{formatMoney(discountAmount)}</p>
              )}
              <h4>Jami to'lov: {formatMoney(finalTotal)}</h4>
            </div>

            <button type="submit" className="btn">
              Buyurtma berish
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

export default Cart