import './footer.css'

function Footer({ siteSettings = {} }) {
  const brandName = siteSettings.brandName || 'ROYAL SUITS'
  const footerText =
    siteSettings.footerText ||
    "Erkaklar uchun sifatli va zamonaviy kostyum-shimlar do'koni."
  const phone = siteSettings.phone || '+998 99 233 08 80'
  const address = siteSettings.address || 'Namangan shahar, Xamza Kalsavoy'

  return (
    <footer className="footer">
      <div className="container box2">
        <div>
          <h3 className="logo">{brandName}</h3>
          <p className="text">{footerText}</p>
        </div>
        <div>
          <h4>Aloqa</h4>
          <p className="text">
            Tel:{' '}
            <a
              href={`tel:${phone.replace(/\s+/g, '')}`}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              {phone}
            </a>
          </p>
          <p>📍 Mahsulot olish joyi: {address}</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer