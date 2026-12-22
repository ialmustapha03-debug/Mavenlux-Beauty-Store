import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Heart, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../config/store'
import ImageWithFallback from './ImageWithFallback'

export default function ProductCard({ product, onAdd, wished, onWishlist }) {
  const reducedMotion = useReducedMotion()
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0

  return (
    <motion.article
      className="product-card"
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.35 }}
    >
      <div className="product-image-wrap">
        <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}>
          <ImageWithFallback
            className="product-image"
            src={product.images[0]}
            alt={`Temporary demo photo for ${product.name}`}
            loading="lazy"
          />
        </Link>
        {product.tag && <span className="product-tag">{product.tag}</span>}
        <button
          className={`wish-button ${wished ? 'is-wished' : ''}`}
          type="button"
          aria-label={`${wished ? 'Remove' : 'Add'} ${product.name} ${wished ? 'from' : 'to'} wishlist`}
          aria-pressed={wished}
          onClick={() => onWishlist(product.id)}
        >
          <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
        </button>
        <button
          className="quick-add"
          type="button"
          onClick={() => onAdd(product)}
          disabled={!product.inStock}
          aria-label={product.inStock ? `Add ${product.name} to bag` : `${product.name} is out of stock`}
        >
          {product.inStock ? 'Add to bag' : 'Out of stock'} <ArrowUpRight size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="product-info">
        <div className="product-copy">
          <p className="product-category">{product.category}</p>
          <h3><Link to={`/product/${product.id}`}>{product.name}</Link></h3>
          <span className="product-rating"><Star size={12} fill="currentColor" /> {product.rating} <span>({product.reviews})</span></span>
          <div className="product-swatches" role="group" aria-label={`Available colours: ${product.colors.join(', ')}`}>
            {product.colors.slice(0, 3).map((color) => (
              <span key={color} title={color} aria-hidden="true" className={`swatch swatch-${color.toLowerCase().replaceAll(' ', '-')}`} />
            ))}
            <span className="swatch-label">{product.colors.length > 1 ? `${product.colors.length} colours` : product.colors[0]}</span>
          </div>
          <div className="product-card-meta">
            <span className="product-sizes">Sizes: {product.sizes.join(', ')}</span>
            <span className={`product-stock ${product.inStock ? 'available' : 'unavailable'}`}>
              <span aria-hidden="true" />{product.inStock ? 'In stock' : 'Out of stock'}
            </span>
          </div>
        </div>
        <div className="product-prices">
          <strong>{formatPrice(product.price)}</strong>
          {product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}
          {discount > 0 && <span className="product-discount">{discount}% off</span>}
        </div>
      </div>
    </motion.article>
  )
}
