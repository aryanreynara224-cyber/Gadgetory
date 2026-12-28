import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import SafeImage from "../components/SafeImage.jsx";
import { useCart } from "../context/CartContext.jsx";
import { getProductImageSources } from "../utils/imageMapper.js";
import { formatRupiah } from "../utils/currency.js";
import "../styles/cart.css";

export default function ShoppingCartPage() {
  const {
    items,
    totalItems,
    savedUnits,
    unavailableItems,
    subtotalUSD,
    storageNotice,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
    dismissStorageNotice,
    getItemStatus
  } = useCart();

  const [itemFeedbackMap, setItemFeedbackMap] = useState({});
  const [confirmRemoveId, setConfirmRemoveId] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [pageFeedback, setPageFeedback] = useState("");
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (confirmRemoveId === null && !confirmClear) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setConfirmRemoveId(null);
        setConfirmClear(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirmRemoveId, confirmClear]);

  const showPageFeedback = (message) => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    setPageFeedback(message);
    feedbackTimerRef.current = setTimeout(() => {
      setPageFeedback("");
    }, 3200);
  };

  const setItemFeedback = (id, message, tone = "info") => {
    setItemFeedbackMap((prev) => ({
      ...prev,
      [String(id)]: message ? { message, tone } : undefined
    }));
  };

  const handleIncrease = (item) => {
    const result = increaseQuantity(item.id);

    if (result.ok) {
      if (result.quantity >= result.stock) {
        setItemFeedback(
          item.id,
          `Batas stok tersedia tercapai (${result.stock} unit).`,
          "warn"
        );
      } else {
        setItemFeedback(item.id, "");
      }
      return;
    }

    if (result.reason === "max_stock") {
      setItemFeedback(
        item.id,
        `Batas stok tersedia tercapai (${result.stock} unit).`,
        "warn"
      );
    } else if (result.reason === "out_of_stock") {
      setItemFeedback(
        item.id,
        "Stok produk ini sedang habis di katalog.",
        "error"
      );
    } else if (result.reason === "invalid_stock") {
      setItemFeedback(
        item.id,
        "Data stok produk ini tidak valid.",
        "error"
      );
    } else if (result.reason === "unverified") {
      setItemFeedback(
        item.id,
        "Ketersediaan produk belum dapat diverifikasi di katalog saat ini.",
        "warn"
      );
    }
  };

  const handleDecrease = (item) => {
    const result = decreaseQuantity(item.id);
    if (result.ok) {
      setItemFeedback(item.id, "");
    }
  };

  const handleConfirmRemove = (item) => {
    const result = removeItem(item.id);
    setConfirmRemoveId(null);
    if (result.ok) {
      setItemFeedback(item.id, "");
      showPageFeedback(`${item.title} dihapus dari keranjang.`);
    }
  };

  const handleConfirmClear = () => {
    const result = clearCart();
    setConfirmClear(false);
    setConfirmRemoveId(null);
    setItemFeedbackMap({});
    if (result.ok) {
      showPageFeedback("Seluruh produk di keranjang telah dikosongkan.");
    }
  };

  return (
    <main id="keranjang" className="cart-page">
      <div className="container">
        <nav className="cart-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Beranda</Link>
          <span className="cart-breadcrumb-sep" aria-hidden="true">/</span>
          <span className="cart-breadcrumb-current" aria-current="page">
            Keranjang
          </span>
        </nav>

        <header className="cart-header">
          <div>
            <h1>Keranjang Belanja</h1>
            <p>Harga dan subtotal dalam Rupiah (kurs Rp18.300/USD).</p>
          </div>
          <Link to="/catalog" className="cart-back-link">
            Kembali ke Katalog
          </Link>
        </header>

        {storageNotice && (
          <div className="cart-notice" role="status" aria-live="polite">
            <p>{storageNotice}</p>
            <button
              type="button"
              className="cart-notice-close"
              onClick={dismissStorageNotice}
              aria-label="Tutup pemberitahuan"
            >
              Tutup
            </button>
          </div>
        )}

        {pageFeedback && (
          <div className="cart-page-feedback" role="status" aria-live="polite">
            {pageFeedback}
          </div>
        )}

        {items.length === 0 ? (
          <section className="cart-empty" aria-labelledby="cart-empty-heading">
            <div className="cart-empty-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </div>
            <h2 id="cart-empty-heading">Keranjang belanja masih kosong</h2>
            <p>
              Tambahkan produk dari katalog untuk melihat daftarnya di sini.
            </p>
            <Link to="/catalog" className="retry-btn cart-empty-cta">
              Jelajahi Katalog
            </Link>
          </section>
        ) : (
          <div className="cart-layout">
            <section className="cart-items-panel" aria-label="Daftar produk di keranjang">
              <ul className="cart-item-list">
                {items.map((item) => {
                  const detailPath = `/product/${item.id}`;
                  const imageSources = getProductImageSources(item);
                  const categoryLabel = (item.category || "umum").replace(/-/g, " ");
                  const unitPrice = formatRupiah(item.price);
                  const lineSubtotal = formatRupiah(item.price * item.quantity);
                  const status = getItemStatus(item.id);
                  const maxStock = status.maxStock;
                  const isAtMaxStock = status.available && item.quantity >= maxStock;
                  const isIncreaseDisabled = !status.available || item.quantity >= maxStock;
                  const isDecreaseDisabled = item.quantity <= 1;
                  const isConfirmingRemove = confirmRemoveId === String(item.id);
                  const feedback = itemFeedbackMap[String(item.id)];

                  return (
                    <li key={item.id} className="cart-item">
                      <Link
                        to={detailPath}
                        className="cart-item-media-link"
                        aria-label={`Lihat detail ${item.title}`}
                      >
                        <div className={`cart-item-media ${!status.available ? "is-out-of-stock" : ""}`}>
                          <SafeImage
                            sources={imageSources}
                            alt={item.title}
                            className="cart-item-img"
                            width={96}
                            height={96}
                            loading="lazy"
                          />
                        </div>
                      </Link>

                      <div className="cart-item-body">
                        <div className="cart-item-top">
                          <div>
                            <div className="cart-item-meta">
                              <span className="cart-item-brand">{item.brand}</span>
                              <span className="cart-item-cat">{categoryLabel}</span>
                            </div>

                            <Link to={detailPath} className="cart-item-title-link">
                              <h2 className="cart-item-title">{item.title}</h2>
                            </Link>
                          </div>

                          <div className="cart-item-remove-wrap">
                            {isConfirmingRemove ? (
                              <div
                                className="cart-inline-confirm"
                                role="group"
                                aria-label={`Konfirmasi hapus ${item.title}`}
                              >
                                <button
                                  type="button"
                                  className="cart-confirm-danger-btn"
                                  onClick={() => handleConfirmRemove(item)}
                                >
                                  Ya, Hapus
                                </button>
                                <button
                                  type="button"
                                  className="cart-confirm-cancel-btn"
                                  onClick={() => setConfirmRemoveId(null)}
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="cart-remove-btn"
                                aria-label={`Hapus ${item.title} dari keranjang`}
                                onClick={() => {
                                  setConfirmClear(false);
                                  setConfirmRemoveId(String(item.id));
                                }}
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="cart-item-details">
                          <div className="cart-detail-group">
                            <span className="cart-detail-label">Harga satuan</span>
                            <span className="cart-detail-value">{unitPrice}</span>
                          </div>

                          <div className="cart-detail-group">
                            <span className="cart-detail-label">Jumlah</span>
                            <div
                              className="cart-qty-control"
                              role="group"
                              aria-label={`Ubah jumlah ${item.title}`}
                            >
                              <button
                                type="button"
                                className="cart-qty-btn"
                                disabled={isDecreaseDisabled}
                                aria-disabled={isDecreaseDisabled}
                                aria-label={`Kurangi jumlah ${item.title}`}
                                onClick={() => handleDecrease(item)}
                              >
                                <svg
                                  viewBox="0 0 16 16"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  aria-hidden="true"
                                >
                                  <path d="M3.5 8h9" />
                                </svg>
                              </button>
                              <span
                                className="cart-qty-value"
                                aria-live="polite"
                                aria-label={`${item.quantity} unit`}
                              >
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                className="cart-qty-btn"
                                disabled={isIncreaseDisabled}
                                aria-disabled={isIncreaseDisabled}
                                aria-label={`Tambah jumlah ${item.title}`}
                                onClick={() => handleIncrease(item)}
                              >
                                <svg
                                  viewBox="0 0 16 16"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  aria-hidden="true"
                                >
                                  <path d="M8 3.5v9M3.5 8h9" />
                                </svg>
                              </button>
                            </div>
                          </div>

                          <div className="cart-detail-group cart-detail-subtotal">
                            <span className="cart-detail-label">Subtotal</span>
                            <span className="cart-item-subtotal">{lineSubtotal}</span>
                          </div>
                        </div>

                        {status.outOfStock && (
                          <p className="cart-item-alert is-error" role="alert">
                            Stok Habis. Item ini tidak dihitung dalam subtotal tersedia dan dapat dihapus dari keranjang.
                          </p>
                        )}

                        {status.invalidStock && (
                          <p className="cart-item-alert is-error" role="alert">
                            Data stok tidak valid. Item ini tidak dihitung dalam subtotal tersedia dan dapat dihapus dari keranjang.
                          </p>
                        )}

                        {status.missingFromCatalog && (
                          <p className="cart-item-alert is-warn" role="status">
                            Ketersediaan produk ini belum dapat diverifikasi di katalog saat ini. Item ini tidak dihitung dalam subtotal tersedia.
                          </p>
                        )}

                        {isAtMaxStock && !feedback && (
                          <p className="cart-stock-note">
                            Batas stok tersedia tercapai ({maxStock} unit).
                          </p>
                        )}

                        {feedback && (
                          <p
                            className={`cart-item-alert is-${feedback.tone}`}
                            role="status"
                            aria-live="polite"
                          >
                            {feedback.message}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <aside className="cart-summary" aria-labelledby="cart-summary-heading">
              <h2 id="cart-summary-heading">Ringkasan Pesanan</h2>

              <dl className="cart-summary-rows">
                <div className="cart-summary-row">
                  <dt>Total unit tersedia</dt>
                  <dd>{totalItems} unit</dd>
                </div>
                {unavailableItems > 0 && (
                  <div className="cart-summary-row">
                    <dt>Unit tersimpan</dt>
                    <dd>{savedUnits} unit</dd>
                  </div>
                )}
                <div className="cart-summary-row cart-summary-total">
                  <dt>Subtotal tersedia</dt>
                  <dd>{formatRupiah(subtotalUSD)}</dd>
                </div>
              </dl>

              {unavailableItems > 0 && (
                <p className="cart-item-alert is-warn" role="status">
                  {unavailableItems} produk tidak tersedia atau belum terverifikasi dan tidak dihitung dalam subtotal.
                </p>
              )}

              <p className="cart-shipping-note">
                Biaya pengiriman belum dihitung.
              </p>

              <div className="cart-summary-actions">
                <Link to="/catalog" className="cart-continue-btn">
                  Kembali ke Katalog
                </Link>

                {confirmClear ? (
                  <div
                    className="cart-clear-confirm"
                    role="alertdialog"
                    aria-labelledby="cart-clear-confirm-text"
                  >
                    <p id="cart-clear-confirm-text">
                      Kosongkan semua {savedUnits} unit dari keranjang? Tindakan ini tidak dapat dibatalkan.
                    </p>
                    <div className="cart-clear-confirm-actions">
                      <button
                        type="button"
                        className="cart-confirm-danger-btn"
                        onClick={handleConfirmClear}
                      >
                        Ya, Kosongkan
                      </button>
                      <button
                        type="button"
                        className="cart-confirm-cancel-btn"
                        onClick={() => setConfirmClear(false)}
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="cart-clear-btn"
                    onClick={() => {
                      setConfirmRemoveId(null);
                      setConfirmClear(true);
                    }}
                  >
                    Kosongkan Keranjang
                  </button>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
