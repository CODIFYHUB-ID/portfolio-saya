// src/components/ScrollVelocity/index.jsx
import { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
  useInView
} from "framer-motion";

const wrap = (min, max, v) => {
  const rangeSize = max - min;
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
};

function ParallaxText({ children, baseVelocity = 100 }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], {
    clamp: false
  });

  const x = useTransform(baseX, (v) => `${wrap(-20, -45, v)}%`);

  const directionFactor = useRef(1);
  // Perf: don't move the text while it is off screen.
  const rowRef = useRef(null);
  const inView = useInView(rowRef);
  useAnimationFrame((t, delta) => {
    if (!inView) return;
    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);

    if (velocityFactor.get() < 0) {
      directionFactor.current = -1;
    } else if (velocityFactor.get() > 0) {
      directionFactor.current = 1;
    }

    moveBy += directionFactor.current * moveBy * velocityFactor.get();

    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div ref={rowRef} className="parallax" style={{ overflow: 'hidden', letterSpacing: '-2px', lineHeight: 0.8, margin: 0, whiteSpace: 'nowrap', display: 'flex', flexWrap: 'nowrap' }}>
      <motion.div className="scroller" style={{ x, display: 'flex', whiteSpace: 'nowrap', flexWrap: 'nowrap', fontWeight: 600, textTransform: 'uppercase', fontSize: '64px' }}>
        <span style={{ display: 'block', marginRight: '30px' }}>{children} </span>
        <span style={{ display: 'block', marginRight: '30px' }}>{children} </span>
        <span style={{ display: 'block', marginRight: '30px' }}>{children} </span>
        <span style={{ display: 'block', marginRight: '30px' }}>{children} </span>
      </motion.div>
    </div>
  );
}

export default function ScrollVelocity({ texts = [], velocity = 5, className = "" }) {
  return (
    <section className={`w-full py-10 border-b border-white/5 bg-black overflow-hidden ${className}`}>
        {texts.map((text, index) => (
             <ParallaxText key={index} baseVelocity={index % 2 === 0 ? velocity : -velocity}>
                <span className="text-4xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-zinc-500/50 to-white/20 px-4">
                  {text} •
                </span>
             </ParallaxText>
        ))}
    </section>
  );
}