import { Suspense, useEffect, useRef, useState } from "react";

/**
 * Renders its children only once the placeholder gets close to the viewport.
 * Used for heavy sections (3D lanyard, Firebase chat) so their code and assets
 * are downloaded after the hero is on screen instead of before it.
 */
export default function LazyMount({ children, fallback = null, rootMargin = "400px", className = "" }) {
  const ref = useRef(null);
  // Old browsers without IntersectionObserver just render immediately.
  const [visible, setVisible] = useState(() => typeof window !== "undefined" && !("IntersectionObserver" in window));

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible, rootMargin]);

  return (
    <div ref={ref} className={className}>
      {visible ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
    </div>
  );
}
