import { Link } from 'react-router-dom'
import { FiHeart } from 'react-icons/fi'
import '../catalgos/catalogs.css'

function Wishlist({ wishlist = [], toggleWishlist, addToCart }) {
  return (
    <div className="container catalgos wishlist-page">
      <h1 className="title">Sevimlilar ({wishlist.length})</h1>

      {wishlist.length === 0 ? (
        <div className="empty-cart">
          <p>Sevimlilar ro&apos;yxati hozircha bo&apos;sh.</p>
          <Link to="/catalgos" className="btn">
            Katalogga o&apos;tish
          </Link>
        </div>
      ) : (
        <div className="cards">
          {wishlist.map((item) => (
            <div className="card" key={item.id}>
              <button
                type="button"
                className="heart-btn active"
                onClick={() => toggleWishlist(item)}
                aria-label="Sevimlilardan o'chirish"
              >
                <FiHeart className="wishlist-heart-icon" />
              </button>
              <img src={item.img} alt={item.name} />
              <div className="card-body">
                <span>{item.category}</span>
                <h3>{item.name}</h3>
                <p className="price">{item.price}</p>
                <button
                  type="button"
                  className="btn"
                  onClick={() => addToCart(item)}
                >
                  Savatchaga qo&apos;shish
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Wishlist