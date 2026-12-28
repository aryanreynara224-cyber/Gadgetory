import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import SafeImage from "./SafeImage.jsx";
import { useAddToCartFeedback } from "../hooks/useAddToCartFeedback.js";
import { getFeaturedImageSources } from "../utils/imageMapper.js";
import { formatRupiah, hasValidProductId } from "../utils/currency.js";
import "../styles/hero-showcase.css";

/* Depth-line perspective tables for the GADGETORY layered product stage:
   q = -1 (passing camera), 0 (front sharp) ... 4 (far back), 5 (wrapping in). */
const Q = [-1, 0, 1, 2, 3, 4, 5];
const DX = [-0.34, 0, 0.36, 0.62, 0.82, 0.97, 1.07];
const SC = [1.38, 1, 0.74, 0.56, 0.43, 0.33, 0.26];
const BL = [16, 0, 2.6, 4.8, 7.2, 9.8, 12];

const BASE_DESKTOP = 0.51;
const BASE_STACKED = 0.58;

function mod(a, n) {
  return ((a % n) + n) % n;
}

function lerpAt(arr, q) {
  const i = Math.max(0, Math.min(Q.length - 2, Math.floor(q) + 1));
  return arr[i] + (arr[i + 1] - arr[i]) * (q - Q[i]);
}

function formatIndex(i) {
  return String(i + 1).padStart(2, "0");
}

/**
 * HeroSection: GADGETORY editorial depth-line product carousel
 * Menampilkan hingga lima produk nyata dari DummyJSON API dengan komposisi
 * editorial bersih dan kontrol pointer/keyboard penuh.
 */
export default function HeroSection({ products = [], loading = false, error = null, onRetry }) {
  const N = products.length;
  const stageRef = useRef(null);
  const sideRef = useRef(null);
  const figRefs = useRef([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const [hintOff, setHintOff] = useState(false);
  const [dragging, setDragging] = useState(false);

  const activeProductForHook = N > 0 ? products[Math.min(activeIndex, N - 1)] : null;
  const activeResetKey = hasValidProductId(activeProductForHook?.id)
    ? String(activeProductForHook.id).trim()
    : null;
  const {
    feedback: cartFeedback,
    isOutOfStock: activeOutOfStock,
    isStockInvalid: activeStockInvalid,
    isPurchasable: activePurchasable,
    isAddDisabled: activeAddDisabled,
    addButtonLabel: addBtnLabel,
    handleAddToCart: handleAddActiveToCart
  } = useAddToCartFeedback(activeProductForHook, { resetKey: activeResetKey });

  const animRef = useRef({
    p: 0,
    target: 0,
    W: 1,
    H: 1,
    raf: 0,
    last: 0,
    current: 0,
    dragging: false,
    stacked: false,
    reduce: false
  });

  const dragRef = useRef({
    pid: null,
    sx: 0,
    sy: 0,
    sp: 0,
    moved: 0,
    lastX: 0,
    lastT: 0,
    vel: 0
  });

  const swapTimerRef = useRef(null);

  const place = useCallback(() => {
    if (N === 0) return;
    const st = animRef.current;
    const isNarrowDesktop = !st.stacked && st.W < 1200;
    const baseRatio = st.stacked
      ? BASE_STACKED
      : isNarrowDesktop
        ? 0.45
        : BASE_DESKTOP;
    const xRatio = st.stacked ? 0.34 : isNarrowDesktop ? 0.51 : 0.46;
    const base = st.H * baseRatio;
    const feet = st.H * (st.stacked ? 0.88 : 0.78);
    const horizon = feet - base * 0.54;
    const x0 = st.W * xRatio;

    for (let i = 0; i < N; i++) {
      const el = figRefs.current[i];
      if (!el) continue;

      const q = mod(i - st.p, N);
      let dx;
      let s;
      let b;
      let o;
      let z;

      if (q > N - 1) {
        const u = q - (N - 1);
        if (u < 0.5) {
          const a = u * 2;
          dx = DX[5] + (DX[6] - DX[5]) * a;
          s = SC[5] + (SC[6] - SC[5]) * a;
          b = BL[5] + (BL[6] - BL[5]) * a;
          o = 1 - a;
          z = 5;
        } else {
          const c = (u - 0.5) * 2;
          dx = DX[0] + (DX[1] - DX[0]) * c;
          s = SC[0] + (SC[1] - SC[0]) * c;
          b = BL[0] + (BL[1] - BL[0]) * c;
          o = c;
          z = 200;
        }
      } else {
        const mappedQ = N < 5 ? (q * 4) / Math.max(1, N - 1) : q;
        dx = lerpAt(DX, mappedQ);
        s = lerpAt(SC, mappedQ);
        b = lerpAt(BL, mappedQ);
        o = 1;
        z = 100 - Math.round(mappedQ * 10);
      }

      const size = base;
      const cx = x0 + dx * base;
      const bottom = horizon + (feet - horizon) * s;
      const left = cx - 0.5 * size * s;
      const top = bottom - size * s;

      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${s})`;

      const blur = (b * base) / 1000;
      el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "none";
      el.style.opacity = o.toFixed(3);
      el.style.zIndex = String(z);

      if (Math.round(q) % N === 0) {
        el.removeAttribute("data-back");
        el.removeAttribute("aria-hidden");
      } else {
        el.setAttribute("data-back", "");
        el.setAttribute("aria-hidden", "true");
      }
    }

    const nextIdx = mod(Math.round(st.p), N);
    if (nextIdx !== st.current) {
      st.current = nextIdx;
      if (st.reduce) {
        setActiveIndex(nextIdx);
      } else {
        setSwapping(true);
        if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
        swapTimerRef.current = setTimeout(() => {
          setActiveIndex(nextIdx);
          setSwapping(false);
        }, 160);
      }
    }
  }, [N]);

  const tick = useCallback(
    (now) => {
      const st = animRef.current;
      st.raf = 0;

      if (!st.dragging) {
        const d = st.target - st.p;
        const dt = st.last ? Math.min(64, now - st.last) : 16.7;
        if (st.reduce || Math.abs(d) < 0.0015) {
          st.p = st.target;
        } else {
          st.p += d * (1 - Math.pow(0.89, dt / 16.7));
        }
      }

      st.last = now;
      place();

      if (!st.dragging && st.p !== st.target) {
        st.raf = requestAnimationFrame(tick);
      } else {
        st.last = 0;
      }
    },
    [place]
  );

  const kick = useCallback(() => {
    const st = animRef.current;
    if (!st.raf) {
      st.raf = requestAnimationFrame(tick);
    }
  }, [tick]);

  const markInteracted = useCallback(() => {
    setHintOff(true);
  }, []);

  const step = useCallback(
    (dir) => {
      if (N <= 1) return;
      const st = animRef.current;
      st.target = Math.round(st.target) + dir;
      markInteracted();
      kick();
    },
    [N, kick, markInteracted]
  );

  const goTo = useCallback(
    (index) => {
      if (N <= 1) return;
      const st = animRef.current;
      const cur = mod(Math.round(st.target), N);
      const fwd = mod(index - cur, N);
      st.target = Math.round(st.target) + (fwd <= N / 2 ? fwd : fwd - N);
      markInteracted();
      kick();
    },
    [N, kick, markInteracted]
  );

  useEffect(() => {
    if (N === 0) return undefined;
    const st = animRef.current;
    st.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    st.p = 0;
    st.target = 0;
    st.current = 0;
    setActiveIndex(0);

    const measure = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const r = stage.getBoundingClientRect();
      st.W = Math.max(1, r.width);
      st.H = Math.max(1, r.height);
      const side = sideRef.current;
      st.stacked = side ? getComputedStyle(side).display === "none" : false;
      place();
    };

    measure();
    window.addEventListener("resize", measure);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure);
    }

    return () => {
      window.removeEventListener("resize", measure);
      if (st.raf) {
        cancelAnimationFrame(st.raf);
        st.raf = 0;
      }
      if (swapTimerRef.current) {
        clearTimeout(swapTimerRef.current);
      }
    };
  }, [N, place]);

  const getStepUnit = () => {
    const st = animRef.current;
    return (DX[2] - DX[1]) * st.H * (st.stacked ? BASE_STACKED : BASE_DESKTOP);
  };

  const releaseDrag = (e, tap) => {
    const dr = dragRef.current;
    const st = animRef.current;
    const stage = stageRef.current;
    dr.pid = null;

    if (st.dragging) {
      st.dragging = false;
      setDragging(false);
      if (!tap || e.timeStamp - dr.lastT > 80) {
        dr.vel = 0;
      }
      st.target = Math.round(st.p + Math.max(-0.6, Math.min(0.6, dr.vel * 0.18)));
      kick();
    } else if (tap && dr.moved < 6) {
      const fig = e.target.closest && e.target.closest(".gd-fig[data-back]");
      if (fig) {
        goTo(Number(fig.getAttribute("data-i")));
      }
    }

    if (stage && e.pointerId != null && stage.hasPointerCapture?.(e.pointerId)) {
      try {
        stage.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released.
      }
    }
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0 || N <= 1) return;
    const dr = dragRef.current;
    const st = animRef.current;
    dr.pid = e.pointerId;
    dr.sx = dr.lastX = e.clientX;
    dr.sy = e.clientY;
    dr.sp = st.p;
    dr.moved = 0;
    dr.vel = 0;
    dr.lastT = e.timeStamp;
  };

  const handlePointerMove = (e) => {
    const dr = dragRef.current;
    if (e.pointerId !== dr.pid) return;
    if (e.pointerType === "mouse" && !(e.buttons & 1)) {
      releaseDrag(e, false);
      return;
    }

    const st = animRef.current;
    let dx = e.clientX - dr.sx;
    dr.moved = Math.max(dr.moved, Math.abs(dx), Math.abs(e.clientY - dr.sy));

    if (!st.dragging && Math.abs(dx) > 6) {
      st.dragging = true;
      setDragging(true);
      markInteracted();
      dr.sp = st.p;
      dr.sx = dr.lastX = e.clientX;
      dx = 0;
      try {
        stageRef.current?.setPointerCapture(dr.pid);
      } catch {
        // Synthetic pointers may not support capture.
      }
    }

    if (!st.dragging) return;
    const unit = Math.max(1, getStepUnit());
    st.p = dr.sp - dx / unit;
    const dt = Math.max(1, e.timeStamp - dr.lastT);
    dr.vel = 0.7 * dr.vel + 0.3 * ((-(e.clientX - dr.lastX) / unit / dt) * 1000);
    dr.lastX = e.clientX;
    dr.lastT = e.timeStamp;
    kick();
  };

  const handlePointerUp = (e) => {
    if (e.pointerId === dragRef.current.pid) {
      releaseDrag(e, true);
    }
  };

  const handlePointerCancel = (e) => {
    if (e.pointerId === dragRef.current.pid) {
      releaseDrag(e, false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  if (loading) {
    return (
      <section className="gd-hero" aria-label="Showcase produk unggulan GADGETORY">
        <div className="gd-hero-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true"></div>
          <h1>Memuat produk...</h1>
        </div>
      </section>
    );
  }

  if (error || N === 0) {
    return (
      <section className="gd-hero" aria-label="Showcase produk unggulan GADGETORY">
        <div className="gd-hero-state" role={error ? "alert" : "status"}>
          <h1>{error ? "Produk Belum Dapat Dimuat" : "Belum Ada Produk"}</h1>
          <p>
            {error || "Belum ada produk yang dapat ditampilkan saat ini."}
          </p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
            {error && onRetry && (
              <button type="button" className="retry-btn" onClick={onRetry}>
                Coba Lagi
              </button>
            )}
            <Link to="/catalog" className="retry-btn">
              Lihat Katalog
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const safeActive = Math.min(activeIndex, N - 1);
  const activeProduct = products[safeActive];
  const activeCategory = (activeProduct.category || "umum").replace(/-/g, " ");
  const activeBrand =
    typeof activeProduct.brand === "string" && activeProduct.brand.trim().length > 0
      ? activeProduct.brand.trim()
      : null;
  const activePrice = formatRupiah(activeProduct.price);
  const activeSources = getFeaturedImageSources(activeProduct);

  return (
    <section
      id="beranda"
      className="gd-hero"
      aria-label="Etalase produk pilihan GADGETORY"
    >
      <div
        ref={stageRef}
        className={`gd-stage ${dragging ? "is-dragging" : ""}`}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label="Barisan produk elektronik unggulan. Geser ke samping atau gunakan tombol panah kiri dan kanan."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onKeyDown={handleKeyDown}
      >
        {products.map((product, i) => (
          <div
            key={product.id}
            data-i={i}
            ref={(el) => {
              figRefs.current[i] = el;
            }}
            className="gd-fig"
            aria-hidden={i !== safeActive ? "true" : undefined}
          >
            <SafeImage
              sources={getFeaturedImageSources(product)}
              alt={`${product.title}, ${product.brand || "GADGETORY"}`}
              className="gd-fig-img"
              loading="eager"
              decoding="async"
              width={600}
              height={600}
              fetchPriority={i === safeActive ? "high" : undefined}
            />
          </div>
        ))}
      </div>

      <div className="gd-col">
        <p className="gd-eyebrow gd-label">Katalog Elektronik</p>
        <h1 className="gd-h1">
          Gadget Harian,
          <br />
          Tanpa Menebak.
        </h1>

        <aside
          className={`gd-card ${swapping ? "is-swapping" : ""}`}
          aria-label="Ringkasan produk aktif"
        >
          <Link
            to={`/product/${activeProduct.id}`}
            className="gd-tile"
            aria-label={`Lihat detail ${activeProduct.title}`}
          >
            <SafeImage
              sources={activeSources}
              alt=""
              className={`gd-tile-img ${!activePurchasable ? "is-out" : ""}`}
              loading="eager"
              width={280}
              height={210}
            />
          </Link>

          <div className="gd-info">
            <div className="gd-card-meta">
              <span className="gd-cat">{activeCategory}</span>
              {activeBrand && <span className="gd-brand">{activeBrand}</span>}
            </div>
            <Link to={`/product/${activeProduct.id}`} className="gd-name-link">
              <h2 className="gd-name">{activeProduct.title}</h2>
            </Link>
            <div className="gd-meta-row">
              <span className="gd-price">{activePrice}</span>
              <span
                className={`gd-stock ${activePurchasable ? "in-stock" : "out-of-stock"}`}
              >
                {activeOutOfStock
                  ? "Stok Habis"
                  : activeStockInvalid
                    ? "Stok Tidak Valid"
                    : `Stok: ${activeProduct.stock}`}
              </span>
            </div>
          </div>

          <div className="gd-card-actions">
            <Link
              to={`/product/${activeProduct.id}`}
              className="gd-cta-secondary"
            >
              Lihat Detail
            </Link>
            <button
              type="button"
              className="gd-cta"
              disabled={activeAddDisabled}
              aria-disabled={activeAddDisabled}
              onClick={handleAddActiveToCart}
            >
              {addBtnLabel}
            </button>
          </div>

          {cartFeedback && (
            <p className="gd-feedback" role="status" aria-live="polite">
              {cartFeedback}{" "}
              <Link to="/cart" className="gd-feedback-link">
                Lihat Keranjang
              </Link>
            </p>
          )}
        </aside>
      </div>

      <div ref={sideRef} className="gd-side" aria-hidden="true" />

      <div className="gd-ctrl">
        <span className={`gd-hint gd-label ${hintOff ? "is-off" : ""}`}>
          Geser untuk Jelajahi
        </span>
        <span className="gd-count gd-label">
          <b>{formatIndex(safeActive)}</b> / {formatIndex(N - 1)}
        </span>
        <div className="gd-ticks" role="group" aria-label="Pilih produk unggulan">
          {products.map((product, i) => (
            <button
              key={product.id}
              type="button"
              className="gd-tick"
              aria-label={`Tampilkan produk ${i + 1}: ${product.title}`}
              aria-current={i === safeActive ? "true" : "false"}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <div className="gd-arrows">
          <button
            type="button"
            className="gd-arrow"
            aria-label="Produk sebelumnya"
            onClick={() => step(-1)}
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <path d="M10 3 5 8l5 5" />
            </svg>
          </button>
          <button
            type="button"
            className="gd-arrow"
            aria-label="Produk berikutnya"
            onClick={() => step(1)}
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
        </div>
      </div>

      <p className="gd-sr" aria-live="polite">
        Produk {formatIndex(safeActive)}: {activeProduct.title}, {activePrice}
      </p>
    </section>
  );
}
