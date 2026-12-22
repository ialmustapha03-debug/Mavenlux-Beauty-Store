import { useState } from 'react'
import { ArrowRight, Heart, Menu, Moon, Search, ShoppingBag, Sun, UserRound, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { brandArtwork } from '../data/products'

export default function StoreHeader({ cartCount, wishlistCount, user, query, onQueryChange, theme, onThemeToggle }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const cartLabel = `Shopping bag, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`
  const wishlistLabel = `Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`

  function submitSearch(event) {
    event.preventDefault()
    navigate(`/shop${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`)
    setMenuOpen(false)
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <div className="announcement">
        <span>Complimentary delivery on orders over ₦150,000</span>
        <span className="announcement-divider">✳</span>
        <span>A little something lovely, from us to you</span>
      </div>
      <header className="site-header">
        <button
          className="menu-toggle icon-button"
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <Link className="brand" to="/" aria-label="MavenLux Beauty Store home" onClick={closeMenu}>
          <img className="brand-logo-art" src={brandArtwork} alt="" />
          <span className="brand-wordmark"><span>MAVENLUX</span><small>BEAUTY STORE</small></span>
        </Link>
        <nav className={`main-nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/shop" end onClick={closeMenu}>Shop</NavLink>
          <NavLink to="/category/abayas" onClick={closeMenu}>Abayas</NavLink>
          <NavLink to="/category/womens-fashion" onClick={closeMenu}>Women’s Fashion</NavLink>
          <NavLink to="/category/accessories" onClick={closeMenu}>Accessories</NavLink>
          <NavLink to="/category/kitchenware" onClick={closeMenu}>Kitchenware</NavLink>
        </nav>
        <div className="header-actions">
          <Link className="account-button icon-button" to="/account" aria-label={user ? 'Your account' : 'Sign in'} title={user ? 'Your account' : 'Sign in'}>
            <UserRound size={19} /><span>{user ? 'Account' : 'Sign in'}</span>
          </Link>
          <form className="search-box" role="search" onSubmit={submitSearch}>
            <button type="submit" aria-label="Search products"><Search size={18} /></button>
            <input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search pieces..."
              aria-label="Search products"
            />
          </form>
          <Link className="wishlist-button icon-button" to="/wishlist" aria-label={wishlistLabel}>
            <Heart size={19} /><span>Wishlist</span><b aria-hidden="true">{wishlistCount}</b>
          </Link>
          <Link className="cart-button icon-button" to="/cart" aria-label={cartLabel}>
            <ShoppingBag size={20} /><span>Bag</span><b aria-hidden="true">{cartCount}</b>
          </Link>
          <Link className="mobile-wishlist icon-button" to="/wishlist" aria-label={wishlistLabel}>
            <Heart size={20} /><b aria-hidden="true">{wishlistCount}</b>
          </Link>
          <button
            className="theme-toggle icon-button"
            type="button"
            onClick={onThemeToggle}
            aria-label="Toggle dark mode"
            aria-pressed={theme === 'dark'}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link className="mobile-bag icon-button" to="/cart" aria-label={cartLabel}>
            <ShoppingBag size={20} /><b aria-hidden="true">{cartCount}</b>
          </Link>
        </div>
      </header>
      {menuOpen && <button className="mobile-nav-backdrop" type="button" aria-label="Close menu" onClick={closeMenu} />}
      <div className="header-note"><span>Thoughtful pieces for every part of your day</span><Link to="/shop">Explore the edit <ArrowRight size={13} /></Link></div>
    </>
  )
}
