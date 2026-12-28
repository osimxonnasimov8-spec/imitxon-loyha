import { useEffect, useMemo, useRef, useState } from 'react'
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

function normalizeCartItems(items = []) {
  const map = new Map()

  items.forEach((item, index) => {
    const key = String(item.id ?? `${item.name}-${index}`)
    const qty = Math.max(1, Number(item.qty) || 1)
    const existing = map.get(key)

    if (existing) {
      existing.qty += qty
    } else {
      map.set(key, { ...item, qty })
    }
  })

  return Array.from(map.values())
}

function sanitizeName(value) {
  return value.replace(/[^A-Za-zА-Яа-яЁёЎўҚқҒғҲҳʻ’'\-\s]/g, '').slice(0, 15)
}

function sanitizePhone(value) {
  const cleaned = value.replace(/[^\d+]/g, '')
  if (!cleaned) return ''
  const withoutExtraPlus = cleaned.startsWith('+')
    ? `+${cleaned.slice(1).replace(/\+/g, '')}`
    : cleaned.replace(/\+/g, '')
  return withoutExtraPlus.slice(0, 16)
}

function Cart({ cart = [], setCart }) {
  const navigate = useNavigate()
  const undoTimerRef = useRef(null)
  const navTimerRef = useRef(null)

  const currentUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}')
    } catch (_) {
      return {}
    }
  }, [])

  const [firstName, setFirstName] = useState(
    sanitizeName(currentUser.firstName || '')
  )
  const [lastName, setLastName] = useState(
    sanitizeName(currentUser.lastName || '')
  )
  const [phone, setPhone] = useState(sanitizePhone(currentUser.phone || ''))
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(null)
  const [promoError, setPromoError] = useState('')
  const [removedItem, setRemovedItem] = useState(null)
  const [orderError, setOrderError] = useState('')
  const [orderNotice, setOrderNotice] = useState('')

  const groupedCart = useMemo(() => normalizeCartItems(cart), [cart])

  const totalCount = useMemo(
    () => groupedCart.reduce((sum, item) => sum + (Number(item.qty) || 1), 0),
    [groupedCart]
  )

  const subtotal = useMemo(
    () =>
      groupedCart.reduce(
        (sum, item) => sum + getItemNumericPrice(item) * (Number(item.qty) || 1),
        0
      ),
    [groupedCart]
  )

  const discountAmount = appliedPromo
    ? (subtotal * appliedPromo.percent) / 100
    : 0
  const finalTotal = Math.max(0, subtotal - discountAmount)

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
      if (navTimerRef.current) clearTimeout(navTimerRef.current)
    }
  }, [])

  const commitCart = (nextList) => {
    if (typeof setCart === 'function') {
      setCart(nextList)
    }
    localStorage.setItem('cart', JSON.stringify(nextList))
  }

  const handleQtyChange = (id, delta) => {
    setOrderError('')
    const next = groupedCart
      .map((item) => {
        if (item.id !== id) return item
        const nextQty = (Number(item.qty) || 1) + delta
        return nextQty > 0 ? { ...item, qty: nextQty } : null
      })
      .filter(Boolean)

    commitCart(next)
  }

  const handleRemove = (id) => {
    setOrderError('')
    const target = groupedCart.find((item) => item.id === id)
    const updated = groupedCart.filter((item) => item.id !== id)
    commitCart(updated)

    if (target) {
      setRemovedItem(target)
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
      undoTimerRef.current = setTimeout(() => {
        setRemovedItem(null)
      }, 4500)
    }
  }

  const handleUndoRemove = () => {
    if (!removedItem) return
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    const restored = normalizeCartItems([removedItem, ...groupedCart])
    commitCart(restored)
    setRemovedItem(null)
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
    setOrderError('')
    setOrderNotice('')

    if (groupedCart.length === 0) {
      setOrderError("Savatchangiz bo'sh!")
      return
    }

    const cleanFirst = firstName.trim().slice(0, 15)
    const cleanLast = lastName.trim().slice(0, 15)
    const cleanPhone = phone.replace(/\D/g, '')

    if (!cleanFirst || !cleanLast || cleanPhone.length < 9) {
      setOrderError("Iltimos, ism, familiya va to'g'ri telefon raqamini kiriting!")
      return
    }

    const fullName = `${cleanFirst} ${cleanLast}`
    let oldOrders = []
    try {
      oldOrders = JSON.parse(localStorage.getItem('orders') || '[]')
    } catch (_) {
      oldOrders = []
    }

    const multiplier = appliedPromo ? (100 - appliedPromo.percent) / 100 : 1

    const newOrders = groupedCart.map((item, index) => {
      const qty = Number(item.qty) || 1
      const itemFinalPrice = getItemNumericPrice(item) * qty * multiplier
      return {
        id: Date.now() + index,
        suitName: appliedPromo
          ? `${item.name} x${qty} (${appliedPromo.code} -${appliedPromo.percent}%)`
          : `${item.name} x${qty}`,
        qty,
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

    commitCart([])
    setRemovedItem(null)
    setAppliedPromo(null)
    setPromoInput('')
    setOrderNotice("Buyurtmangiz qabul qilindi!")

    if (navTimerRef.current) clearTimeout(navTimerRef.current)
    navTimerRef.current = setTimeout(() => {
      navigate('/orders')
    }, 600)
  }

  return (
    <div className="container cart-page">
      <h1 className="title">Savatcha ({totalCount})</h1>

      {orderNotice && (
        <div className="cart-notice" role="status">
          {orderNotice}
        </div>
      )}

      {removedItem && (
        <div className="cart-undo-bar">
          <span>
            <strong>{removedItem.name}</strong> savatchadan o&apos;chirildi.
          </span>
          <button
            type="button"
            className="cart-undo-btn"
            onClick={handleUndoRemove}
          >
            Qaytarish
          </button>
        </div>
      )}

      {groupedCart.length === 0 ? (
        <p className="empty-cart">Savatchangizda hozircha mahsulot yo&apos;q.</p>
      ) : (
        <div className="cart-content">
          <div className="cart-list">
            {groupedCart.map((item) => {
              const qty = Number(item.qty) || 1
              const unitPrice = getItemNumericPrice(item)
              const rowTotal = unitPrice * qty

              return (
                <div className="cart-item" key={item.id}>
                  <div className="cart-info">
                    <img src={item.img} alt={item.name} />
                    <div>
                      <h3>{item.name}</h3>
                      <p>
                        {item.category} — <strong>{formatMoney(rowTotal)}</strong>
                        {qty > 1 && (
                          <span className="cart-unit-price">
                            {' '}
                            ({formatMoney(unitPrice)} / dona)
                          </span>
                        )}
                        {item.discount > 0 && (
                          <span className="cart-discount-tag">
                            {' '}
                            (-{item.discount}% aksiya)
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="cart-actions">
                    <div className="qty-control">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => handleQtyChange(item.id, -1)}
                        aria-label="Kamaytirish"
                      >
                        -
                      </button>
                      <span className="qty-value">{qty}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => handleQtyChange(item.id, 1)}
                        aria-label="Ko'paytirish"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="del-btn"
                      onClick={() => handleRemove(item.id)}
                    >
                      O&apos;chirish
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <form className="cart-order-form" onSubmit={handleOrderAll} noValidate>
            <h3>Buyurtmani rasmiylashtirish</h3>

            <input
              type="text"
              className="admin-inp cart-compact-inp"
              placeholder="Ismingiz (max 15)"
              maxLength={15}
              value={firstName}
              onChange={(e) => {
                setFirstName(sanitizeName(e.target.value))
                if (orderError) setOrderError('')
              }}
              required
            />

            <input
              type="text"
              className="admin-inp cart-compact-inp"
              placeholder="Familiyangiz (max 15)"
              maxLength={15}
              value={lastName}
              onChange={(e) => {
                setLastName(sanitizeName(e.target.value))
                if (orderError) setOrderError('')
              }}
              required
            />

            <input
              type="tel"
              inputMode="numeric"
              className="admin-inp cart-compact-inp"
              placeholder="Telefon (faqat raqam)"
              value={phone}
              onChange={(e) => {
                setPhone(sanitizePhone(e.target.value))
                if (orderError) setOrderError('')
              }}
              required
            />

            <div className="promo-row">
              <input
                type="text"
                className="admin-inp promo-inp cart-compact-inp"
                placeholder="Promokod"
                maxLength={12}
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
              <button
                type="button"
                className="promo-apply-btn"
                onClick={handleApplyPromo}
              >
                Qo&apos;llash
              </button>
            </div>

            {promoError && <p className="promo-error">{promoError}</p>}

            {appliedPromo && (
              <p className="promo-success">
                <strong>{appliedPromo.code}</strong> qo&apos;llandi (-
                {appliedPromo.percent}% chegirma: -{formatMoney(discountAmount)})
              </p>
            )}

            {orderError && (
              <p className="promo-error" role="alert">
                {orderError}
              </p>
            )}

            <div className="cart-summary">
              <p>Mahsulotlar ({totalCount} dona): {formatMoney(subtotal)}</p>
              {appliedPromo && (
                <p>Chegirma: -{formatMoney(discountAmount)}</p>
              )}
              <h4>Jami to&apos;lov: {formatMoney(finalTotal)}</h4>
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