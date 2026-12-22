import 'dotenv/config'
import express from 'express'
import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getMessaging } from 'firebase-admin/messaging'
import { createClient } from '@supabase/supabase-js'
import multer from 'multer'
import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const app = express()
const port = Number(process.env.API_PORT ?? 4000)
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
const missingSupabaseSettings = [
  ...(!process.env.SUPABASE_URL ? ['SUPABASE_URL'] : []),
  ...(!supabaseSecretKey ? ['SUPABASE_SERVICE_ROLE_KEY'] : []),
]
const firebaseAdminSetupIssues = []
const credentialPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
let firebaseCredential = applicationDefault()
if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
  try {
    firebaseCredential = cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON))
  } catch {
    firebaseAdminSetupIssues.push('FIREBASE_SERVICE_ACCOUNT_JSON is not valid service-account JSON')
  }
}
if (!process.env.FIREBASE_PROJECT_ID) firebaseAdminSetupIssues.push('FIREBASE_PROJECT_ID is not set')
if (!process.env.FIREBASE_SERVICE_ACCOUNT_JSON && credentialPath && !existsSync(resolve(credentialPath))) {
  firebaseAdminSetupIssues.push(`the file configured by GOOGLE_APPLICATION_CREDENTIALS (${credentialPath}) does not exist`)
}

const firebaseApp = firebaseAdminSetupIssues.length
  ? null
  : (getApps()[0] ?? initializeApp({
    credential: firebaseCredential,
    projectId: process.env.FIREBASE_PROJECT_ID,
  }))
const firebaseAuth = firebaseApp ? getAuth(firebaseApp) : null
const supabase = missingSupabaseSettings.length
  ? null
  : createClient(process.env.SUPABASE_URL, supabaseSecretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, done) => {
    const supported = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
    if (!supported.includes(file.mimetype)) return done(new Error('Choose a JPG, PNG, WebP, or AVIF image.'))
    return done(null, true)
  },
})

app.use(express.json({ limit: '100kb' }))
app.use((req, res, next) => {
  const allowedOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',').map((origin) => origin.trim())
  const origin = req.headers.origin
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

async function requireFirebaseUser(req, res, next) {
  if (!firebaseAuth) {
    return res.status(503).json({
      error: `Firebase Admin setup is incomplete: ${firebaseAdminSetupIssues.join('; ')}. Set FIREBASE_PROJECT_ID and configure GOOGLE_APPLICATION_CREDENTIALS to point to a Firebase service-account JSON file (or configure Application Default Credentials). See README.md.`,
      code: 'setup_required',
    })
  }
  const authorization = req.get('authorization') ?? ''
  const match = authorization.match(/^Bearer\s+(.+)$/i)
  if (!match) return res.status(401).json({ error: 'Please sign in to continue.' })
  try {
    req.user = await firebaseAuth.verifyIdToken(match[1])
    next()
  } catch (error) {
    const invalidTokenCodes = new Set([
      'auth/argument-error',
      'auth/id-token-expired',
      'auth/id-token-revoked',
      'auth/invalid-id-token',
      'auth/user-disabled',
      'auth/user-not-found',
    ])
    if (invalidTokenCodes.has(error.code)) {
      return res.status(401).json({ error: 'Your sign-in session is invalid or has expired. Please sign in again.' })
    }
    console.error('Firebase Admin could not verify the sign-in token', error)
    return res.status(503).json({
      error: 'Firebase Admin could not verify the sign-in token. Check FIREBASE_PROJECT_ID and GOOGLE_APPLICATION_CREDENTIALS (or Application Default Credentials), then restart the API.',
      code: 'setup_required',
    })
  }
}

function requireSupabase(_req, res, next) {
  if (!supabase) {
    return res.status(503).json({
      error: `Supabase setup is incomplete. Add ${missingSupabaseSettings.join(' and ')} to the server .env file, then restart the API. Never use a VITE_ variable for the service-role key.`,
      code: 'setup_required',
    })
  }
  return next()
}

function requireAdminSetup(_req, res, next) {
  const issues = [
    ...missingSupabaseSettings.map((name) => `${name} is not set`),
    ...firebaseAdminSetupIssues,
  ]
  if (issues.length) {
    return res.status(503).json({
      error: `Mavenlux admin setup is incomplete: ${issues.join('; ')}. Follow the backend setup steps in README.md, then restart the API.`,
      code: 'setup_required',
    })
  }
  return next()
}

async function requireAdmin(req, res, next) {
  return requireFirebaseUser(req, res, () => {
    const adminIds = (process.env.ADMIN_FIREBASE_UIDS ?? '').split(',').map((uid) => uid.trim()).filter(Boolean)
    if (!adminIds.includes(req.user.uid)) return res.status(403).json({ error: 'This Firebase account does not have Mavenlux admin access.' })
    return next()
  })
}

function reportError(res, error, message) {
  console.error(message, error)
  return res.status(500).json({ error: message })
}

app.get('/api/health', (_req, res) => res.json({
  ok: true,
  service: 'mavenlux-api',
  ready: Boolean(supabase && firebaseAuth && !firebaseAdminSetupIssues.length),
  setupIssues: [
    ...missingSupabaseSettings.map((name) => `${name} is not set`),
    ...firebaseAdminSetupIssues,
  ],
}))

app.get('/api/products', requireSupabase, async (req, res) => {
  let query = supabase.from('products').select('*').order('created_at', { ascending: false })
  if (req.query.category) query = query.eq('category', req.query.category)
  if (req.query.featured === 'true') query = query.eq('featured', true)
  if (req.query.search) query = query.ilike('name', `%${String(req.query.search).slice(0, 80)}%`)
  const { data, error } = await query
  if (error) return reportError(res, error, 'Could not load products.')
  res.json(data)
})

app.get('/api/products/:id', requireSupabase, async (req, res) => {
  const { data, error } = await supabase.from('products').select('*').eq('id', req.params.id).maybeSingle()
  if (error) return reportError(res, error, 'Could not load this product.')
  if (!data) return res.status(404).json({ error: 'Product not found.' })
  res.json(data)
})

app.post('/api/orders', requireSupabase, requireFirebaseUser, async (req, res) => {
  const { customerName, email, phone, address, city, note = '', items } = req.body ?? {}
  if (![customerName, email, phone, address, city].every((value) => typeof value === 'string' && value.trim())) {
    return res.status(400).json({ error: 'Add your name, email, phone number, delivery address and city.' })
  }
  if (!Array.isArray(items) || items.length < 1 || items.length > 50) {
    return res.status(400).json({ error: 'Your order must contain between 1 and 50 items.' })
  }
  const cleanItems = items.map(({ productId, quantity }) => ({ product_id: String(productId ?? ''), quantity: Number(quantity) }))
  if (cleanItems.some((item) => !item.product_id || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 25)) {
    return res.status(400).json({ error: 'One or more order items are invalid.' })
  }

  const { data, error } = await supabase.rpc('create_store_order', {
    p_firebase_uid: req.user.uid,
    p_customer_name: customerName.trim().slice(0, 120),
    p_email: email.trim().slice(0, 254),
    p_phone: phone.trim().slice(0, 40),
    p_shipping_address: address.trim().slice(0, 500),
    p_shipping_city: city.trim().slice(0, 100),
    p_note: String(note).trim().slice(0, 1000),
    p_items: cleanItems,
  })
  if (error) {
    if (error.message?.includes('OUT_OF_STOCK')) return res.status(409).json({ error: 'One or more pieces are no longer available in that quantity.' })
    if (error.message?.includes('PRODUCT_NOT_FOUND')) return res.status(400).json({ error: 'One of the selected products is no longer available.' })
    return reportError(res, error, 'Could not place your order.')
  }
  const { data: registrations } = await supabase.from('notification_tokens').select('token').eq('firebase_uid', req.user.uid)
  if (registrations?.length) {
    try {
      const notificationResult = await getMessaging(firebaseApp).sendEachForMulticast({
        tokens: registrations.map(({ token }) => token),
        notification: { title: 'Order received ✨', body: `Your Mavenlux order ${String(data.id).slice(0, 8)} is in our hands.` },
        data: { orderId: String(data.id) },
      })
      const expiredTokens = notificationResult.responses.flatMap((result, index) =>
        result.error?.code === 'messaging/registration-token-not-registered' ? [registrations[index].token] : [])
      if (expiredTokens.length) await supabase.from('notification_tokens').delete().in('token', expiredTokens)
    } catch (error) {
      console.error('Order notification could not be delivered', error)
    }
  }
  res.status(201).json(data)
})

app.post('/api/notifications/token', requireSupabase, requireFirebaseUser, async (req, res) => {
  const token = req.body?.token
  if (typeof token !== 'string' || token.length < 20 || token.length > 4096) {
    return res.status(400).json({ error: 'Notification token is invalid.' })
  }
  const { error } = await supabase.from('notification_tokens').upsert({
    firebase_uid: req.user.uid,
    token,
    updated_at: new Date().toISOString(),
  })
  if (error) return reportError(res, error, 'Could not enable notifications.')
  res.status(204).end()
})

app.get('/api/orders/mine', requireSupabase, requireFirebaseUser, async (req, res) => {
  const { data, error } = await supabase.from('orders').select('id, status, total, created_at, order_items(product_id, product_name, unit_price, quantity)')
    .eq('firebase_uid', req.user.uid).order('created_at', { ascending: false })
  if (error) return reportError(res, error, 'Could not load your orders.')
  res.json(data)
})

app.get('/api/admin/overview', requireAdminSetup, requireAdmin, async (_req, res) => {
  const [productsResult, ordersResult] = await Promise.all([
    supabase.from('products').select('*').order('created_at', { ascending: false }),
    supabase.from('orders').select('id, firebase_uid, customer_name, email, phone, shipping_address, shipping_city, note, status, total, created_at, order_items(product_id, product_name, unit_price, quantity)')
      .order('created_at', { ascending: false }).limit(100),
  ])
  if (productsResult.error) return reportError(res, productsResult.error, 'Could not load admin products.')
  if (ordersResult.error) return reportError(res, ordersResult.error, 'Could not load admin orders.')
  res.json({ products: productsResult.data, orders: ordersResult.data })
})

app.post('/api/admin/uploads', requireAdminSetup, requireAdmin, imageUpload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choose an image to upload.' })
  const extension = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' })[req.file.mimetype]
  const path = `${req.user.uid}/${randomUUID()}.${extension}`
  const { error } = await supabase.storage.from('product-images').upload(path, req.file.buffer, {
    contentType: req.file.mimetype,
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) return reportError(res, error, 'Could not upload product image. Check the Supabase product-images bucket.')
  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  res.status(201).json({ url: data.publicUrl })
})

app.post('/api/admin/products', requireAdminSetup, requireAdmin, async (req, res) => {
  const product = req.body ?? {}
  const requiredStrings = ['id', 'name', 'category', 'description']
  if (requiredStrings.some((key) => typeof product[key] !== 'string' || !product[key].trim())) {
    return res.status(400).json({ error: 'Add a product ID, name, category and description.' })
  }
  const price = Number(product.price)
  const stockQuantity = Number(product.stock_quantity)
  if (!Number.isFinite(price) || price < 0 || !Number.isInteger(stockQuantity) || stockQuantity < 0) {
    return res.status(400).json({ error: 'Price must be zero or more and stock must be a whole number.' })
  }
  const record = {
    id: product.id.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '').slice(0, 100),
    name: product.name.trim().slice(0, 160),
    category: product.category.trim().slice(0, 80),
    description: product.description.trim().slice(0, 3000),
    price,
    stock_quantity: stockQuantity,
    tag: typeof product.tag === 'string' ? product.tag.trim().slice(0, 50) || null : null,
    featured: Boolean(product.featured),
    colors: Array.isArray(product.colors) ? product.colors.filter((value) => typeof value === 'string').slice(0, 30) : [],
    sizes: Array.isArray(product.sizes) ? product.sizes.filter((value) => typeof value === 'string').slice(0, 30) : [],
    images: Array.isArray(product.images) ? product.images.filter((value) => typeof value === 'string').slice(0, 10) : [],
  }
  if (!record.id) return res.status(400).json({ error: 'Product ID needs at least one letter or number.' })
  const { data, error } = await supabase.from('products').insert(record).select().single()
  if (error?.code === '23505') return res.status(409).json({ error: 'A product with that ID already exists.' })
  if (error) return reportError(res, error, 'Could not create product.')
  res.status(201).json(data)
})

app.patch('/api/admin/products/:id', requireAdminSetup, requireAdmin, async (req, res) => {
  const updates = {}
  if (req.body?.stock_quantity !== undefined) {
    const stockQuantity = Number(req.body.stock_quantity)
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) return res.status(400).json({ error: 'Stock must be a whole number greater than or equal to zero.' })
    updates.stock_quantity = stockQuantity
  }
  if (req.body?.featured !== undefined) updates.featured = Boolean(req.body.featured)
  if (req.body?.price !== undefined) {
    const price = Number(req.body.price)
    if (!Number.isFinite(price) || price < 0) return res.status(400).json({ error: 'Price must be zero or more.' })
    updates.price = price
  }
  if (!Object.keys(updates).length) return res.status(400).json({ error: 'No valid product changes were provided.' })
  updates.updated_at = new Date().toISOString()
  const { data, error } = await supabase.from('products').update(updates).eq('id', req.params.id).select().maybeSingle()
  if (error) return reportError(res, error, 'Could not update product.')
  if (!data) return res.status(404).json({ error: 'Product not found.' })
  res.json(data)
})

app.patch('/api/admin/orders/:id/status', requireAdminSetup, requireAdmin, async (req, res) => {
  const allowedStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
  if (!allowedStatuses.includes(req.body?.status)) return res.status(400).json({ error: 'Choose a valid order status.' })
  const { data, error } = await supabase.from('orders').update({ status: req.body.status }).eq('id', req.params.id).select('id, status, total, created_at').maybeSingle()
  if (error) return reportError(res, error, 'Could not update order status.')
  if (!data) return res.status(404).json({ error: 'Order not found.' })
  res.json(data)
})

app.use((error, _req, res, next) => {
  void next
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Each product image must be 8 MB or smaller.' })
    return res.status(400).json({ error: 'The product image upload could not be read.' })
  }
  if (error.message === 'Choose a JPG, PNG, WebP, or AVIF image.') return res.status(400).json({ error: error.message })
  if (error instanceof SyntaxError) return res.status(400).json({ error: 'Request body must contain valid JSON.' })
  console.error('Unexpected API error', error)
  return res.status(500).json({ error: 'Something went wrong.' })
})

if (process.env.VERCEL !== '1') {
  app.listen(port, '127.0.0.1', () => console.log(`Mavenlux API listening at http://127.0.0.1:${port}`))
}

export default app
