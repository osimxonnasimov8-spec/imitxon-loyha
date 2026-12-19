import { useState, useEffect } from 'react'
import './orders.css'

function Orders() {
  const [orders, setOrders] = useState([])
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
  const siteSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}')
  const storeAddress = siteSettings.address || 'Namangan shahar, Xamza Kalsavoy'

  const isAdmin =
    localStorage.getItem('isAdmin') === 'true' ||
    currentUser?.email === 'admin@gmail.com'

  useEffect(() => {
    const savedOrders = JSON.parse(localStorage.getItem('orders') || '[]')
    setOrders(Array.isArray(savedOrders) ? savedOrders : [])
  }, [])

  const visibleOrders = isAdmin
    ? orders
    : orders.filter(
        (order) =>
          !order.customerEmail || order.customerEmail === currentUser?.email
      )

  const handleCancel = (id) => {
    const updated = orders.map((order) =>
      order.id === id
        ? {
            ...order,
            status: 'Bekor qilindi',
            canceledBy: isAdmin ? 'admin' : 'user',
            isRead: isAdmin ? false : true
          }
        : order
    )
    localStorage.setItem('orders', JSON.stringify(updated))
    setOrders(updated)
  }

  const handleDelete = (id) => {
    const updated = orders.filter((order) => order.id !== id)
    localStorage.setItem('orders', JSON.stringify(updated))
    setOrders(updated)
  }

  return (
    <div className="container orders-page">
      <h1 className="title">
        {isAdmin ? 'Buyurtmalar' : 'Buyurtmalarim'} ({visibleOrders.length})
      </h1>

      {visibleOrders.length === 0 ? (
        <p className="empty-orders">Hozircha buyurtmalar yo'q.</p>
      ) : (
        <div className="orders-list">
          {visibleOrders.map((order) => (
            <div className="order-card" key={order.id}>
              <div className="order-top">
                <span className="order-date">{order.date}</span>
                <span
                  className={`order-status ${
                    order.status === 'Bekor qilindi' ? 'canceled' : ''
                  }`}
                >
                  {order.status || "Yig'ilyapti"}
                </span>
              </div>

              {!isAdmin &&
                order.status === 'Bekor qilindi' &&
                order.canceledBy === 'admin' && (
                  <div className="admin-cancel-msg">
                    ⚠️ Buyurtmangiz admin tomonidan bekor qilindi!
                  </div>
                )}

              <h3 className="order-name">{order.suitName}</h3>

              <p className="order-detail">
                👤 Mijoz: <strong>{order.customerName || "Kiritilmagan"}</strong>
              </p>

              <p className="order-detail">
                📞 Telefon:{' '}
                {order.phone ? (
                  <a href={`tel:${order.phone}`}>{order.phone}</a>
                ) : (
                  "Kiritilmagan"
                )}
              </p>

              <p className="order-address">📍 {storeAddress}</p>

              <div className="order-bottom">
                <p className="order-price">Jami: {order.price}</p>

                <div className="item-btns">
                  {order.status !== 'Bekor qilindi' && (
                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={() => handleCancel(order.id)}
                    >
                      Bekor qilish
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      className="done-btn"
                      onClick={() => handleDelete(order.id)}
                    >
                      Bajarildi
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Orders