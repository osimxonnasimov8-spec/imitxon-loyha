const express = require('express')
const cors = require('cors')
const fs = require('fs')

const app = express()
app.use(cors())
app.use(express.json())

const SUITS_FILE = './suits.json'
const ORDERS_FILE = './orders.json'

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

const readData = (file, defaultData) => {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(defaultData, null, 2))
    return defaultData
  }
  return JSON.parse(fs.readFileSync(file, 'utf-8'))
}

const writeData = (file, data) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2))
}

let suits = readData(SUITS_FILE, defaultSuits)
let orders = readData(ORDERS_FILE, [])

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
  res.json(newSuit)
})

app.delete('/api/suits/:id', (req, res) => {
  const id = Number(req.params.id)
  suits = suits.filter((item) => item.id !== id)
  writeData(SUITS_FILE, suits)
  res.json({ message: "O'chirildi" })
})

app.post