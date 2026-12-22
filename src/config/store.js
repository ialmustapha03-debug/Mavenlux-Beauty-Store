export const STORE_NAME = 'MavenLux Beauty Store'
export const WHATSAPP_NUMBER = '+234803 559 2947' // Keep the store-configured number in international form.
export const CURRENCY = 'NGN'

export function formatPrice(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function createWhatsAppUrl(cart, products) {
  const subtotal = cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.productId)
    return total + (product?.price ?? 0) * item.quantity
  }, 0)
  const lines = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.productId)
    const options = [item.size, item.color].filter(Boolean).join(' / ')
    return `• ${product?.name ?? 'Product'}${options ? ` (${options})` : ''} × ${item.quantity}`
  })
  const message = [
    `Hello ${STORE_NAME}, I'd like to place an order:`,
    '',
    ...lines,
    '',
    `Subtotal: ${formatPrice(subtotal)}`,
    'Please let me know the delivery options. I will share my delivery details with you.',
  ].join('\n')
  const phone = WHATSAPP_NUMBER.replace(/\D/g, '')
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}
