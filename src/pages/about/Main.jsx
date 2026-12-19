import './about.css'

function Main({ siteSettings = {} }) {
  const brandName = siteSettings.brandName || 'Royal Suits'
  const aboutTitle = siteSettings.aboutTitle || 'Biz Haqimizda'
  const aboutText =
    siteSettings.aboutText ||
    "Royal Suits do'koni 2020-yildan beri mijozlarga yuqori sifatli turk va italyan matolaridan tikilgan kostyum-shimlarni taqdim etib kelmoqda."
  const aboutText2 =
    siteSettings.aboutText2 ||
    "Har bir model qulaylik, did va zamonaviy uslubni o'zida mujassam etgan. Bizda siz o'zingizga mos o'lcham va rangdagi kostyumni osongina topasiz."
  const aboutImg =
    siteSettings.aboutImg ||
    'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=700'

  return (
    <div className="container about">
      <div className="about-box">
        <div className="about-text">
          <h1>{aboutTitle}</h1>
          <p>{aboutText}</p>
          <p>{aboutText2}</p>
          <div className="stats">
            <div className="stat-card">
              <h2>5+</h2>
              <p>Yillik tajriba</p>
            </div>
            <div className="stat-card">
              <h2>3000+</h2>
              <p>Mamnun mijozlar</p>
            </div>
            <div className="stat-card">
              <h2>100%</h2>
              <p>Sifatli mato</p>
            </div>
          </div>
        </div>

        <div className="about-img">
          <img src={aboutImg} alt={brandName} />
        </div>
      </div>
    </div>
  )
}

export default Main