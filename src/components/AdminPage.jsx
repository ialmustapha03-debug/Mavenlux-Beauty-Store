import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, RefreshCw, Save, Search, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../config/store'
import { storeApi } from '../lib/api'
import { createAccount, signIn } from '../lib/auth'

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']

export default function AdminPage({ user, authBusy }) {
  const [overview, setOverview] = useState({ products: [], orders: [] })
  const [loadedFor, setLoadedFor] = useState(null)
  const [saving, setSaving] = useState('')
  const [error, setError] = useState('')
  const [setupRequired, setSetupRequired] = useState(false)
  const [notice, setNotice] = useState('')
  const [authMode, setAuthMode] = useState('signin')
  const [authMessage, setAuthMessage] = useState('')
  const [authSubmitting, setAuthSubmitting] = useState(false)
  const [productQuery, setProductQuery] = useState('')
  const [productCategory, setProductCategory] = useState('All')
  const [stockFilter, setStockFilter] = useState('all')
  const [selectedImageNames, setSelectedImageNames] = useState([])

  const visibleProducts = useMemo(() => overview.products.filter((product) => {
    const query = productQuery.trim().toLowerCase()
    const matchesText = !query || `${product.name} ${product.id} ${product.category}`.toLowerCase().includes(query)
    const matchesCategory = productCategory === 'All' || product.category === productCategory
    const matchesStock = stockFilter === 'all'
      || (stockFilter === 'in-stock' && product.stock_quantity > 0)
      || (stockFilter === 'out-of-stock' && product.stock_quantity === 0)
    return matchesText && matchesCategory && matchesStock
  }), [overview.products, productCategory, productQuery, stockFilter])

  const load = useCallback(async (uid = user?.uid) => {
    setError('')
    setSetupRequired(false)
    try {
      setOverview(await storeApi.getAdminOverview())
    } catch (loadError) {
      setError(loadError.message)
      setSetupRequired(loadError.code === 'setup_required')
    } finally {
      setLoadedFor(uid)
    }
  }, [user?.uid])

  useEffect(() => {
    if (authBusy || !user) return undefined
    const timeout = window.setTimeout(() => load(user.uid), 0)
    return () => window.clearTimeout(timeout)
  }, [authBusy, load, user])

  async function submitAdminAuth(event) {
    event.preventDefault()
    setAuthSubmitting(true)
    setAuthMessage('')
    const form = new FormData(event.currentTarget)
    try {
      if (authMode === 'register') {
        await createAccount({ name: form.get('name'), email: form.get('email'), password: form.get('password') })
      } else {
        await signIn(form.get('email'), form.get('password'))
      }
    } catch (authError) {
      setAuthMessage(authError.code === 'auth/configuration-not-found'
        ? 'Firebase Authentication bai gama setup ba. A Firebase Console, buɗe Authentication → Get started → Sign-in method, ka kunna Email/Password.'
        : authError.message)
    } finally {
      setAuthSubmitting(false)
    }
  }

  async function saveProduct(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const name = String(form.get('name')).trim()
    const slug = String(form.get('id') || name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const imageFiles = form.getAll('imageFiles').filter((file) => file instanceof File && file.size > 0).slice(0, 6)
    setSaving('new-product')
    setNotice('')
    setError('')
    try {
      const uploadedImages = await Promise.all(imageFiles.map((file) => storeApi.uploadProductImage(file)))
      const imageUrl = String(form.get('image') || '').trim()
      await storeApi.createProduct({
        id: slug,
        name,
        category: form.get('category'),
        price: Number(form.get('price')),
        stock_quantity: Number(form.get('stock_quantity')),
        tag: form.get('tag'),
        description: form.get('description'),
        images: [...uploadedImages, ...imageUrl.split(',').map((value) => value.trim()).filter(Boolean)],
        sizes: String(form.get('sizes') || '').split(',').map((value) => value.trim()).filter(Boolean),
        colors: String(form.get('colors') || '').split(',').map((value) => value.trim()).filter(Boolean),
        featured: form.get('featured') === 'on',
      })
      setNotice(`${name} was added to the catalogue.`)
      formElement.reset()
      setSelectedImageNames([])
      window.dispatchEvent(new Event('mavenlux-products-updated'))
      await load()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving('')
    }
  }

  async function saveStock(product, event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setSaving(product.id)
    setError('')
    try {
      await storeApi.updateProduct(product.id, {
        stock_quantity: Number(form.get('stock_quantity')),
        price: Number(form.get('price')),
        featured: form.get('featured') === 'on',
      })
      setNotice(`${product.name} was updated.`)
      window.dispatchEvent(new Event('mavenlux-products-updated'))
      await load()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving('')
    }
  }

  async function updateStatus(orderId, status) {
    setSaving(orderId)
    setError('')
    try {
      await storeApi.updateOrderStatus(orderId, status)
      setNotice(`Order ${String(orderId).slice(0, 8)} is now ${status}.`)
      await load()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving('')
    }
  }

  if (authBusy) return <main className="admin-page"><p>Checking your admin sign-in…</p></main>
  if (!user) return <main className="admin-page"><section className="admin-gate"><p className="eyebrow">MAVENLUX ADMIN</p><h1>{authMode === 'register' ? 'Create admin login.' : 'Admin sign in.'}</h1><p>Wannan admin login ne dabam da account na customer. Yi amfani da email/password na admin.</p><form className="admin-auth-form" onSubmit={submitAdminAuth}>{authMode === 'register' && <label>Admin name<input name="name" autoComplete="name" required/></label>}<label>Email<input name="email" type="email" autoComplete="email" required/></label><label>Password<input name="password" type="password" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} minLength="6" required/></label>{authMessage && <p className="form-error" role="alert">{authMessage}</p>}<button className="button button-dark" disabled={authSubmitting}>{authSubmitting ? 'Please wait…' : authMode === 'register' ? 'Create admin login' : 'Sign in to admin'} <ArrowRight size={16}/></button></form><p className="admin-auth-switch">{authMode === 'signin' ? 'First time? ' : 'Already registered? '}<button className="text-button" type="button" onClick={() => { setAuthMode(authMode === 'signin' ? 'register' : 'signin'); setAuthMessage('') }}>{authMode === 'signin' ? 'Register an admin login' : 'Sign in instead'}</button></p><p className="admin-auth-note">Admin registration creates a Firebase account. To grant dashboard access, its UID must also be added to <code>ADMIN_FIREBASE_UIDS</code> in the API `.env`.</p><Link className="admin-back-link" to="/">Back to store</Link></section></main>
  if (loadedFor !== user.uid) return <main className="admin-page"><p>Opening your admin dashboard…</p></main>
  if (error && !overview.products.length && !overview.orders.length) return <main className="admin-page"><section className="admin-gate"><p className="eyebrow">MAVENLUX ADMIN</p><h1>{setupRequired ? 'Admin setup is incomplete.' : 'Admin access is needed.'}</h1><p>{error}</p>{setupRequired ? <p>Follow the server credential and Supabase setup steps in <code>README.md</code>, then restart the API.</p> : <><p>Your Firebase UID is:</p><code className="admin-uid">{user.uid}</code><p>Add it to <code>ADMIN_FIREBASE_UIDS</code> in the API `.env` and restart `npm run dev:api`.</p></>}<Link className="button button-dark" to="/account">Open customer account <ArrowRight size={16}/></Link></section></main>

  return <main className="admin-page">
    <header className="admin-heading"><div><p className="eyebrow">MAVENLUX BACK OFFICE</p><h1>Admin dashboard.</h1><p>Manage products, inventory and customer orders.</p></div><button className="admin-refresh" type="button" onClick={load}><RefreshCw size={16}/> Refresh</button></header>
    {error && <p className="form-error admin-message" role="alert">{error}</p>}{notice && <p className="form-success admin-message" role="status">{notice}</p>}
    <section className="admin-panel"><div className="admin-panel-heading"><div><p className="eyebrow">CATALOGUE</p><h2>Add a product</h2></div></div>
      <form className="admin-product-form" onSubmit={saveProduct}>
        <label>Product name<input name="name" required maxLength="160"/></label><label>Product ID <span className="optional-label">Optional; generated from the name</span><input name="id"/></label>
        <label>Category<select name="category" defaultValue="Abayas"><option>Abayas</option><option>Women’s Fashion</option><option>Accessories</option><option>Kitchenware</option></select></label>
        <label>Price in NGN<input name="price" type="number" min="0" step="1" required/></label><label>Initial stock<input name="stock_quantity" type="number" min="0" step="1" required/></label><label>Tag<input name="tag" placeholder="New, Bestseller…"/></label>
        <label className="admin-wide">Description<textarea name="description" rows="3" required/></label>
        <label className="admin-wide admin-file-label"><span>Product photos <small>JPG, PNG, WebP or AVIF · up to 8 MB each</small></span><span className="admin-file-picker"><Upload size={16}/> Choose from computer<input name="imageFiles" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={(event) => setSelectedImageNames(Array.from(event.target.files ?? []).slice(0, 6).map((file) => file.name))}/></span>{selectedImageNames.length > 0 && <span className="admin-file-names">{selectedImageNames.join(' · ')}</span>}</label>
        <label className="admin-wide">Or add image URL <span className="optional-label">Optional</span><input name="image" type="url" placeholder="https://…"/></label>
        <label>Sizes, comma separated<input name="sizes" placeholder="S, M, L, XL"/></label><label>Colours, comma separated<input name="colors" placeholder="Sand, Black"/></label>
        <label className="admin-check"><input name="featured" type="checkbox"/> Show in featured collection</label>
        <button className="button button-dark admin-wide" disabled={saving === 'new-product'}>{saving === 'new-product' ? 'Adding product…' : 'Add product'} <ArrowRight size={16}/></button>
      </form>
    </section>

    <section className="admin-panel"><div className="admin-panel-heading"><div><p className="eyebrow">LIVE STOCK</p><h2>Products <span className="admin-count">{overview.products.length}</span></h2></div></div>
      <div className="admin-product-filters"><label className="admin-search"><Search size={16}/><input value={productQuery} onChange={(event) => setProductQuery(event.target.value)} placeholder="Search products…" aria-label="Search products"/></label><select value={productCategory} onChange={(event) => setProductCategory(event.target.value)} aria-label="Filter by category"><option>All</option><option>Abayas</option><option>Women’s Fashion</option><option>Accessories</option><option>Kitchenware</option></select><select value={stockFilter} onChange={(event) => setStockFilter(event.target.value)} aria-label="Filter by stock"><option value="all">All stock</option><option value="in-stock">In stock</option><option value="out-of-stock">Out of stock</option></select></div>
      <div className="admin-product-list">{visibleProducts.map((product) => <form className="admin-product-row" key={product.id} onSubmit={(event) => saveStock(product, event)}><div className="admin-product-name"><strong>{product.name}</strong><span>{product.category} · {product.id}</span></div><label>Price<input aria-label={`${product.name} price`} name="price" type="number" min="0" defaultValue={product.price}/></label><label>Stock<input aria-label={`${product.name} stock`} name="stock_quantity" type="number" min="0" defaultValue={product.stock_quantity}/></label><label className="admin-featured-check"><input aria-label={`${product.name} featured`} name="featured" type="checkbox" defaultChecked={product.featured}/> Featured</label><button className="admin-save" aria-label={`Save ${product.name}`} disabled={saving === product.id}><Save size={16}/></button></form>)}{visibleProducts.length === 0 && <p className="admin-empty">No products match these search filters.</p>}</div>
    </section>

    <section className="admin-panel"><div className="admin-panel-heading"><div><p className="eyebrow">CUSTOMER ORDERS</p><h2>Orders <span className="admin-count">{overview.orders.length}</span></h2></div></div>
      {overview.orders.length ? <div className="admin-order-list">{overview.orders.map((order) => <article className="admin-order-card" key={order.id}><div className="admin-order-top"><div><strong>Order {String(order.id).slice(0, 8)}</strong><span>{new Date(order.created_at).toLocaleString('en-NG')}</span></div><strong>{formatPrice(order.total)}</strong></div><div className="admin-order-customer"><strong>{order.customer_name}</strong><span>{order.email} · {order.phone}</span><span>{order.shipping_address}, {order.shipping_city}</span>{order.note && <em>“{order.note}”</em>}</div><ul>{order.order_items?.map((item, index) => <li key={`${item.product_id}-${index}`}>{item.product_name} × {item.quantity} <span>{formatPrice(item.unit_price * item.quantity)}</span></li>)}</ul><label className="admin-order-status">Order status<select value={order.status} disabled={saving === order.id} onChange={(event) => updateStatus(order.id, event.target.value)}>{ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select></label></article>)}</div> : <p className="admin-empty">No customer orders yet.</p>}
    </section>
  </main>
}
