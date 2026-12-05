import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";

// React Bits Animated Content mount animation, adapted for the studio.
// Copyright (c) 2026 David Haz. See docs/licenses/react-bits.txt.
export default function AnimatedContent({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        element,
        { y: 12, opacity: 0.75 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
    });
    return () => motion.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
