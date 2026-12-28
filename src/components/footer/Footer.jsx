import { Link } from 'react-router-dom'
import {
  FiPhone,
  FiMapPin,
  FiClock,
  FiInstagram,
  FiSend,
  FiArrowUp
} from 'react-icons/fi'
import './footer.css'

function Footer({ siteSettings = {} }) {
  const brandName = siteSettings.brandName || 'AURA CLASSIC'
  const footerText =
    siteSettings.footerText ||
    "Erkaklar uchun sifatli va zamonaviy kostyum-shimlar do'koni."
  const phone = siteSettings.phone || '+998 99 233 08 80'
  const address = siteSettings.address || 'Namangan shahar, Xamza Kalsavoy'
  const workHours = siteSettings.workHours || 'Har kuni: 09:00 - 21:00'

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-col">
          <Link to="/" className="footer-logo">
            {brandName}
          </Link>
          <p className="footer-desc">{footerText}</p>

          <div className="footer-socials">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="footer-social-btn"
              aria-label="Instagram"
              title="Instagram"
            >
              <FiInstagram className="footer-icon" />
            </a>
            <a
              href="https://t.me"
              target="_blank"
              rel="noreferrer"
              className="footer-social-btn"
              aria-label="Telegram"
              title="Telegram"
            >
              <FiSend className="footer-icon" />
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h4>Bo&apos;limlar</h4>
          <ul className="footer-links">
            <li><Link to="/">Bosh sahifa</Link></li>
            <li><Link to="/catalgos">Katalog</Link></li>
            <li><Link to="/cart">Savatcha</Link></li>
            <li><Link to="/wishlist">Saralanganlar</Link></li>
            <li><Link to="/about">Biz haqimizda</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Aloqa</h4>
          <ul className="footer-contacts">
            <li>
              <FiPhone className="footer-icon footer-gold" />
              <a href={`tel:${phone.replace(/\s+/g, '')}`}>{phone}</a>
            </li>
            <li>
              <FiMapPin className="footer-icon footer-gold" />
              <span>{address}</span>
            </li>
            <li>
              <FiClock className="footer-icon footer-gold" />
              <span>{workHours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-box">
          <p>© {new Date().getFullYear()} {brandName}. Barcha huquqlar himoyalangan.</p>
          <button
            type="button"
            className="footer-top-btn"
            onClick={scrollToTop}
            aria-label="Yuqoriga qaytish"
            title="Yuqoriga qaytish"
          >
            <FiArrowUp className="footer-icon" />
          </button>
        </div>
      </div>
    </footer>
  )
}

export default Footer