import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDownWideNarrow,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Minus,
  Pause,
  Plus,
  Play,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react'
import {
  Link,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import {
  brandArtwork,
  categories,
  getProduct,
  products,
  replaceProducts,
  storeImages,
} from './data/products'
import { storeApi } from './lib/api'
import { createAccount, observeAuth, sendPasswordReset, signIn, signOutUser } from './lib/auth'
import {
  createWhatsAppUrl,
  formatPrice,
  STORE_NAME,
} from './config/store'
import { HERO_VIDEO_POSTER, HERO_VIDEO_URL } from './config/media'
import ImageWithFallback from './components/ImageWithFallback'
import ProductCard from './components/ProductCard'
import StoreFooter from './components/StoreFooter'
import StoreHeader from './components/StoreHeader'
import AdminPage from './components/AdminPage'
import './App.css'

const CART_STORAGE_KEY = 'mavenlux-cart'
const WISHLIST_STORAGE_KEY = 'mavenlux-wishlist'
const MAX_PRICE = Math.max(...products.map((product) => product.price))

function readStorage(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch (error) {
    console.warn(`Could not read ${key} from local storage.`, error)
    return fallback
  }
}

function getInitialTheme() {
  try {
    const storedTheme = window.localStorage.getItem('mavenlux-theme')
    if (storedTheme === 'light' || storedTheme === 'dark') return storedTheme
  } catch (error) {
    console.warn('Your theme preference could not be read from this browser.', error)
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function useStoreState() {
  const [cart, setCart] = useState(() => readStorage(CART_STORAGE_KEY, []))
  const [wishlist, setWishlist] = useState(() => readStorage(WISHLIST_STORAGE_KEY, []))
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    } catch (error) {
      console.warn('Your shopping bag could not be saved in this browser.', error)
    }
  }, [cart])

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist))
    } catch (error) {
      console.warn('Your wishlist could not be saved in this browser.', error)
    }
  }, [wishlist])

  useEffect(() => {
    if (!notice) return undefined
    const timeout = window.setTimeout(() => setNotice(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [notice])

  function addToCart(product, options = {}) {
    const item = {
      productId: product.id,
      size: options.size ?? product.sizes[0],
      color: options.color ?? product.colors[0],
      quantity: options.quantity ?? 1,
    }
    const key = `${item.productId}-${item.size}-${item.color}`
    setCart((current) => {
      const existing = current.find((entry) => entry.key === key)
      return existing
        ? current.map((entry) => entry.key === key
          ? { ...entry, quantity: entry.quantity + item.quantity }
          : entry)
        : [...current, { ...item, key }]
    })
    setNotice(`${product.name} added to your bag`)
  }

  function updateQuantity(key, quantity) {
    if (quantity < 1) return
    setCart((current) => current.map((item) => item.key === key ? { ...item, quantity } : item))
  }

  function removeFromCart(key) {
    setCart((current) => current.filter((item) => item.key !== key))
  }

  function clearCart() {
    setCart([])
  }

  function toggleWishlist(productId) {
    setWishlist((current) => current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId])
  }

  return {
    cart,
    wishlist,
    notice,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
  }
}

function PageIntro({ eyebrow, title, copy, children }) {
  return (
    <div className="page-intro">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {copy && <p className="page-intro-copy">{copy}</p>}
      {children}
    </div>
  )
}

function ProductGrid({ items, onAdd, wishlist, onWishlist }) {
  if (!items.length) {
    return (
      <div className="empty-results">
        <span className="empty-mark">Mavenlux Beauty Store.</span>
        <h2>Nothing here just yet.</h2>
        <p>Try adjusting your filters or explore the full collection.</p>
        <Link className="button button-dark" to="/shop">Explore all pieces <ArrowRight size={16} /></Link>
      </div>
    )
  }

  return (
    <div className="product-grid">
      {items.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAdd={onAdd}
          wished={wishlist.includes(product.id)}
          onWishlist={onWishlist}
        />
      ))}
    </div>
  )
}

function Hero() {
  const [videoFailed, setVideoFailed] = useState(false)
  const [isPlaying, setIsPlaying] = useState(true)
  const videoRef = useRef(null)

  function toggleVideo() {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause()
      else videoRef.current.play().catch(() => setVideoFailed(true))
    }
    setIsPlaying((playing) => !playing)
  }

  return (
    <section
      className={`hero${videoFailed ? ' video-failed' : ''}`}
      data-motion={isPlaying ? 'playing' : 'paused'}
      aria-label="MavenLux Beauty Store fashion collection"
    >
      <ImageWithFallback
        className="hero-poster"
        src={HERO_VIDEO_POSTER}
        alt=""
        fetchPriority="high"
      />
      {!videoFailed && (
        <video
          ref={videoRef}
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster={HERO_VIDEO_POSTER}
          aria-hidden="true"
          onError={() => {
            console.warn('The demo hero video could not be loaded; showing the image fallback.')
            setVideoFailed(true)
            setIsPlaying(true)
          }}
        >
          <source src={HERO_VIDEO_URL} type="video/mp4" />
        </video>
      )}
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-content">
        <p className="eyebrow light">A MORE BEAUTIFUL EVERYDAY</p>
        <h1>Find your<br /><em>own kind</em> of lovely.</h1>
        <p className="hero-copy">Thoughtfully chosen pieces for the way you live, dress and make a home.</p>
        <Link to="/shop" className="button button-light">Shop now <ArrowRight size={17} /></Link>
        <button className="hero-video-toggle" type="button" onClick={toggleVideo} aria-label={isPlaying ? 'Pause background video' : 'Play background video'}>{isPlaying ? <Pause size={15} /> : <Play size={15} />}<span>{isPlaying ? 'Pause film' : 'Play film'}</span></button>
      </div>
    </section>
  )
}

function HomePage({ onAdd, wishlist, onWishlist }) {
  const featuredProducts = products.filter((product) => product.featured).slice(0, 4)
  const newestProducts = [...products]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4)

  return (
    <main>
      <Hero />

      <section className="intro-strip" aria-label="Our philosophy">
        <span>CURATED WITH INTENTION</span>
        <p>For the woman who finds beauty in <em>the little things.</em></p>
        <span>MADE TO BE KEPT</span>
      </section>

      <section className="section categories-section">
        <div className="section-heading">
          <div><p className="eyebrow">A WORLD OF MAVENLUX BEAUTY STORE</p><h2>Little things, <em>lovely living.</em></h2></div>
          <Link to="/shop" className="text-link">Discover all <ArrowRight size={16} /></Link>
        </div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <Link
              key={category.slug}
              className={`category-card category-${index + 1}`}
              to={`/category/${category.slug}`}
            >
              <ImageWithFallback src={category.image} alt="" loading="lazy" />
              <span className="category-shade" />
              <span className="category-copy">
                <small>{category.description}</small><strong>{category.name}</strong>
                <i>Explore <ArrowRight size={15} /></i>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section products-section">
        <div className="section-heading">
          <div><p className="eyebrow">THE PIECES YOU LOVE</p><h2>Our <em>most loved.</em></h2></div>
          <Link to="/shop?sort=featured" className="text-link">Shop bestsellers <ArrowRight size={16} /></Link>
        </div>
        <ProductGrid items={featuredProducts} onAdd={onAdd} wishlist={wishlist} onWishlist={onWishlist} />
      </section>

      <motion.section className="story-banner" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.7 }}>
        <motion.div className="story-image" whileHover={{ scale: 1.015 }} transition={{ duration: 0.5 }}>
          <ImageWithFallback src={storeImages.story.src} alt={storeImages.story.alt} loading="lazy" />
          <span className="story-image-caption">THE MAVENLUX EDIT · MADE FOR YOUR EVERYDAY</span>
        </motion.div>
        <div className="story-copy">
          <p className="eyebrow">A NOTE FROM US</p>
          <h2>Make room for<br /><em>what feels like you.</em></h2>
          <p>Getting dressed, setting the table, choosing a little detail for yourself — the everyday deserves care. We bring together thoughtful pieces for your wardrobe and home, chosen to feel lovely long after the first look.</p>
          <div className="story-values"><span>01 <b>Considered style</b></span><span>02 <b>Little daily rituals</b></span><span>03 <b>Made to be yours</b></span></div>
          <Link to="/shop" className="text-link">Explore the Mavenlux edit <ArrowRight size={16} /></Link>
          <span className="story-mark">M.</span>
        </div>
      </motion.section>

      <section className="section arrivals-section">
        <div className="section-heading">
          <div><p className="eyebrow">JUST FOUND THEIR WAY HERE</p><h2>Freshly <em>arrived.</em></h2></div>
          <Link to="/shop?sort=newest" className="text-link">View new arrivals <ArrowRight size={16} /></Link>
        </div>
        <ProductGrid items={newestProducts} onAdd={onAdd} wishlist={wishlist} onWishlist={onWishlist} />
      </section>

      <PromoBanner />

      <section className="reviews">
        <p className="eyebrow light">KIND WORDS, ALWAYS</p>
        <div className="quote-mark">“</div>
        <blockquote>Every detail felt considered, from the beautiful packaging to the piece itself. It’s become one of those things I reach for again and again.</blockquote>
        <div className="review-stars" aria-label="5 out of 5 stars">★★★★★</div>
        <p className="reviewer">AMINA O. <span>·</span> GOMBE, NIGERIA</p>
        <div className="review-pagination" aria-hidden="true"><span className="selected" /><span /><span /></div>
      </section>
    </main>
  )
}

function PromoBanner() {
  return (
    <motion.section className="promo-banner" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.7 }}>
      <div className="promo-image" aria-hidden="true">
        <ImageWithFallback className="promo-poster" src={HERO_VIDEO_POSTER} alt="" loading="lazy" />
        <span className="promo-image-shade" />
      </div>
      <div className="promo-copy">
        <p className="eyebrow light">A NEW BEGINNING</p>
        <h2>A softer kind<br /><em>of everyday.</em></h2>
        <p>A fresh chapter, filled with graceful layers, thoughtful details and lovely things for home. Find the pieces that make your everyday feel more like your own.</p>
        <div className="promo-actions"><Link to="/shop" className="button button-light">Discover your next favourite <ArrowRight size={16} /></Link></div>
      </div>
    </motion.section>
  )
}

function FilterOptions({ filters, setFilters, clearFilters }) {
  const toggleValue = (key, value) => {
    setFilters((current) => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter((entry) => entry !== value)
        : [...current[key], value],
    }))
  }
  const allSizes = [...new Set(products.flatMap((product) => product.sizes))]
  const allColors = [...new Set(products.flatMap((product) => product.colors))]

  return (
    <div className="filter-options">
      <div className="filter-section">
        <h3>Category</h3>
        <div className="filter-choice-list">
          <label><input type="radio" name="category" checked={filters.category === 'All'} onChange={() => setFilters((current) => ({ ...current, category: 'All' }))} /> All pieces</label>
          {categories.map((category) => (
            <label key={category.slug}>
              <input
                type="radio"
                name="category"
                checked={filters.category === category.name}
                onChange={() => setFilters((current) => ({ ...current, category: category.name }))}
              />
              {category.name}
            </label>
          ))}
        </div>
      </div>
      <div className="filter-section">
        <h3>Price range</h3>
        <div className="price-inputs">
          <label><span>Min</span><input aria-label="Minimum price" type="number" min="0" value={filters.minPrice} onChange={(event) => setFilters((current) => ({ ...current, minPrice: Number(event.target.value) }))} /></label>
          <span className="price-separator">—</span>
          <label><span>Max</span><input aria-label="Maximum price" type="number" min="0" value={filters.maxPrice} onChange={(event) => setFilters((current) => ({ ...current, maxPrice: Number(event.target.value) }))} /></label>
        </div>
      </div>
      <div className="filter-section">
        <h3>Size</h3>
        <div className="filter-chips">
          {allSizes.map((size) => (
            <label key={size} className={filters.sizes.includes(size) ? 'selected' : ''}>
              <input type="checkbox" checked={filters.sizes.includes(size)} onChange={() => toggleValue('sizes', size)} />{size}
            </label>
          ))}
        </div>
      </div>
      <div className="filter-section">
        <h3>Colour</h3>
        <div className="filter-choice-list compact">
          {allColors.map((color) => (
            <label key={color}><input type="checkbox" checked={filters.colors.includes(color)} onChange={() => toggleValue('colors', color)} />{color}</label>
          ))}
        </div>
      </div>
      <div className="filter-section filter-stock">
        <label><input type="checkbox" checked={filters.inStock} onChange={(event) => setFilters((current) => ({ ...current, inStock: event.target.checked }))} /> In stock only</label>
      </div>
      <button className="clear-filters" type="button" onClick={clearFilters}>Clear all filters</button>
    </div>
  )
}

function ShopPage({ onAdd, wishlist, onWishlist, categoryName }) {
  const reducedMotion = useReducedMotion()
  const [searchParams, setSearchParams] = useSearchParams()
  const [filters, setFilters] = useState(() => ({
    category: categoryName ?? 'All',
    minPrice: 0,
    maxPrice: MAX_PRICE,
    sizes: [],
    colors: [],
    inStock: false,
  }))
  const sort = searchParams.get('sort') || 'featured'
  const query = searchParams.get('q') || ''
  const [drawerOpen, setDrawerOpen] = useState(false)

  const filteredProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchesCategory = filters.category === 'All' || product.category === filters.category
      const matchesQuery = product.name.toLowerCase().includes(query.trim().toLowerCase())
      const matchesPrice = product.price >= filters.minPrice && product.price <= filters.maxPrice
      const matchesSize = !filters.sizes.length || product.sizes.some((size) => filters.sizes.includes(size))
      const matchesColor = !filters.colors.length || product.colors.some((color) => filters.colors.includes(color))
      const matchesStock = !filters.inStock || product.inStock
      return matchesCategory && matchesQuery && matchesPrice && matchesSize && matchesColor && matchesStock
    })
    if (sort === 'newest') return filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    if (sort === 'price-low') return filtered.sort((a, b) => a.price - b.price)
    if (sort === 'price-high') return filtered.sort((a, b) => b.price - a.price)
    return filtered.sort((a, b) => Number(b.featured) - Number(a.featured))
  }, [filters, query, sort])

  const clearFilters = () => setFilters({
    category: categoryName ?? 'All',
    minPrice: 0,
    maxPrice: MAX_PRICE,
    sizes: [],
    colors: [],
    inStock: false,
  })

  return (
    <main className="shop-page">
      <PageIntro
        eyebrow={categoryName ? 'A MAVENLUX COLLECTION' : 'THE MAVENLUX EDIT'}
        title={filters.category !== 'All' ? filters.category : 'Find your next favourite.'}
        copy={filters.category !== 'All'
          ? categories.find((category) => category.name === filters.category)?.description
          : 'Thoughtful pieces for every part of your day. Take your time and find something lovely.'}
      >
        <div className="breadcrumb"><Link to="/">Home</Link><span>/</span><span>{categoryName ?? 'Shop all'}</span></div>
      </PageIntro>
      <div className="shop-toolbar">
        <p><strong>{filteredProducts.length}</strong> {filteredProducts.length === 1 ? 'piece' : 'pieces'} to explore</p>
        <div className="shop-controls">
          <label className="shop-search">
            <span className="sr-only">Search this collection</span>
            <input
              value={query}
              onChange={(event) => setSearchParams((current) => {
                const next = new URLSearchParams(current)
                if (event.target.value) next.set('q', event.target.value)
                else next.delete('q')
                return next
              })}
              placeholder="Search this collection"
            />
          </label>
          <button type="button" className="mobile-filter-trigger" onClick={() => setDrawerOpen(true)}><SlidersHorizontal size={16} /> Filters</button>
          <label className="sort-control">
            <ArrowDownWideNarrow size={16} />
            <span className="sr-only">Sort products</span>
            <select
              value={sort}
              onChange={(event) => setSearchParams((current) => {
                const next = new URLSearchParams(current)
                if (event.target.value === 'featured') next.delete('sort')
                else next.set('sort', event.target.value)
                return next
              })}
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
      </div>
      <div className="shop-layout">
        <aside className="desktop-filters" aria-label="Product filters">
          <div className="filter-heading"><h2>Refine your edit</h2><SlidersHorizontal size={17} /></div>
          <FilterOptions filters={filters} setFilters={setFilters} clearFilters={clearFilters} />
        </aside>
        <section className="shop-results" aria-label="Products">
          <ProductGrid items={filteredProducts} onAdd={onAdd} wishlist={wishlist} onWishlist={onWishlist} />
        </section>
      </div>
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            className="filter-overlay"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button type="button" className="drawer-backdrop" aria-label="Close filters" onClick={() => setDrawerOpen(false)} />
            <motion.aside
              className="filter-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="filter-drawer-title"
              initial={reducedMotion ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: reducedMotion ? 0 : 0.25 }}
            >
              <div className="drawer-heading"><h2 id="filter-drawer-title">Refine your edit</h2><button type="button" className="icon-button" onClick={() => setDrawerOpen(false)} aria-label="Close filters"><X size={20} /></button></div>
              <FilterOptions filters={filters} setFilters={setFilters} clearFilters={clearFilters} />
              <button type="button" className="button button-dark filter-apply" onClick={() => setDrawerOpen(false)}>Show {filteredProducts.length} pieces <ArrowRight size={16} /></button>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}

function CategoryRoute({ onAdd, wishlist, onWishlist }) {
  const { slug } = useParams()
  const category = categories.find((entry) => entry.slug === slug)
  if (!category) return <NotFoundPage />
  return <ShopPage key={slug} onAdd={onAdd} wishlist={wishlist} onWishlist={onWishlist} categoryName={category.name} />
}

function ProductPage({ productId, onAdd, wishlist, onWishlist }) {
  const product = getProduct(productId)
  const [activeImage, setActiveImage] = useState(0)
  const [size, setSize] = useState(product?.sizes[0] ?? '')
  const [color, setColor] = useState(product?.colors[0] ?? '')
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  if (!product) return <NotFoundPage />

  const related = products.filter((entry) => entry.category === product.category && entry.id !== product.id).slice(0, 3)

  function addSelectedProduct() {
    onAdd(product, { size, color, quantity })
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1800)
  }

  return (
    <main className="product-page">
      <div className="breadcrumb product-breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span>{product.name}</span></div>
      <div className="product-detail">
        <div className="product-gallery">
          <div className="gallery-main">
            <ImageWithFallback src={product.images[activeImage]} alt={`Temporary demo photo ${activeImage + 1} for ${product.name}`} />
            {product.tag && <span className="product-tag">{product.tag}</span>}
          </div>
          {product.images.length > 1 && (
            <div className="gallery-thumbnails" aria-label="Product gallery">
              {product.images.map((image, index) => (
                <button key={image} type="button" className={activeImage === index ? 'active' : ''} onClick={() => setActiveImage(index)} aria-label={`View image ${index + 1} of ${product.name}`} aria-pressed={activeImage === index}>
                  <ImageWithFallback src={image} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
        <section className="product-detail-copy">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.name}</h1>
          <div className="detail-rating"><span><Star size={14} fill="currentColor" /> {product.rating}</span> <a href="#product-reviews">{product.reviews} thoughtful reviews</a></div>
          <div className="detail-prices"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div>
          <p className="detail-description">{product.description}</p>
          <p className={`stock-note ${product.inStock ? 'available' : 'unavailable'}`}><span />{product.inStock ? 'In stock and ready to be yours' : 'Currently out of stock'}</p>
          {product.sizes.length > 1 && (
            <fieldset className="variant-group">
              <legend>Choose a size <a className="size-guide" href="mailto:hello@mavenlux.com?subject=Sizing%20help">Size guide</a></legend>
              <div className="size-options">
                {product.sizes.map((option) => <button type="button" key={option} className={size === option ? 'selected' : ''} onClick={() => setSize(option)} aria-pressed={size === option}>{option}</button>)}
              </div>
            </fieldset>
          )}
          {product.colors.length > 1 && (
            <fieldset className="variant-group">
              <legend>Colour <span>{color}</span></legend>
              <div className="color-options">
                {product.colors.map((option) => <button type="button" key={option} className={`color-option swatch-${option.toLowerCase().replaceAll(' ', '-')} ${color === option ? 'selected' : ''}`} onClick={() => setColor(option)} aria-label={option} aria-pressed={color === option}><span /></button>)}
              </div>
            </fieldset>
          )}
          <div className="detail-actions">
            <div className="quantity-control" aria-label="Quantity">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={15} /></button>
              <span aria-live="polite">{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => value + 1)}><Plus size={15} /></button>
            </div>
            <button type="button" className="button button-dark add-detail-button" onClick={addSelectedProduct} disabled={!product.inStock}>
              {added ? <><Check size={17} /> Added to your bag</> : <>Add to bag <ArrowRight size={17} /></>}
            </button>
          </div>
          <p className="delivery-note">Complimentary delivery on orders over ₦150,000.</p>
          <div className="detail-accordions">
            <details><summary>Details & care <ChevronDown size={16} /></summary><p>{product.description} Handle with care and follow the garment or product label for best results.</p></details>
            <details><summary>Delivery & returns <ChevronDown size={16} /></summary><p>We deliver across Nigeria. Send us a message at checkout to confirm delivery timing and return options.</p></details>
          </div>
        </section>
      </div>
      <section className="section related-section" id="product-reviews">
        <div className="section-heading"><div><p className="eyebrow">A FEW MORE GOOD THINGS</p><h2>You may also <em>love.</em></h2></div></div>
        <ProductGrid items={related} onAdd={onAdd} wishlist={wishlist} onWishlist={onWishlist} />
      </section>
    </main>
  )
}

function CheckoutForm({ cart, user, onComplete }) {
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [completedOrder, setCompletedOrder] = useState(null)

  async function submitOrder(event) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    const form = new FormData(event.currentTarget)
    try {
      const order = await storeApi.createOrder({
        customerName: form.get('customerName'),
        email: form.get('email'),
        phone: form.get('phone'),
        address: form.get('address'),
        city: form.get('city'),
        note: form.get('note'),
        items: cart.map(({ productId, quantity }) => ({ productId, quantity })),
      })
      setCompletedOrder(order)
      onComplete()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (completedOrder) return <div className="checkout-success" role="status">
    <Check size={22} />
    <h3>Your order is with us.</h3>
    <p>Order {String(completedOrder.id).slice(0, 8)} has been received. We’ll be in touch to confirm delivery details.</p>
  </div>

  return <form className="checkout-form" onSubmit={submitOrder}>
    <p className="eyebrow">DELIVERY DETAILS</p>
    <h3>Where should we send your order?</h3>
    <div className="checkout-fields">
      <label>Full name<input required name="customerName" autoComplete="name" defaultValue={user.displayName ?? ''}/></label>
      <label>Email address<input required name="email" type="email" autoComplete="email" defaultValue={user.email ?? ''}/></label>
      <label>Phone number<input required name="phone" type="tel" autoComplete="tel"/></label>
      <label>City<input required name="city" autoComplete="address-level2"/></label>
      <label className="field-wide">Street address<input required name="address" autoComplete="street-address"/></label>
      <label className="field-wide">Delivery note <span className="optional-label">Optional</span><textarea name="note" rows="2"/></label>
    </div>
    {message && <p className="form-error" role="alert">{message}</p>}
    <button className="button button-dark checkout-submit" disabled={submitting}>{submitting ? 'Placing your order…' : 'Place order'} <ArrowRight size={16}/></button>
    <p className="order-note">No payment is taken here. Our team will contact you to confirm delivery and payment arrangements.</p>
  </form>
}

function AccountPage({ user, authBusy }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [mode, setMode] = useState('signin')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [orders, setOrders] = useState([])
  const [ordersLoadedFor, setOrdersLoadedFor] = useState(null)
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)

  useEffect(() => {
    if (!user) return
    let active = true
    storeApi.getMyOrders().then((result) => {
      if (active) setOrders(result)
    }).catch((error) => {
      if (active) setMessage(error.message)
    }).finally(() => {
      if (active) setOrdersLoadedFor(user.uid)
    })
    return () => { active = false }
  }, [user])

  async function submitAuth(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    const form = new FormData(event.currentTarget)
    try {
      if (mode === 'register') {
        await createAccount({ name: form.get('name'), email: form.get('email'), password: form.get('password') })
        navigate(searchParams.get('returnTo') || '/')
      }
      else if (mode === 'reset') {
        await sendPasswordReset(form.get('email'))
        setMessage('Password reset email sent. Please check your inbox.')
      } else {
        await signIn(form.get('email'), form.get('password'))
        navigate(searchParams.get('returnTo') || '/')
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function enableNotifications() {
    setMessage('')
    try {
      const { enableOrderNotifications } = await import('./lib/notifications')
      await enableOrderNotifications()
      setNotificationsEnabled(true)
    } catch (error) {
      setMessage(error.message)
    }
  }

  if (authBusy) return <main className="account-page"><div className="account-card"><p>Checking your account…</p></div></main>
  if (user) return <main className="account-page"><section className="account-card account-dashboard">
    <p className="eyebrow">YOUR MAVENLUX ACCOUNT</p><h1>Welcome, {user.displayName?.split(' ')[0] ?? 'lovely'}.</h1><p className="account-email">{user.email}</p><p className="account-uid">Your Firebase UID: <code>{user.uid}</code></p>
    <Link className="account-admin-link" to="/admin">Open admin dashboard <ArrowRight size={15}/></Link>
    <div className="account-actions"><button className="button button-dark" type="button" onClick={enableNotifications}>{notificationsEnabled ? 'Order notifications enabled ✓' : 'Enable order notifications'}</button><button className="text-button" type="button" onClick={() => signOutUser()}>Sign out</button></div>
    {message && <p className="form-error" role="alert">{message}</p>}
    <div className="account-orders"><h2>Your orders</h2>{ordersLoadedFor !== user.uid ? <p>Loading your orders…</p> : orders.length ? orders.map((order) => <article className="account-order" key={order.id}><div><strong>Order {String(order.id).slice(0, 8)}</strong><span>{new Date(order.created_at).toLocaleDateString('en-NG')}</span></div><span className="order-status">{order.status}</span><strong>{formatPrice(order.total)}</strong></article>) : <p>Your orders will appear here after you place your first one.</p>}</div>
  </section></main>

  return <main className="account-page"><section className="account-card">
    <p className="eyebrow">YOUR MAVENLUX ACCOUNT</p><h1>{mode === 'register' ? 'Create your account.' : mode === 'reset' ? 'Reset your password.' : 'Welcome back.'}</h1><p className="account-copy">Sign in to place orders and keep track of the pieces you love.</p>
    <form className="account-form" onSubmit={submitAuth}>
      {mode === 'register' && <label>Your name<input name="name" autoComplete="name" required/></label>}
      <label>Email address<input name="email" type="email" autoComplete="email" required/></label>
      {mode !== 'reset' && <label>Password<input name="password" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength="6" required/></label>}
      {message && <p className={message.startsWith('Password reset') ? 'form-success' : 'form-error'} role="alert">{message}</p>}
      <button className="button button-dark" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Create account' : mode === 'reset' ? 'Send reset email' : 'Sign in'} <ArrowRight size={16}/></button>
    </form>
    <div className="account-switches">{mode === 'signin' ? <><button className="text-button" type="button" onClick={() => { setMode('reset'); setMessage('') }}>Forgot password?</button><p>New to Mavenlux? <button className="text-button" type="button" onClick={() => { setMode('register'); setMessage('') }}>Create an account</button></p></> : <button className="text-button" type="button" onClick={() => { setMode('signin'); setMessage('') }}>Back to sign in</button>}</div>
  </section></main>
}

function CartPage({ cart, updateQuantity, removeFromCart, user, onClearCart }) {
  const subtotal = cart.reduce((total, item) => {
    const product = getProduct(item.productId)
    return total + (product?.price ?? 0) * item.quantity
  }, 0)
  const whatsappUrl = cart.length ? createWhatsAppUrl(cart, products) : '#'

  return (
    <main className="cart-page">
      <PageIntro eyebrow="YOUR MAVENLUX BAG" title="A few lovely things." copy="Take a moment to make sure everything is just right." />
      {cart.length ? (
        <div className="cart-layout">
          <section className="cart-items-list" aria-label="Items in your shopping bag">
            <div className="cart-list-heading"><span>Piece</span><span>Quantity</span><span>Total</span></div>
            {cart.map((item) => {
              const product = getProduct(item.productId)
              if (!product) return null
              return (
                <article className="cart-line-item" key={item.key}>
                  <Link to={`/product/${product.id}`} className="cart-product-image">
                    <ImageWithFallback src={product.images[0]} alt={`Temporary demo photo for ${product.name}`} loading="lazy" />
                  </Link>
                  <div className="cart-product-details">
                    <p className="product-category">{product.category}</p>
                    <h2><Link to={`/product/${product.id}`}>{product.name}</Link></h2>
                    {item.size && <p>Size: {item.size}</p>}
                    {item.color && <p>Colour: {item.color}</p>}
                    <strong>{formatPrice(product.price)}</strong>
                    <button className="remove-item" type="button" onClick={() => removeFromCart(item.key)}>Remove</button>
                  </div>
                  <div className="cart-quantity">
                    <button type="button" aria-label={`Decrease ${product.name} quantity`} onClick={() => updateQuantity(item.key, item.quantity - 1)}><Minus size={14} /></button>
                    <span>{item.quantity}</span>
                    <button type="button" aria-label={`Increase ${product.name} quantity`} onClick={() => updateQuantity(item.key, item.quantity + 1)}><Plus size={14} /></button>
                  </div>
                  <strong className="cart-line-total">{formatPrice(product.price * item.quantity)}</strong>
                </article>
              )
            })}
            <Link className="continue-shopping" to="/shop"><ArrowLeft size={15} /> Continue exploring</Link>
          </section>
          <aside className="order-summary">
            <p className="eyebrow">THE LITTLE DETAILS</p>
            <h2>Your order</h2>
            <div className="summary-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
            <div className="summary-row"><span>Delivery</span><span>Confirmed on WhatsApp</span></div>
            {subtotal < 150000 && <p className="delivery-progress">You’re {formatPrice(150000 - subtotal)} away from complimentary delivery.</p>}
            {subtotal >= 150000 && <p className="delivery-progress free-delivery"><Check size={15} /> Your order qualifies for complimentary delivery.</p>}
            <div className="summary-total"><span>Estimated total</span><strong>{formatPrice(subtotal)}</strong></div>
            {user ? <CheckoutForm cart={cart} user={user} onComplete={onClearCart} /> : <>
              <Link className="button button-dark whatsapp-button" to="/account?returnTo=%2Fcart">Sign in to checkout <ArrowRight size={17} /></Link>
              <p className="checkout-alternative">Prefer to order directly? <a href={whatsappUrl} target="_blank" rel="noreferrer">Continue on WhatsApp</a></p>
            </>}
          </aside>
        </div>
      ) : (
        <div className="empty-cart-page">
          <div className="empty-mark">M.</div>
          <h2>Your bag is waiting for something lovely.</h2>
          <p>Explore thoughtfully chosen pieces for your everyday.</p>
          <Link className="button button-dark" to="/shop">Explore the collection <ArrowRight size={16} /></Link>
        </div>
      )}
    </main>
  )
}

function WishlistPage({ wishlist, onAdd, onWishlist }) {
  const savedProducts = products.filter((product) => wishlist.includes(product.id))
  return (
    <main className="wishlist-page">
      <PageIntro
        eyebrow="SAVED FOR A LOVELY DAY"
        title="Your wishlist."
        copy="Keep the pieces you love close while you decide."
      />
      <section className="section wishlist-results">
        <ProductGrid
          items={savedProducts}
          onAdd={onAdd}
          wishlist={wishlist}
          onWishlist={onWishlist}
        />
      </section>
    </main>
  )
}

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <span className="empty-mark">M.</span>
      <p className="eyebrow">A LITTLE DETOUR</p>
      <h1>We can’t find that piece.</h1>
      <p>The page may have moved, but there are plenty of lovely things to discover.</p>
      <Link to="/shop" className="button button-dark">Explore the shop <ArrowRight size={16} /></Link>
    </main>
  )
}

function ProductRoute({ onAdd, wishlist, onWishlist }) {
  const { productId } = useParams()
  return <ProductPage key={productId} productId={productId} onAdd={onAdd} wishlist={wishlist} onWishlist={onWishlist} />
}

function App() {
  const reducedMotion = useReducedMotion()
  const location = useLocation()
  const store = useStoreState()
  const [user, setUser] = useState(null)
  const [authBusy, setAuthBusy] = useState(true)
  const [, setCatalogRevision] = useState(0)
  const [theme, setTheme] = useState(getInitialTheme)
  const [searchQuery, setSearchQuery] = useState('')
  const cartCount = store.cart.reduce((count, item) => count + item.quantity, 0)
  const wishlistCount = store.wishlist.length

  useEffect(() => observeAuth((nextUser) => {
    setUser(nextUser)
    setAuthBusy(false)
  }), [])

  useEffect(() => {
    let active = true
    const loadCatalog = () => storeApi.getProducts()
      .then((records) => {
        if (!active || !Array.isArray(records) || records.length === 0) return
        replaceProducts(records)
        setCatalogRevision((revision) => revision + 1)
      })
      .catch(() => {})
    const listener = () => loadCatalog()
    window.addEventListener('mavenlux-products-updated', listener)
    loadCatalog()
    return () => { active = false; window.removeEventListener('mavenlux-products-updated', listener) }
  }, [])

  useEffect(() => {
    document.title = `${STORE_NAME} — The Art of Everyday`
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem('mavenlux-theme', theme)
    } catch (error) {
      console.warn('Your theme preference could not be saved in this browser.', error)
    }
  }, [theme])

  return (
    <div className="store" data-theme={theme}>
      <StoreHeader
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        user={user}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        theme={theme}
        onThemeToggle={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
      />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          className="page-transition"
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: reducedMotion ? 0 : 0.22 }}
        >
          <Routes location={location}>
            <Route path="/" element={<HomePage onAdd={store.addToCart} wishlist={store.wishlist} onWishlist={store.toggleWishlist} />} />
            <Route path="/shop" element={<ShopPage onAdd={store.addToCart} wishlist={store.wishlist} onWishlist={store.toggleWishlist} />} />
            <Route path="/category/:slug" element={<CategoryRoute onAdd={store.addToCart} wishlist={store.wishlist} onWishlist={store.toggleWishlist} />} />
            <Route path="/product/:productId" element={<ProductRoute onAdd={store.addToCart} wishlist={store.wishlist} onWishlist={store.toggleWishlist} />} />
            <Route path="/cart" element={<CartPage cart={store.cart} updateQuantity={store.updateQuantity} removeFromCart={store.removeFromCart} user={user} onClearCart={store.clearCart} />} />
            <Route path="/account" element={<AccountPage user={user} authBusy={authBusy} />} />
            <Route path="/admin" element={<AdminPage user={user} authBusy={authBusy} />} />
            <Route path="/wishlist" element={<WishlistPage wishlist={store.wishlist} onAdd={store.addToCart} onWishlist={store.toggleWishlist} />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
      <StoreFooter />
      <AnimatePresence>
        {store.notice && (
          <motion.div
            className="toast-message"
            role="status"
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
          >
            <Check size={16} /> {store.notice}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
