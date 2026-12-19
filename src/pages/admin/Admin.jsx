import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_URL } from '../../config/api'
import {
  fetchAllReviews,
  replyToReview,
  removeReview
} from '../../utils/reviewsApi'
import './admin.css'

const defaultCategories = ['Hammasi', 'Klassik', 'Troika', 'Smoking', 'Yozgi']

function Admin({
  categories = defaultCategories,
  setCategories,
  siteSettings = {},
  setSiteSettings
}) {
  const navigate = useNavigate()
  const [suits, setSuits] = useState([])
  const [orders, setOrders] = useState([])
  const [users, setUsers] = useState([])
  const [categoryItems, setCategoryItems] = useState([])
  const [reviews, setReviews] = useState([])
  const [replyInputs, setReplyInputs] = useState({})
  const [replyStatusMsg, setReplyStatusMsg] = useState('')

  const [newCategory, setNewCategory] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState(
    categories.find((c) => c !== 'Hammasi') || 'Klassik'
  )
  const [price, setPrice] = useState('')
  const [oldPrice, setOldPrice] = useState('')
  const [discount, setDiscount] = useState('')
  const [img, setImg] = useState('')
  const [color, setColor] = useState('')
  const [fabric, setFabric] = useState('')
  const [sizes, setSizes] = useState('46, 48, 50, 52, 54')
  const [description, setDescription] = useState('')
  const [editId, setEditId] = useState(null)

  const [brandName, setBrandName] = useState(siteSettings.brandName || 'AURA CLASSIC')
  const [phone, setPhone] = useState(siteSettings.phone || '+998 90 123 45 67')
  const [address, setAddress] = useState(siteSettings.address || '')
  const [workHours, setWorkHours] = useState(siteSettings.workHours || '')
  const [aboutTitle, setAboutTitle] = useState(siteSettings.aboutTitle || 'Biz haqimizda')
  const [aboutText, setAboutText] = useState(siteSettings.aboutText || '')

  const getSuits = () => {
    fetch(`${API_URL}/suits`)
      .then((res) => res.json())
      .then((data) => setSuits(Array.isArray(data) ? data : []))
      .catch(() => setSuits([]))
  }

  const getOrders = () => {
    const savedOrders = JSON.parse(localStorage.getItem('orders') || '[]')
    setOrders(Array.isArray(savedOrders) ? savedOrders : [])
  }

  const getUsers = () => {
    fetch(`${API_URL}/users`)
      .then((res) => res.json())
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setUsers([]))
  }

  const getCategoriesFromApi = () => {
    fetch(`${API_URL}/categories`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setCategoryItems(data)
        }
      })
      .catch(() => {})
  }

  const getReviews = () => {
    fetchAllReviews().then((list) => {
      const arr = Array.isArray(list) ? list : []
      setReviews(arr)
      setReplyInputs((prev) => {
        const next = { ...prev }
        arr.forEach((item) => {
          if (next[item.id] === undefined) {
            next[item.id] = item.adminReply || ''
          }
        })
        return next
      })
    })
  }

  useEffect(() => {
    const isAdmin = localStorage.getItem('isAdmin')
    if (isAdmin !== 'true') {
      navigate('/admin-login')
      return
    }

    getSuits()
    getOrders()
    getUsers()
    getCategoriesFromApi()
    getReviews()
  }, [navigate])

  const showReplyToast = (msg) => {
    setReplyStatusMsg(msg)
    setTimeout(() => setReplyStatusMsg(''), 2500)
  }

  const handleLogout = () => {
    localStorage.removeItem('isAdmin')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const handleSaveSettings = (e) => {
    e.preventDefault()
    const updated = {
      brandName: brandName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      workHours: workHours.trim(),
      aboutTitle: aboutTitle.trim(),
      aboutText: aboutText.trim()
    }
    if (setSiteSettings) {
      setSiteSettings(updated)
    } else {
      localStorage.setItem('siteSettings', JSON.stringify(updated))
    }
    alert("Sayt ma'lumotlari saqlandi!")
  }

  const handleAddCategory = async (e) => {
    e.preventDefault()
    const trimmed = newCategory.trim()
    if (!trimmed) return

    const exists = categories.some(
      (c) => c.toLowerCase() === trimmed.toLowerCase()
    )
    if (exists) {
      alert("Bu kategoriya allaqachon mavjud!")
      return
    }

    try {
      const res = await fetch(`${API_URL}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed })
      })

      if (res.ok) {
        const created = await res.json()
        setCategoryItems((prev) => [...prev, created])
      }
    } catch (_) {}

    const updated = [...categories, trimmed]
    if (setCategories) {
      setCategories(updated)
    } else {
      localStorage.setItem('categories', JSON.stringify(updated))
    }
    setNewCategory('')
  }

  const handleDeleteCategory = async (cat) => {
    if (cat === 'Hammasi') return

    const matched = categoryItems.find((item) => {
      const itemName = typeof item === 'string' ? item : item?.name
      return itemName && itemName.toLowerCase() === cat.toLowerCase()
    })

    if (matched && typeof matched === 'object' && matched.id !== undefined) {
      try {
        await fetch(`${API_URL}/categories/${matched.id}`, {
          method: 'DELETE'
        })
        setCategoryItems((prev) => prev.filter((item) => item.id !== matched.id))
      } catch (_) {}
    }

    const updated = categories.filter((item) => item !== cat)
    if (setCategories) {
      setCategories(updated)
    } else {
      localStorage.setItem('categories', JSON.stringify(updated))
    }

    if (category === cat) {
      setCategory(updated.find((c) => c !== 'Hammasi') || 'Klassik')
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImg(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const resetForm = () => {
    setEditId(null)
    setName('')
    setCategory(categories.find((c) => c !== 'Hammasi') || 'Klassik')
    setPrice('')
    setOldPrice('')
    setDiscount('')
    setImg('')
    setColor('')
    setFabric('')
    setSizes('46, 48, 50, 52, 54')
    setDescription('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!img) {
      alert("Rasm URL kiriting yoki fayldan rasm tanlang!")
      return
    }

    const numericDiscount = Math.min(90, Math.max(0, Number(discount) || 0))
    const parsedSizes = sizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const payload = {
      name: name.trim(),
      category,
      price: price.trim(),
      oldPrice: oldPrice.trim(),
      discount: numericDiscount,
      img,
      color: color.trim(),
      fabric: fabric.trim(),
      sizes: parsedSizes,
      description: description.trim()
    }

    if (editId) {
      fetch(`${API_URL}/suits/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then((res) => res.json())
        .then(() => {
          resetForm()
          getSuits()
          alert("Mahsulot yangilandi!")
        })
    } else {
      fetch(`${API_URL}/suits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then((res) => res.json())
        .then(() => {
          resetForm()
          getSuits()
          alert("Mahsulot qo'shildi!")
        })
    }
  }

  const handleEdit = (item) => {
    setEditId(item.id)
    setName(item.name || '')
    setCategory(item.category || 'Klassik')
    setPrice(item.price || '')
    setOldPrice(item.oldPrice || '')
    setDiscount(item.discount ? String(item.discount) : '')
    setImg(item.img || '')
    setColor(item.color || '')
    setFabric(item.fabric || '')
    setSizes(
      Array.isArray(item.sizes)
        ? item.sizes.join(', ')
        : item.sizes || '46, 48, 50, 52, 54'
    )
    setDescription(item.description || '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteSuit = (id) => {
    fetch(`${API_URL}/suits/${id}`, {
      method: 'DELETE'
    }).then(() => getSuits())
  }

  const handleDeleteOrder = (id) => {
    const updated = orders.filter((o) => o.id !== id)
    localStorage.setItem('orders', JSON.stringify(updated))
    setOrders(updated)
  }

  const handleCancelOrderAdmin = (id) => {
    const updated = orders.map((o) =>
      o.id === id ? { ...o, status: 'Bekor qilindi', canceledBy: 'admin', isRead: false } : o
    )
    localStorage.setItem('orders', JSON.stringify(updated))
    setOrders(updated)
  }

  const handleDeleteUser = (id) => {
    fetch(`${API_URL}/users/${id}`, {
      method: 'DELETE'
    }).then(() => getUsers())
  }

  const handleReplySubmit = async (reviewId, authorName) => {
    const text = (replyInputs[reviewId] || '').trim()
    if (!text) {
      alert("Avval javob matnini yozing!")
      return
    }
    const updated = await replyToReview(reviewId, text)
    setReviews(updated)
    showReplyToast(`${authorName || 'Foydalanuvchi'} sharhiga javob yozildi!`)
  }

  const handleClearReply = async (reviewId) => {
    const updated = await replyToReview(reviewId, '')
    setReviews(updated)
    setReplyInputs((prev) => ({
      ...prev,
      [reviewId]: ''
    }))
    showReplyToast("Javob o'chirildi!")
  }

  const handleDeleteReview = async (reviewId) => {
    const updated = await removeReview(reviewId)
    setReviews(updated)
    showReplyToast("Sharh o'chirildi!")
  }

  const getOrderTitle = (order) => {
    if (order.suitName) return order.suitName
    if (order.name) return order.name
    if (Array.isArray(order.items) && order.items.length > 0) {
      return order.items
        .map((i) => `${i.name} (${i.qty || i.quantity || 1} ta)`)
        .join(', ')
    }
    return "Kostyum buyurtmasi"
  }

  const getOrderCustomer = (order) => {
    if (order.customerName) return order.customerName
    if (order.userName) return order.userName
    if (order.firstName || order.lastName) {
      return `${order.firstName || ''} ${order.lastName || ''}`.trim()
    }
    return "Kiritilmagan"
  }

  const getOrderPhone = (order) => {
    return order.phone || order.tel || order.phoneNumber || ''
  }

  return (
    <div className="container admin">
      <div className="admin-top">
        <h1 className="title">Admin Panel</h1>
        <button type="button" className="logout-btn" onClick={handleLogout}>
          Chiqish
        </button>
      </div>

      <div className="stats-box">
        <div className="stat-card">
          <h3>Jami Odamlar</h3>
          <p>{users.length} ta</p>
        </div>
        <div className="stat-card">
          <h3>Jami Mahsulotlar</h3>
          <p>{suits.length} ta</p>
        </div>
        <div className="stat-card">
          <h3>Jami Buyurtmalar</h3>
          <p>{orders.length} ta</p>
        </div>
      </div>

      <h2 className="title">Kelgan Buyurtmalar ({orders.length})</h2>

      {orders.length === 0 ? (
        <p className="empty-orders">Hozircha buyurtmalar yo'q.</p>
      ) : (
        <div className="admin-list">
          {orders.map((order) => {
            const phone = getOrderPhone(order)
            return (
              <div className="admin-item" key={order.id}>
                <div className="order-info">
                  <h3 className="order-product">
                    🛍️ Buyurtma: {getOrderTitle(order)}
                  </h3>
                  <p className="order-customer">
                    👤 Ism-familiya: <strong>{getOrderCustomer(order)}</strong>
                  </p>
                  <p className="order-phone">
                    📞 Telefon:{' '}
                    {phone ? (
                      <a href={`tel:${phone}`}>{phone}</a>
                    ) : (
                      <span>Kiritilmagan</span>
                    )}
                  </p>
                  <p className="order-meta">
                    💰 Narxi: {order.price || order.total || "Ko'rsatilmagan"} | 📅 {order.date || ''} | Holat:{' '}
                    <strong>{order.status || "Yig'ilyapti"}</strong>
                  </p>
                </div>

                <div className="item-btns">
                  {order.status !== 'Bekor qilindi' && (
                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={() => handleCancelOrderAdmin(order.id)}
                    >
                      Bekor qilish
                    </button>
                  )}
                  <button
                    type="button"
                    className="done-btn"
                    onClick={() => handleDeleteOrder(order.id)}
                  >
                    Bajarildi
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <h2 className="title">Foydalanuvchilar Sharhlari ({reviews.length})</h2>

      {replyStatusMsg && (
        <p className="empty-orders">
          <strong>{replyStatusMsg}</strong>
        </p>
      )}

      {reviews.length === 0 ? (
        <p className="empty-orders">Hozircha sharhlar yo'q.</p>
      ) : (
        <div className="admin-list">
          {reviews.map((rev) => {
            const reviewerName = rev.author || 'Foydalanuvchi'
            return (
              <div className="admin-item" key={rev.id}>
                <div className="order-info">
                  <h3>
                    💬 {reviewerName}{' '}
                    <span>({rev.product || 'AURA CLASSIC'})</span>
                  </h3>
                  {rev.email && <p>✉️ {rev.email}</p>}
                  <p>
                    ⭐ {rev.rating || 5}/5 · {rev.date || ''}
                  </p>
                  <p>
                    <strong>Sharh:</strong> {rev.text}
                  </p>
                  {rev.adminReply && (
                    <p>
                      <strong>Admin javobi ({reviewerName} uchun):</strong>{' '}
                      {rev.adminReply}
                    </p>
                  )}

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
                      className="admin-inp"
                      placeholder={`${reviewerName} sharhiga javob yozing...`}
                      value={replyInputs[rev.id] ?? ''}
                      onChange={(e) =>
                        setReplyInputs((prev) => ({
                          ...prev,
                          [rev.id]: e.target.value
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => handleReplySubmit(rev.id, reviewerName)}
                    >
                      Javob yozish
                    </button>
                    {rev.adminReply && (
                      <button
                        type="button"
                        className="cancel-btn"
                        onClick={() => handleClearReply(rev.id)}
                      >
                        Javobni o'chirish
                      </button>
                    )}
                  </div>
                </div>

                <div className="item-btns">
                  <button
                    type="button"
                    className="del-btn"
                    onClick={() => handleDeleteReview(rev.id)}
                  >
                    Sharhni o'chirish
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <h2 className="title">Sayt Ma'lumotlari (Footer va Biz haqimizda)</h2>

      <form className="admin-form" onSubmit={handleSaveSettings}>
        <input
          type="text"
          className="admin-inp"
          placeholder="Do'kon nomi"
          value={brandName}
          onChange={(e) => setBrandName(e.target.value)}
        />
        <input
          type="text"
          className="admin-inp"
          placeholder="Telefon raqam (masalan: +998 90 123 45 67)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <input
          type="text"
          className="admin-inp"
          placeholder="Manzil (Footer uchun)"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <input
          type="text"
          className="admin-inp"
          placeholder="Ish vaqti"
          value={workHours}
          onChange={(e) => setWorkHours(e.target.value)}
        />
        <input
          type="text"
          className="admin-inp"
          placeholder="Biz haqimizda sarlavhasi"
          value={aboutTitle}
          onChange={(e) => setAboutTitle(e.target.value)}
        />
        <textarea
          className="admin-inp"
          rows="4"
          placeholder="Biz haqimizda matni..."
          value={aboutText}
          onChange={(e) => setAboutText(e.target.value)}
        />
        <button type="submit" className="btn">
          Ma'lumotlarni saqlash
        </button>
      </form>

      <h2 className="title">Kategoriyalar (Bo'limlar)</h2>

      <form className="admin-cat-form" onSubmit={handleAddCategory}>
        <input
          type="text"
          className="admin-inp"
          placeholder="Yangi kategoriya nomi (masalan: Qishki, Kuzgi)"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        />
        <button type="submit" className="btn">
          Qo'shish
        </button>
      </form>

      <div className="admin-cat-list">
        {categories.map((cat) => (
          <div className="admin-cat-chip" key={cat}>
            <span>{cat}</span>
            {cat !== 'Hammasi' && (
              <button
                type="button"
                className="admin-cat-del"
                onClick={() => handleDeleteCategory(cat)}
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>

      <h2 className="title">
        {editId ? "Mahsulotni Tahrirlash" : "Yangi Mahsulot Qo'shish"}
      </h2>

      <form className="admin-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="admin-inp"
          placeholder="Kostyum nomi"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <select
          className="admin-inp"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories
            .filter((cat) => cat !== 'Hammasi')
            .map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
        </select>

        <input
          type="text"
          className="admin-inp"
          placeholder="Narxi (masalan: 120$)"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />

        <input
          type="text"
          className="admin-inp"
          placeholder="Eski narxi (ixtiyoriy, masalan: 150$)"
          value={oldPrice}
          onChange={(e) => setOldPrice(e.target.value)}
        />

        <input
          type="number"
          min="0"
          max="90"
          className="admin-inp"
          placeholder="Aksiya chegirma % (ixtiyoriy, masalan: 15)"
          value={discount}
          onChange={(e) => setDiscount(e.target.value)}
        />

        <input
          type="text"
          className="admin-inp"
          placeholder="Rangi (masalan: To'q ko'k)"
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />

        <input
          type="text"
          className="admin-inp"
          placeholder="Mato turi (masalan: 100% Jun)"
          value={fabric}
          onChange={(e) => setFabric(e.target.value)}
        />

        <input
          type="text"
          className="admin-inp"
          placeholder="Razmerlar (masalan: 46, 48, 50, 52, 54)"
          value={sizes}
          onChange={(e) => setSizes(e.target.value)}
        />

        <textarea
          className="admin-inp"
          rows="3"
          placeholder="Mahsulot haqida batafsil ma'lumot..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <input
          type="text"
          className="admin-inp"
          placeholder="Rasm manzili (URL)"
          value={img}
          onChange={(e) => setImg(e.target.value)}
        />

        <input
          type="file"
          accept="image/*"
          className="admin-inp"
          onChange={handleFileChange}
        />

        {img && (
          <div className="img-preview">
            <img src={img} alt="Tanlangan rasm" />
          </div>
        )}

        <div className="form-btns">
          <button type="submit" className="btn">
            {editId ? "Saqlash" : "Qo'shish"}
          </button>
          {editId && (
            <button type="button" className="cancel-btn" onClick={resetForm}>
              Bekor qilish
            </button>
          )}
        </div>
      </form>

      <h2 className="title">Ro'yxatdan o'tgan odamlar ({users.length})</h2>

      {users.length === 0 ? (
        <p className="empty-orders">Hozircha foydalanuvchilar yo'q.</p>
      ) : (
        <div className="admin-list">
          {users.map((u) => (
            <div className="admin-item" key={u.id}>
              <div className="order-info">
                <h3>{u.firstName} {u.lastName}</h3>
                <p>{u.email}</p>
              </div>
              <button
                type="button"
                className="del-btn"
                onClick={() => handleDeleteUser(u.id)}
              >
                O'chirish
              </button>
            </div>
          ))}
        </div>
      )}

      <h2 className="title">Barcha Mahsulotlar ({suits.length})</h2>

      <div className="admin-list">
        {suits.map((item) => (
          <div className="admin-item" key={item.id}>
            <div className="admin-info">
              <img src={item.img} alt={item.name} />
              <div>
                <h3>
                  {item.name}
                  {item.discount > 0 && ` (-${item.discount}%)`}
                </h3>
                <p>
                  {item.category} — {item.price}
                  {item.oldPrice ? ` (eski: ${item.oldPrice})` : ''}
                </p>
                {item.color && <p>Rang: {item.color}</p>}
                {item.fabric && <p>Mato: {item.fabric}</p>}
                {Array.isArray(item.sizes) && item.sizes.length > 0 && (
                  <p>Razmerlar: {item.sizes.join(', ')}</p>
                )}
                {item.description && <p>{item.description}</p>}
              </div>
            </div>
            <div className="item-btns">
              <button
                type="button"
                className="edit-btn"
                onClick={() => handleEdit(item)}
              >
                Tahrirlash
              </button>
              <button
                type="button"
                className="del-btn"
                onClick={() => handleDeleteSuit(item.id)}
              >
                O'chirish
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Admin