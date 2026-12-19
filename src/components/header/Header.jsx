import { Link, useNavigate } from 'react-router-dom'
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

  const isAdmin =
    localStorage.getItem('isAdmin') === 'true' ||
    user?.email === 'admin@gmail.com'

  const totalCart =
    typeof cartCount === 'number'
      ? cartCount
      : Array.isArray(cart)
        ? cart.reduce((sum, item) => sum + (item.qty || item.quantity || 1), 0)
        : 0

  const totalWishlist =
    typeof wishlistCount === 'number'
      ? wishlistCount
      : Array.isArray(wishlist)
        ? wishlist.length
        : 0

  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('isAdmin')
    if (typeof setUser === 'function') {
      setUser(null)
    }
    navigate('/login')
  }

  const handleSearch = (e) => {
    if (typeof setSearch === 'function') {
      setSearch(e.target.value)
    }
    if (window.location.pathname !== '/catalgos') {
      navigate('/catalgos')
    }
  }

  return (
    <header className="header">
      <div className="container box1">
        <div className="header-main-row">
          <Link to="/" className="logo">
            AURA CLASSIC
          </Link>

          <nav className="nav mobile-hide">
            <Link to="/">Bosh sahifa</Link>
            <Link to="/catalgos">Katalog</Link>
            <Link to="/orders">
              {isAdmin ? 'Buyurtmalar' : 'Buyurtmalarim'}
            </Link>
            <Link to="/about">Biz haqimizda</Link>
            {isAdmin && <Link to="/admin">Admin</Link>}
          </nav>

          <input
            type="text"
            className="search-inp desktop-search"
            placeholder="Kostyum qidirish..."
            value={search || ''}
            onChange={handleSearch}
          />

          <div className="header-right">
            <Link to="/wishlist" className="icon-btn mobile-hide">
              ❤️ {totalWishlist}
            </Link>

            <Link to="/cart" className="icon-btn mobile-hide">
              🛒 {totalCart}
            </Link>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            {user && (
              <div className="user-box">
                <button
                  type="button"
                  className="user-name-btn"
                  onClick={() => navigate('/profile')}
                >
                  👤 {user.firstName || 'Admin'}
                </button>
                <button
                  type="button"
                  className="logout-btn"
                  onClick={handleLogout}
                >
                  Chiqish
                </button>
              </div>
            )}
          </div>
        </div>

        <input
          type="text"
          className="search-inp mobile-search"
          placeholder="Kostyum qidirish..."
          value={search || ''}
          onChange={handleSearch}
        />
      </div>
    </header>
  )
}

export default Header