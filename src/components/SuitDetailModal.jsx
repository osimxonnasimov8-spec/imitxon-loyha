function SuitDetailModal({ suit, onClose, onAddToCart }) {
  if (!suit) return null

  const sizeList = Array.isArray(suit.sizes)
    ? suit.sizes
    : String(suit.sizes || '46, 48, 50, 52, 54')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 1000
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#0f172a',
          color: '#f8fafc',
          borderRadius: '16px',
          maxWidth: '520px',
          width: '100%',
          padding: '20px',
          border: '1px solid #334155',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px'
          }}
        >
          <span
            style={{
              fontSize: '12px',
              padding: '4px 10px',
              borderRadius: '999px',
              background: '#1e293b',
              color: '#d4af37',
              fontWeight: 600
            }}
          >
            {suit.category || 'Klassik'}
          </span>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#f8fafc',
              fontSize: '20px',
              cursor: 'pointer'
            }}
          >
            ✕
          </button>
        </div>

        {suit.img && (
          <img
            src={suit.img}
            alt={suit.name}
            style={{
              width: '100%',
              height: '260px',
              objectFit: 'cover',
              borderRadius: '12px',
              marginBottom: '14px'
            }}
          />
        )}

        <h2 style={{ margin: '0 0 8px', fontSize: '22px' }}>{suit.name}</h2>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '14px',
            flexWrap: 'wrap'
          }}
        >
          <strong style={{ fontSize: '19px', color: '#d4af37' }}>
            {suit.price}
          </strong>
          {suit.oldPrice && (
            <span
              style={{
                textDecoration: 'line-through',
                opacity: 0.65,
                fontSize: '14px'
              }}
            >
              {suit.oldPrice}
            </span>
          )}
          {Number(suit.discount) > 0 && (
            <span
              style={{
                fontSize: '12px',
                color: '#ef4444',
                fontWeight: 700
              }}
            >
              -{suit.discount}%
            </span>
          )}
        </div>

        <div style={{ fontSize: '14px', lineHeight: 1.65, marginBottom: '16px' }}>
          {suit.color && (
            <p style={{ margin: '4px 0' }}>
              <strong>Rangi:</strong> {suit.color}
            </p>
          )}
          {suit.fabric && (
            <p style={{ margin: '4px 0' }}>
              <strong>Mato turi:</strong> {suit.fabric}
            </p>
          )}
          {sizeList.length > 0 && (
            <p style={{ margin: '4px 0' }}>
              <strong>Razmerlar:</strong> {sizeList.join(', ')}
            </p>
          )}
          {suit.description && (
            <p style={{ margin: '8px 0 0' }}>
              <strong>Mahsulot haqida:</strong> {suit.description}
            </p>
          )}
        </div>

        {typeof onAddToCart === 'function' && (
          <button
            type="button"
            onClick={() => {
              onAddToCart(suit)
              onClose()
            }}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '10px',
              border: 'none',
              background: '#d4af37',
              color: '#0b132b',
              fontWeight: 700,
              fontSize: '15px',
              cursor: 'pointer'
            }}
          >
            Savatchaga qo'shish
          </button>
        )}
      </div>
    </div>
  )
}

export default SuitDetailModal