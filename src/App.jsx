import { useState, useEffect, useCallback } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Header from './components/header/Header'
import Footer from './components/footer/Footer'
import MobileNav from './components/mobileNav/MobileNav'
import Home from './pages/home/Home'
import Catalgos from './pages/catalgos/Catalogs'
import Cart from './pages/cart/Cart'
import Wishlist from './pages/wishlist/Wishlist'
import Orders from './pages/orders/Orders'
import Profile from './pages/profile/Profile'
import About from './pages/about/Main'
import Admin from './pages/admin/Admin'
import AdminLogin from './pages/admin/AdminLogin'
import Login from './pages/login/Login'
import Register from './pages/signup/SignUp'
import { API_URL } from './config/api'
import './App.css'

const defaultCategories = ['Hammasi', 'Klassik', 'Troika', 'Smoking', 'Yozgi']

const defaultSiteSettings = {
  brandName: 'ROYAL SUITS',
  footerText: "Erkaklar uchun sifatli va zamonaviy kostyum-shimlar do'koni.",
  phone: '+998 99 233 08 80',
  address: 'Namangan shahar, Xamza Kalsavoy',
  workHours: 'Har kuni: 09:00 - 21:00',
  aboutTitle: 'Biz haqimizda',
  aboutText:
    "ROYAL SUITS — erkaklar uchun sifatli, zamonaviy va klassik kostyum-shimlar do'koni. To'y, ofis va maxsus tadbirlar uchun eng sara modellarni taklif qilamiz."
}

function safeParseJson(raw, fallback) {
  if (!raw) return fallback
  try {
    return JSON.parse(raw)
  } catch (_) {
    return fallback
  }
}

function normalizeCategories(list) {
  const names = (Array.isArray(list) ? list : [])
    .map((item) => (typeof item === 'string' ? item : item?.name))
    .map((name) => (name || '').trim())
    .filter((name) => name && name.toLowerCase() !== 'hammasi')

  return ['Hammasi', ...Array.from(new Set(names))]
}

function App() {
  const location = useLocation()

  const [user, setUser] = useState(() =>
    safeParseJson(localStorage.getItem('user'), null)
  )

  const [cart, setCart] = useState(() =>
    safeParseJson(localStorage.getItem('cart'), [])
  )

  const [wishlist, setWishlist] = useState(() =>
    safeParseJson(localStorage.getItem('wishlist'), [])
  )

  const [categories, setCategories] = useState(() =>
    normalizeCategories(safeParseJson(localStorage.getItem('categories'), defaultCategories))
  )

  const [siteSettings, setSiteSettings] = useState(() => ({
    ...defaultSiteSettings,
    ...safeParseJson(localStorage.getItem('siteSettings'), {})
  }))

  const [darkMode, setDarkMode] = useState(false)
  const [search, setSearch] = useState('')
  const [adminAlert, setAdminAlert] = useState(null)

  const isAdmin =
    localStorage.getItem('isAdmin') === 'true' ||
    user?.email === 'admin@gmail.com'

  const isLoggedIn = Boolean(user) || isAdmin
  const hasRegistered = localStorage.getItem('hasRegistered') === 'true'
  const authRedirect = hasRegistered ? '/login' : '/register'

  const isAuthPage =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/admin-login'

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist))
  }, [wishlist])

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories))
  }, [categories])

  useEffect(() => {
    localStorage.setItem('siteSettings', JSON.stringify(siteSettings))
  }, [siteSettings])

  useEffect(() => {
    if (!isLoggedIn) return
    const controller = new AbortController()

    const fetchCategoriesFromApi = async () => {
      try {
        const res = await fetch(`${API_URL}/categories`, {
          signal: controller.signal
        })
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data) && data.length > 0) {
            setCategories(normalizeCategories(data))
            return
          }
        }
      } catch (err) {
        if (err.name === 'AbortError') return
      }

      try {
        const suitsRes = await fetch(`${API_URL}/suits`, {
          signal: controller.signal
        })
        if (suitsRes.ok) {
          const suitsData = await suitsRes.json()
          if (Array.isArray(suitsData) && suitsData.length > 0) {
            const suitCats = suitsData.map((s) => s.category)
            setCategories((prev) => normalizeCategories([...prev, ...suitCats]))
          }
        }
      } catch (_) {}
    }

    fetchCategoriesFromApi()
    return () => controller.abort()
  }, [isLoggedIn, location.pathname])

  useEffect(() => {
    if (!isLoggedIn) return
    const controller = new AbortController()

    fetch(`${API_URL}/settings`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setSiteSettings((prev) => ({ ...prev, ...data[0] }))
        } else if (data && typeof data === 'object' && !Array.isArray(data)) {
          setSiteSettings((prev) => ({ ...prev, ...data }))
        }
      })
      .catch(() => {})

    return () => controller.abort()
  }, [isLoggedIn])

  useEffect(() => {
    const savedUser = safeParseJson(localStorage.getItem('user'), null)
    setUser(savedUser)

    const currentIsAdmin =
      localStorage.getItem('isAdmin') === 'true' ||
      savedUser?.email === 'admin@gmail.com'

    if (!savedUser || currentIsAdmin) {
      setAdminAlert(null)
      return
    }

    const savedOrders = safeParseJson(localStorage.getItem('orders'), [])
    const canceledOrder = savedOrders.find((o) => {
      const sameUser =
        (o.customerEmail && o.customerEmail === savedUser.email) ||
        (!o.customerEmail &&
          o.customerName &&
          savedUser.firstName &&
          o.customerName
            .toLowerCase()
            .includes(savedUser.firstName.toLowerCase()))

      return sameUser && o.canceledBy === 'admin' && o.isRead === false
    })

    setAdminAlert(canceledOrder || null)
  }, [location.pathname])

  const closeAdminAlert = useCallback(() => {
    const savedUser = safeParseJson(localStorage.getItem('user'), null)
    const savedOrders = safeParseJson(localStorage.getItem('orders'), [])
    const updated = savedOrders.map((o) => {
      const sameUser =
        (o.customerEmail && o.customerEmail === savedUser?.email) ||
        (!o.customerEmail &&
          o.customerName &&
          savedUser?.firstName &&
          o.customerName
            .toLowerCase()
            .includes(savedUser.firstName.toLowerCase()))

      return sameUser && o.canceledBy === 'admin' ? { ...o, isRead: true } : o
    })
    localStorage.setItem('orders', JSON.stringify(updated))
    setAdminAlert(null)
  }, [])

  const addToCart = useCallback((item) => {
    const addQty = Math.max(1, Number(item?.qty ?? item?.quantity) || 1)
    setCart((prev) => {
      const idx = prev.findIndex((c) => String(c.id) === String(item.id))
      if (idx >= 0) {
        const next = [...prev]
        const currentQty = Number(next[idx]?.qty ?? next[idx]?.quantity) || 1
        next[idx] = { ...next[idx], qty: currentQty + addQty }
        return next
      }
      return [...prev, { ...item, qty: addQty }]
    })
  }, [])

  const toggleWishlist = useCallback((item) => {
    setWishlist((prev) => {
      const exists = prev.some((w) => String(w.id) === String(item.id))
      if (exists) {
        return prev.filter((w) => String(w.id) !== String(item.id))
      }
      return [...prev, item]
    })
  }, [])

  return (
    <div className={darkMode ? 'app dark' : 'app'}>
      {isLoggedIn && !isAuthPage && (
        <Header
          user={user}
          setUser={setUser}
          cart={cart}
          wishlist={wishlist}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          search={search}
          setSearch={setSearch}
        />
      )}

      {isLoggedIn && !isAuthPage && adminAlert && (
        <div className="cancel-banner">
          <div className="container cancel-banner-box">
            <p>
              ⚠️ <strong>{adminAlert.suitName}</strong> — buyurtmangiz admin
              tomonidan bekor qilindi!
            </p>
            <button
              type="button"
              className="cancel-banner-btn"
              onClick={closeAdminAlert}
            >
              Tushunarli
            </button>
          </div>
        </div>
      )}

      <main className="app-main">
        <Routes>
          <Route
            path="/register"
            element={
              isLoggedIn ? <Navigate to="/" replace /> : <Register setUser={setUser} />
            }
          />
          <Route
            path="/login"
            element={
              isLoggedIn ? <Navigate to="/" replace /> : <Login setUser={setUser} />
            }
          />
          <Route
            path="/admin-login"
            element={
              isAdmin ? <Navigate to="/admin" replace /> : <AdminLogin setUser={setUser} />
            }
          />

          <Route
            path="/"
            element={
              isLoggedIn ? (
                <Home
                  addToCart={addToCart}
                  wishlist={wishlist}
                  toggleWishlist={toggleWishlist}
                />
              ) : (
                <Navigate to={authRedirect} replace />
              )
            }
          />
          <Route
            path="/catalgos"
            element={
              isLoggedIn ? (
                <Catalgos
                  search={search}
                  addToCart={addToCart}
                  wishlist={wishlist}
                  toggleWishlist={toggleWishlist}
                  categories={categories}
                  user={user}
                />
              ) : (
                <Navigate to={authRedirect} replace />
              )
            }
          />
          <Route
            path="/cart"
            element={
              isLoggedIn ? (
                <Cart cart={cart} setCart={setCart} />
              ) : (
                <Navigate to={authRedirect} replace />
              )
            }
          />
          <Route
            path="/wishlist"
            element={
              isLoggedIn ? (
                <Wishlist
                  wishlist={wishlist}
                  toggleWishlist={toggleWishlist}
                  addToCart={addToCart}
                />
              ) : (
                <Navigate to={authRedirect} replace />
              )
            }
          />
          <Route
            path="/orders"
            element={
              isLoggedIn ? <Orders /> : <Navigate to={authRedirect} replace />
            }
          />
          <Route
            path="/profile"
            element={
              isLoggedIn ? (
                <Profile user={user} setUser={setUser} isAdmin={isAdmin} />
              ) : (
                <Navigate to={authRedirect} replace />
              )
            }
          />
          <Route
            path="/about"
            element={
              isLoggedIn ? (
                <About siteSettings={siteSettings} />
              ) : (
                <Navigate to={authRedirect} replace />
              )
            }
          />
          <Route
            path="/admin"
            element={
              isAdmin ? (
                <Admin
                  categories={categories}
                  setCategories={setCategories}
                  siteSettings={siteSettings}
                  setSiteSettings={setSiteSettings}
                />
              ) : (
                <Navigate to="/admin-login" replace />
              )
            }
          />
          <Route
            path="*"
            element={<Navigate to={isLoggedIn ? '/' : authRedirect} replace />}
          />
        </Routes>
      </main>

      {isLoggedIn && !isAuthPage && <Footer siteSettings={siteSettings} />}
      {isLoggedIn && !isAuthPage && (
        <MobileNav cart={cart} wishlist={wishlist} isAdmin={isAdmin} />
      )}
    </div>
  )
}

export default App