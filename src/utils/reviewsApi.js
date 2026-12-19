import { API_URL } from '../config/api'

const STORAGE_KEY = 'reviews'

export function readLocalReviews() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch (_) {
    return []
  }
}

export function writeLocalReviews(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch (_) {}
}

export async function fetchAllReviews() {
  const local = readLocalReviews()
  try {
    const res = await fetch(`${API_URL}/reviews`)
    if (res.ok) {
      const data = await res.json()
      if (Array.isArray(data)) {
        if (data.length === 0 && local.length > 0) {
          return local
        }
        writeLocalReviews(data)
        return data
      }
    }
  } catch (_) {}
  return local
}

export async function createReview(reviewObj) {
  let savedItem = reviewObj
  try {
    const res = await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewObj)
    })
    if (res.ok) {
      const created = await res.json()
      savedItem = { ...reviewObj, ...created }
    }
  } catch (_) {}

  const current = readLocalReviews()
  const updated = [savedItem, ...current]
  writeLocalReviews(updated)
  return updated
}

export async function replyToReview(reviewId, replyText) {
  const cleanReply = String(replyText || '').trim()
  if (!cleanReply) return readLocalReviews()

  const current = readLocalReviews()
  const updatedFields = {
    adminReply: cleanReply,
    repliedAt: new Date().toLocaleDateString()
  }

  const target = current.find((r) => String(r.id) === String(reviewId))
  if (target) {
    try {
      await fetch(`${API_URL}/reviews/${reviewId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...target, ...updatedFields })
      })
    } catch (_) {}
  }

  const updated = current.map((r) =>
    String(r.id) === String(reviewId) ? { ...r, ...updatedFields } : r
  )
  writeLocalReviews(updated)
  return updated
}

export async function removeReview(reviewId) {
  try {
    await fetch(`${API_URL}/reviews/${reviewId}`, {
      method: 'DELETE'
    })
  } catch (_) {}

  const current = readLocalReviews()
  const updated = current.filter((r) => String(r.id) !== String(reviewId))
  writeLocalReviews(updated)
  return updated
}