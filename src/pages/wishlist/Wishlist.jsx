import { Link } from 'react-router-dom'
import '../catalgos/catalogs.css'

function Wishlist({ wishlist, toggleWishlist, addToCart }) {
  return (
    <div className="container catalgos">
      <h1 className="title">Sevimlilar ({wishlist.length})</h1>

      {wishlist.length === 0 ? (
        <div className="empty-cart">
          <p>Sevimlilar ro'yxati hozircha bo'sh.</p>
          <Link to="/catalgos" className="btn">Katalogga o'tish</Link>
        </div>
      ) : (
        <div className="cards">
          {wishlist.map((item) => (
            <div className="card" key={item.id}>
              <button className="heart-btn" onClick={() => toggleWishlist(item)}>
                ❤️
              </button>
              <img src={item.img} alt={item.name} />
              <div className="card-body">
                <span>{item.category}</span>
                <h3>{item.name}</h3>
                <p className="price">{item.price}</p>
                <button className="btn" onClick={() => addToCart(item)}>
                  Savatchaga qo'shish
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