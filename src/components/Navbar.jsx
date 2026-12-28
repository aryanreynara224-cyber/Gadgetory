import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

export default function Navbar() {
  const { totalItems } = useCart();
  const cartAriaLabel =
    totalItems > 0
      ? `Keranjang belanja, ${totalItems} unit produk`
      : "Keranjang belanja, kosong";

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo">
          GADGETORY
        </Link>
        <nav aria-label="Navigasi utama">
          <ul className="nav-links">
            <li>
              <NavLink to="/" end>
                Beranda
              </NavLink>
            </li>
            <li>
              <NavLink to="/catalog">
                Katalog
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/cart"
                className="nav-cart-link"
                aria-label={cartAriaLabel}
              >
                <svg
                  className="nav-cart-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                <span className="nav-cart-label">Keranjang</span>
                {totalItems > 0 && (
                  <span className="nav-cart-badge" aria-hidden="true">
                    {totalItems}
                  </span>
                )}
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

