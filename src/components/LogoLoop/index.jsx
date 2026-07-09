import { useEffect, useRef, useState, useMemo, useCallback, memo } from "react";

const cx = (...parts) => parts.filter(Boolean).join(" ");

export const LogoLoop = memo(({
  logos = [],
  speed = 60,
  direction = "left",
  width = "100%",
  logoHeight = 50,
  gap = 32,
  pauseOnHover = false,
  hoverSpeed,
  fadeOut = false,
  fadeOutColor = "#000000",
  scaleOnHover = false,
  ariaLabel = "Logo carousel",
  className,
  style,
}) => {
  const seqRef = useRef(null);
  const [measured, setMeasured] = useState(0);
  const [paused, setPaused] = useState(false);
  const instanceId = useMemo(() => Math.random().toString(36).slice(2, 9), []);

  const isReverse = direction === "right" || direction === "down";
  const isVertical = direction === "up" || direction === "down";

  const measure = useCallback(() => {
    const el = seqRef.current;
    if (!el) return;
    void el.offsetWidth; // force reflow
    const size = isVertical ? el.scrollHeight : el.scrollWidth;
    if (size > 10) setMeasured(size);
  }, [isVertical]);

  useEffect(() => {
    measure();
    const t1 = setTimeout(measure, 100);
    const t2 = setTimeout(measure, 300);
    const t3 = setTimeout(measure, 800);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [measure, logos, gap, logoHeight]);

  useEffect(() => {
    const el = seqRef.current;
    if (!el || !window.ResizeObserver) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    const el = seqRef.current;
    if (!el) return;
    const imgs = [...el.querySelectorAll("img")];
    if (imgs.length === 0) { measure(); return; }
    let remaining = imgs.length;
    const onLoad = () => { if (--remaining === 0) measure(); };
    imgs.forEach(img => {
      if (img.complete) onLoad();
      else {
        img.addEventListener("load", onLoad, { once: true });
        img.addEventListener("error", onLoad, { once: true });
      }
    });
    return () => imgs.forEach(img => {
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onLoad);
    });
  }, [measure, logos]);

  const shouldPauseOnHover = pauseOnHover || hoverSpeed === 0;
  const duration = measured > 0 ? measured / Math.abs(speed) : 10;
  const animName = `ll_${instanceId}`;

  const css = measured > 0 ? `
    @keyframes ${animName} {
      from { transform: translate${isVertical ? "Y" : "X"}(${isReverse ? `-${measured}px` : "0px"}); }
      to   { transform: translate${isVertical ? "Y" : "X"}(${isReverse ? "0px" : `-${measured}px`}); }
    }
  ` : "";

  // --- PERBAIKAN DI RENDER LOGO ---
  const renderLogo = (item, key) => {
    const isNode = item && "node" in item;
    
    // Pastikan nilai tinggi memiliki 'px' jika itu angka
    const finalHeight = typeof logoHeight === 'number' ? `${logoHeight}px` : logoHeight;

    const content = isNode ? (
      <span style={{ display: "inline-flex", alignItems: "center", fontSize: finalHeight }}>
        {item.node}
      </span>
    ) : (
      <img
        src={item.src}
        srcSet={item.srcSet}
        alt={item.alt ?? ""}
        title={item.title}
        draggable={false}
        style={{
          height: finalHeight,
          minHeight: finalHeight, // Paksa min-height agar tidak diciutkan browser
          width: "auto",
          minWidth: "40px",       // Paksa agar SVG dari link luar tetap proporsional
          display: "block",
          objectFit: "contain",
          pointerEvents: "auto",  // UBAH DARI "none" KE "auto" AGAR BISA DI-HOVER
          userSelect: "none",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          filter: "grayscale(100%) opacity(60%)", // Tampilan awal: Abu-abu elegan
        }}
        onMouseEnter={e => {
          if (scaleOnHover) e.currentTarget.style.transform = "scale(1.15)";
          e.currentTarget.style.filter = "grayscale(0%) opacity(100%)"; // Berwarna & nyala saat hover
        }}
        onMouseLeave={e => {
          if (scaleOnHover) e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.filter = "grayscale(100%) opacity(60%)"; // Kembali ke abu-abu
        }}
        onLoad={measure}
        loading="eager"
        decoding="async"
      />
    );

    return item.href ? (
      <a key={key} href={item.href} target="_blank" rel="noreferrer noopener"
        style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>
        {content}
      </a>
    ) : (
      <span key={key} style={{ display: "inline-flex", alignItems: "center" }}>
        {content}
      </span>
    );
  };

  const renderCopy = (prefix, isHidden) => (
    <div
      ref={prefix === "a" ? seqRef : undefined}
      key={prefix}
      aria-hidden={isHidden}
      style={{
        display: "flex",
        flexDirection: isVertical ? "column" : "row",
        alignItems: "center",
        flexShrink: 0,
      }}
    >
      {logos.map((item, i) => (
        <div
          key={`${prefix}-${i}`}
          style={{
            flexShrink: 0,
            display: "inline-flex",
            alignItems: "center",
            marginRight: isVertical ? 0 : gap,
            marginBottom: isVertical ? gap : 0,
          }}
        >
          {renderLogo(item, `${prefix}-logo-${i}`)}
        </div>
      ))}
    </div>
  );

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      className={cx(className)}
      style={{ position: "relative", overflow: "hidden", width, ...style }}
      onMouseEnter={() => shouldPauseOnHover && setPaused(true)}
      onMouseLeave={() => shouldPauseOnHover && setPaused(false)}
    >
      {css && <style>{css}</style>}

      {fadeOut && (
        <>
          <div aria-hidden="true" style={{
            position: "absolute", top: 0, left: 0, bottom: 0,
            width: "clamp(40px, 15%, 150px)", // Fade out diperlebar
            background: `linear-gradient(to right, ${fadeOutColor}, transparent)`,
            pointerEvents: "none", zIndex: 10,
          }} />
          <div aria-hidden="true" style={{
            position: "absolute", top: 0, right: 0, bottom: 0,
            width: "clamp(40px, 15%, 150px)", // Fade out diperlebar
            background: `linear-gradient(to left, ${fadeOutColor}, transparent)`,
            pointerEvents: "none", zIndex: 10,
          }} />
        </>
      )}

      <div style={{
        display: "flex",
        flexDirection: isVertical ? "column" : "row",
        alignItems: "center",
        width: isVertical ? "100%" : "max-content",
        willChange: "transform",
        animation: measured > 0 ? `${animName} ${duration}s linear infinite` : "none",
        animationPlayState: paused ? "paused" : "running",
      }}>
        {/* PERBAIKAN: Gandakan jadi 4 copy (a,b,c,d) agar tidak putus di Monitor 4K/Web */}
        {["a", "b", "c", "d"].map((prefix, index) => renderCopy(prefix, index > 0))}
      </div>
    </div>
  );
});

LogoLoop.displayName = "LogoLoop";
export default LogoLoop;