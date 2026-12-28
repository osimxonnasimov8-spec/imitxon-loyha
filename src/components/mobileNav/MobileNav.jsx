import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  FiHome,
  FiShoppingBag,
  FiHeart,
  FiUser,
  FiSearch
} from 'react-icons/fi'
import './mobileNav.css'

const CATALOG_PATH = '/catalgos'

const mainTabs = [
  { to: '/', label: 'Bosh sahifa', Icon: FiHome },
  { to: '/cart', label: 'Savat', Icon: FiShoppingBag, badgeKey: 'cart' },
  { to: '/wishlist', label: 'Saralangan', Icon: FiHeart, badgeKey: 'wishlist' },
  { to: '/profile', label: 'Profil', Icon: FiUser }
]

function MobileNav({ cart = [], wishlist = [], cartCount, wishlistCount }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const pillRef = useRef(null)
  const itemRefs = useRef([])
  const scrubbingRef = useRef(false)
  const didScrubMoveRef = useRef(false)
  const hoverIndexRef = useRef(-1)
  const focusTimerRef = useRef(null)
  const pulseTimerRef = useRef(null)

  const [isScrubbing, setIsScrubbing] = useState(false)
  const [hoverIndex, setHoverIndex] = useState(-1)
  const [orbPulse, setOrbPulse] = useState(false)
  const [thumbStyle, setThumbStyle] = useState({
    left: 4,
    width: 0,
    opacity: 0
  })

  const resolvedCartCount = useMemo(() => {
    if (cartCount !== undefined) return Number(cartCount) || 0
    if (!Array.isArray(cart)) return 0
    return cart.reduce(
      (sum, item) => sum + (Number(item?.qty ?? item?.quantity) || 1),
      0
    )
  }, [cart, cartCount])

  const resolvedWishlistCount = useMemo(() => {
    if (wishlistCount !== undefined) return Number(wishlistCount) || 0
    return Array.isArray(wishlist) ? wishlist.length : 0
  }, [wishlist, wishlistCount])

  const activeIndex = mainTabs.findIndex((item) =>
    item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)
  )
  const isCatalogActive = pathname.startsWith(CATALOG_PATH)

  const syncThumbToIndex = (idx) => {
    const pill = pillRef.current
    const el = itemRefs.current[idx]
    if (!pill || !el) return

    const pillRect = pill.getBoundingClientRect()
    const elRect = el.getBoundingClientRect()
    setThumbStyle({
      left: elRect.left - pillRect.left,
      width: elRect.width,
      opacity: 1
    })
  }

  useEffect(() => {
    if (activeIndex < 0) {
      setThumbStyle((prev) => ({ ...prev, opacity: 0 }))
      return
    }
    syncThumbToIndex(activeIndex)
    const onResize = () => syncThumbToIndex(activeIndex)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [activeIndex, pathname])

  useEffect(() => {
    return () => {
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current)
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current)
    }
  }, [])

  const getIndexFromClientX = (clientX) => {
    let closestIdx = 0
    let minDist = Infinity

    itemRefs.current.forEach((el, idx) => {
      if (!el) return
      const rect = el.getBoundingClientRect()
      const center = rect.left + rect.width / 2
      const dist = Math.abs(clientX - center)
      if (dist < minDist) {
        minDist = dist
        closestIdx = idx
      }
    })

    return closestIdx
  }

  const updateScrubPosition = (clientX) => {
    const pill = pillRef.current
    if (!pill) return

    const pillRect = pill.getBoundingClientRect()
    const thumbW = thumbStyle.width || (pillRect.width - 8) / mainTabs.length
    const maxX = Math.max(4, pillRect.width - thumbW - 4)
    const rawX = clientX - pillRect.left - thumbW / 2
    const clampedX = Math.max(4, Math.min(maxX, rawX))
    pill.style.setProperty('--scrub-x', `${clampedX}px`)
  }

  const handlePointerDown = (e) => {
    const pill = pillRef.current
    if (!pill) return
    pill.setPointerCapture?.(e.pointerId)

    scrubbingRef.current = true
    didScrubMoveRef.current = false
    setIsScrubbing(true)

    const idx = getIndexFromClientX(e.clientX)
    hoverIndexRef.current = idx
    setHoverIndex(idx)
    updateScrubPosition(e.clientX)
  }

  const handlePointerMove = (e) => {
    if (!scrubbingRef.current) return
    didScrubMoveRef.current = true
    const idx = getIndexFromClientX(e.clientX)
    if (idx !== hoverIndexRef.current) {
      hoverIndexRef.current = idx
      setHoverIndex(idx)
    }
    updateScrubPosition(e.clientX)
  }

  const finishScrub = () => {
    if (!scrubbingRef.current) return
    const moved = didScrubMoveRef.current
    scrubbingRef.current = false
    didScrubMoveRef.current = false
    setIsScrubbing(false)

    const targetIdx =
      hoverIndexRef.current >= 0 ? hoverIndexRef.current : activeIndex
    hoverIndexRef.current = -1
    setHoverIndex(-1)

    const targetItem = mainTabs[targetIdx]
    if (targetItem) {
      syncThumbToIndex(targetIdx)
      if (moved && targetItem.to !== pathname) {
        navigate(targetItem.to)
      }
    }
  }

  const getBadge = (key) => {
    if (key === 'cart') return resolvedCartCount
    if (key === 'wishlist') return resolvedWishlistCount
    return 0
  }

  const focusSearchInput = () => {
    const searchInput =
      document.querySelector('.mobile-search') ||
      document.querySelector('.desktop-search .search-inp') ||
      document.querySelector('input[type="search"]') ||
      document.querySelector('.search-inp')

    if (searchInput) {
      searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' })
      searchInput.focus({ preventScroll: true })
    }
  }

  const handleCatalogClick = (e) => {
    e.preventDefault()
    setOrbPulse(true)
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current)
    pulseTimerRef.current = setTimeout(() => setOrbPulse(false), 380)

    if (pathname !== CATALOG_PATH) {
      navigate(CATALOG_PATH, { state: { focusSearch: true } })
    }

    if (focusTimerRef.current) clearTimeout(focusTimerRef.current)
    focusTimerRef.current = setTimeout(focusSearchInput, 180)
  }

  return (
    <div className="mobile-nav">
      <nav
        ref={pillRef}
        className={isScrubbing ? 'mnav-pill is-scrubbing' : 'mnav-pill'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishScrub}
        onPointerCancel={finishScrub}
        aria-label="Mobil navigatsiya"
      >
        <div
          className="mnav-thumb"
          style={{
            width: thumbStyle.width ? `${thumbStyle.width}px` : undefined,
            transform: isScrubbing
              ? undefined
              : `translate3d(${thumbStyle.left}px, 0, 0)`,
            opacity: isScrubbing ? 1 : thumbStyle.opacity
          }}
        />

        {mainTabs.map((item, idx) => {
          const IconComponent = item.Icon
          const isCurrent =
            item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)
          const isHovered = hoverIndex === idx
          const badge = getBadge(item.badgeKey)

          return (
            <a
              key={item.to}
              ref={(el) => {
                itemRefs.current[idx] = el
              }}
              href={item.to}
              onClick={(e) => {
                e.preventDefault()
                if (item.to !== pathname) {
                  navigate(item.to)
                }
              }}
              className={`m-link ${isCurrent ? 'active' : ''} ${
                isHovered ? 'is-hover' : ''
              }`}
            >
              <span className="m-icon-box">
                <IconComponent className="m-icon" />
                {badge > 0 && <span className="m-badge">{badge}</span>}
              </span>
              <span className="m-label">{item.label}</span>
            </a>
          )
        })}
      </nav>

      <a
        href={CATALOG_PATH}
        onClick={handleCatalogClick}
        className={`mnav-search-orb ${isCatalogActive ? 'active' : ''} ${
          orbPulse ? 'is-pulse' : ''
        }`}
        aria-label="Katalog va qidiruv"
      >
        <FiSearch className="m-orb-icon" />
      </a>
    </div>
  )
}

export default MobileNav