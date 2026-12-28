const express = require('express')
const cors = require('cors')
const fs = require('fs')

const app = express()
const PORT = 5000

app.use(cors())
app.use(express.json())

const SUITS_FILE = './suits.json'
const ORDERS_FILE = './orders.json'
const USERS_FILE = './users.json'
const REVIEWS_FILE = './reviews.json'
const CATEGORIES_FILE = './categories.json'
const SETTINGS_FILE = './settings.json'

const defaultSuits = [
  {
    id: 1,
    name: "Klassik Qora Kostyum",
    category: "Klassik",
    price: "1 850 000 so'm",
    img: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600"
  },
  {
    id: 2,
    name: "To'q Ko'k Troika Kostyum",
    category: "Troika",
    price: "2 400 000 so'm",
    img: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600"
  },
  {
    id: 3,
    name: "Premium Smoking",
    category: "Smoking",
    price: "2 900 000 so'm",
    img: "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=600"
  },
  {
    id: 4,
    name: "Kulrang Ofis Kostyumi",
    category: "Klassik",
    price: "1 700 000 so'm",
    img: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600"
  },
  {
    id: 5,
    name: "Bej Rangli Yozgi Kostyum",
    category: "Yozgi",
    price: "1 950 000 so'm",
    img: "https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?w=600"
  },
  {
    id: 6,
    name: "Kuyovlar Uchun Troika",
    category: "Troika",
    price: "3 100 000 so'm",
    img: "https://images.unsplash.com/photo-1598808503746-f34c53b9323e?w=600"
  }
]

const defaultCategories = [
  { id: 1, name: 'Klassik' },
  { id: 2, name: 'Troika' },
  { id: 3, name: 'Smoking' },
  { id: 4, name: 'Yozgi' }
]

const defaultSettings = {
  storeName: 'AURA CLASSIC',
  phone: '',
  currency: "so'm"
}

const readData = (file, defaultData) => {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(defaultData, null, 2))
    return defaultData
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'))
  } catch (_) {
    return defaultData
  }
}

const writeData = (file, data) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2))
}

let suits = readData(SUITS_FILE, defaultSuits)
let orders = readData(ORDERS_FILE, [])
let users = readData(USERS_FILE, [])
let reviews = readData(REVIEWS_FILE, [])
let categories = readData(CATEGORIES_FILE, defaultCategories)
let settings = readData(SETTINGS_FILE, defaultSettings)

app.get('/api/suits', (req, res) => {
  res.json(suits)
})

app.post('/api/suits', (req, res) => {
  const newSuit = {
    id: Date.now(),
    name: req.body.name,
    category: req.body.category,
    price: req.body.price,
    img: req.body.img
  }
  suits.push(newSuit)
  writeData(SUITS_FILE, suits)
  res.status(201).json(newSuit)
})

app.delete('/api/suits/:id', (req, res) => {
  const id = Number(req.params.id)
  suits = suits.filter((item) => item.id !== id)
  writeData(SUITS_FILE, suits)
  res.json({ message: "O'chirildi" })
})

app.get('/api/orders', (req, res) => {
  res.json(orders)
})

app.post('/api/orders', (req, res) => {
  const payload = Array.isArray(req.body) ? req.body : [req.body]
  orders = [...payload, ...orders]
  writeData(ORDERS_FILE, orders)
  res.status(201).json(orders)
})

app.get('/api/users', (req, res) => {
  res.json(users)
})

const handleRegister = (req, res) => {
  const { firstName, lastName, email, password } = req.body || {}

  if (!email || !password) {
    return res.status(400).json({ message: "Email va parol majburiy" })
  }

  const exists = users.some(
    (u) => String(u.email).toLowerCase() === String(email).toLowerCase()
  )
  if (exists) {
    return res.status(409).json({ message: "Bu email allaqachon ro'yxatdan o'tgan" })
  }

  const newUser = {
    id: Date.now(),
    firstName: firstName || '',
    lastName: lastName || '',
    email,
    password
  }

  users.push(newUser)
  writeData(USERS_FILE, users)
  res.status(201).json(newUser)
}

app.post('/api/register', handleRegister)
app.post('/api/users', handleRegister)

app.post('/api/login', (req, res) => {
  const { email, password } = req.body || {}
  const user = users.find(
    (u) =>
      String(u.email).toLowerCase() === String(email).toLowerCase() &&
      String(u.password) === String(password)
  )

  if (!user) {
    return res.status(401).json({ message: "Email yoki parol noto'g'ri" })
  }

  res.json(user)
})

app.get('/api/reviews', (req, res) => {
  res.json(reviews)
})

app.post('/api/reviews', (req, res) => {
  const newReview = {
    id: Date.now(),
    ...req.body
  }
  reviews.unshift(newReview)
  writeData(REVIEWS_FILE, reviews)
  res.status(201).json(newReview)
})

app.get('/api/categories', (req, res) => {
  res.json(categories)
})

app.get('/api/settings', (req, res) => {
  res.json(settings)
})

app.put('/api/settings', (req, res) => {
  settings = { ...settings, ...req.body }
  writeData(SETTINGS_FILE, settings)
  res.json(settings)
})

app.listen(PORT, () => {
  console.log(`Server ishga tushdi: http://localhost:${PORT}`)
})