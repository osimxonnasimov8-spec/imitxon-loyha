import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  FiHeart,
  FiShoppingBag,
  FiSun,
  FiMoon,
  FiUser,
  FiLogOut
} from 'react-icons/fi'
import './header.css'

function Header({
  user,
  setUser,
  cart,
  cartCount,
  wishlist,
  wishlistCount,
  darkMode,
  setDarkMode,
  search,
  setSearch
}) {
  const navigate = useNavigate()
  const location = useLocation()

  const [cartPulse, setCartPulse] = useState(false)
  const [wishPulse, setWishPulse] = useState(false)

  const isAdmin =
    localStorage.getItem('isAdmin') === 'true' ||
    user?.email === 'admin@gmail.com'

  const totalCart = useMemo(() => {
    if (typeof cartCount === 'number') return cartCount
    if (!Array.isArray(cart)) return 0
    return cart.reduce(
      (sum, item) => sum + (Number(item?.qty ?? item?.quantity) || 1),
      0
    )
  }, [cart, cartCount])

  const totalWishlist = useMemo(() => {
    if (typeof wishlistCount === 'number') return wishlistCount
    return Array.isArray(wishlist) ? wishlist.length : 0
  }, [wishlist, wishlistCount])

  useEffect(() => {
    if (totalCart === 0) return
    setCartPulse(true)
    const timer = setTimeout(() => setCartPulse(false), 320)
    return () => clearTimeout(timer)
  }, [totalCart])

  useEffect(() => {
    if (totalWishlist === 0) return
    setWishPulse(true)
    const timer = setTimeout(() => setWishPulse(false), 320)
    return () => clearTimeout(timer)
  }, [totalWishlist])

  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('isAdmin')
    if (typeof setUser === 'function') {
      setUser(null)
    }
    navigate('/login', { replace: true })
  }

  const handleSearch = (e) => {
    const value = e.target.value
    if (typeof setSearch === 'function') {
      setSearch(value)
    }
    if (location.pathname !== '/catalgos') {
      navigate('/catalgos')
    }
  }

  const handleClearSearch = () => {
    if (typeof setSearch === 'function') {
      setSearch('')
    }
  }

  return (
    <header className="header">
      <div className="container box1">
        <div className="header-main-row">
          <Link to="/" className="logo">
            AURA CLASSIC
          </Link>

          <nav className="nav mobile-hide" aria-label="Asosiy menyu">
            <NavLink
              to="/"
              end
              className={({ isActive }) => (isActive ? 'active' : undefined)}
            >
              Bosh sahifa
            </NavLink>
            <NavLink
              to="/catalgos"
              className={({ isActive }) => (isActive ? 'active' : undefined)}
            >
              Katalog
            </NavLink>
            <NavLink
              to="/orders"
              className={({ isActive }) => (isActive ? 'active' : undefined)}
            >
              {isAdmin ? 'Buyurtmalar' : 'Buyurtmalarim'}
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) => (isActive ? 'active' : undefined)}
            >
              Biz haqimizda
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) => (isActive ? 'active' : undefined)}
              >
                Admin
              </NavLink>
            )}
          </nav>

          <div className="search-wrap desktop-search">
            <input
              type="search"
              className="search-inp"
              placeholder="Kostyum qidirish..."
              value={search || ''}
              onChange={handleSearch}
              aria-label="Kostyum qidirish"
            />
            {search && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={handleClearSearch}
                aria-label="Qidiruvni tozalash"
              >
                ✕
              </button>
            )}
          </div>

          <div className="header-right">
            <Link
              to="/wishlist"
              className={`icon-btn mobile-hide ${wishPulse ? 'is-pulse' : ''}`}
              aria-label="Saralanganlar"
              title="Saralanganlar"
            >
              <FiHeart className="header-icon header-heart-icon" />
              <span>{totalWishlist}</span>
            </Link>

            <Link
              to="/cart"
              className={`icon-btn mobile-hide ${cartPulse ? 'is-pulse' : ''}`}
              aria-label="Savatcha"
              title="Savatcha"
            >
              <FiShoppingBag className="header-icon" />
              <span>{totalCart}</span>
            </Link>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Kunduzgi rejim' : 'Tungi rejim'}
              title={darkMode ? 'Kunduzgi rejim' : 'Tungi rejim'}
            >
              {darkMode ? (
                <FiSun className="header-icon" />
              ) : (
                <FiMoon className="header-icon" />
              )}
            </button>

            {user && (
              <div className="user-box">
                <button
                  type="button"
                  className="user-name-btn"
                  onClick={() => navigate('/profile')}
                  title="Profil"
                >
                  <FiUser className="header-icon" />
                  <span>{user.firstName || 'Admin'}</span>
                </button>
                <button
                  type="button"
                  className="logout-btn"
                  onClick={handleLogout}
                  aria-label="Chiqish"
                  title="Chiqish"
                >
                  <FiLogOut className="header-icon" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="search-wrap mobile-search-wrap">
          <input
            type="search"
            className="search-inp mobile-search"
            placeholder="Kostyum qidirish..."
            value={search || ''}
            onChange={handleSearch}
            aria-label="Mobil qidiruv"
          />
          {search && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={handleClearSearch}
              aria-label="Qidiruvni tozalash"
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header