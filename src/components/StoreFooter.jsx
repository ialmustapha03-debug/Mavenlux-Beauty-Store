import { ArrowUpRight, Camera } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { brandArtwork } from '../data/products'

export default function StoreFooter() {
  const [subscribed, setSubscribed] = useState(false)

  function subscribe(event) {
    event.preventDefault()
    setSubscribed(true)
    event.currentTarget.reset()
  }

  return (
    <>
      <section className="newsletter">
        <div>
          <p className="eyebrow">A NOTE FROM MAVENLUX BEAUTY STORE</p>
          <h2>Lovely things, <em>in your inbox.</em></h2>
          <p>New collections, considered edits and little notes from us.</p>
        </div>
        <form onSubmit={subscribe}>
          <label className="sr-only" htmlFor="newsletter-email">Your email address</label>
          <input id="newsletter-email" type="email" placeholder="Your email address" required />
          <button type="submit" aria-label="Subscribe"><ArrowUpRight size={19} /></button>
          <span className="newsletter-status" aria-live="polite">
            {subscribed ? 'Thank you for joining our list.' : ''}
          </span>
        </form>
      </section>
      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link className="brand footer-logo" to="/">
              <img className="brand-logo-art" src={brandArtwork} alt="" />
              <span className="brand-wordmark"><span>MAVENLUX</span><small>BEAUTY STORE</small></span>
            </Link>
            <p>Thoughtfully chosen, always cherished.</p>
            <p className="demo-photo-note">Sample catalog and hero footage use temporary demo media, not MavenLux-owned product imagery.</p>
            <a className="social-link" href="https://instagram.com" aria-label="MavenLux on Instagram" target="_blank" rel="noreferrer"><Camera size={16} /></a>
          </div>
          <div className="footer-column">
            <h3>Explore</h3>
            <Link to="/shop">Shop all</Link><Link to="/category/abayas">Abayas</Link>
            <Link to="/category/womens-fashion">Women’s fashion</Link><Link to="/category/accessories">Accessories</Link>
            <Link to="/category/kitchenware">Kitchenware</Link>
          </div>
          <div className="footer-column">
            <h3>Here to help</h3>
            <a href="mailto:hello@mavenlux.com">Contact us</a><a href="mailto:hello@mavenlux.com?subject=Delivery%20and%20returns">Delivery & returns</a>
            <a href="mailto:hello@mavenlux.com?subject=Frequently%20asked%20questions">FAQs</a><Link to="/shop">Find your next favourite</Link>
          </div>
          <div className="footer-contact">
            <h3>Say hello</h3>
            <a href="mailto:hello@mavenlux.com">hello@mavenlux.com</a>
            <p>Lagos, Nigeria<br />Monday – Friday, 9am – 5pm</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} MAVENLUX BEAUTY STORE MADE WITH CARE.</span>
          <span>PRIVACY &nbsp; TERMS</span>
          <span>MADE FOR YOUR EVERYDAY <i>✳</i></span>
        </div>
      </footer>
    </>
  )
}
