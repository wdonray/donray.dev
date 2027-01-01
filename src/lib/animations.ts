// Motion is intentionally fast and subtle: short travel, quick easing, no
// compounding per-item delays. Content is never hidden by animation:
// every initial/hidden state keeps opacity 1 and only offsets transform,
// so print, no-JS, reduced-motion, and full-page screenshots taken
// before scrolling (IntersectionObserver never fired) still show all
// content. Reduced-motion is also handled globally via
// <MotionConfig reducedMotion="user">, which drops transforms.

const DURATION = 0.25;

export const containerVariants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

export const itemVariants = {
  hidden: { opacity: 1, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION } },
};

export const fadeInUp = {
  initial: { opacity: 1, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: DURATION },
};

export const fadeInUpWithDelay = (delay: number) => ({
  initial: { opacity: 1, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: DURATION, delay },
});

export const scaleIn = {
  initial: { opacity: 1, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: DURATION },
};

export const scaleInWithDelay = (delay: number) => ({
  initial: { opacity: 1, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: DURATION, delay },
});

export const slideInLeft = {
  initial: { opacity: 1, x: -8 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: DURATION },
};

export const slideInLeftWithDelay = (delay: number) => ({
  initial: { opacity: 1, x: -8 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: DURATION, delay },
});

export const imageScale = {
  initial: { opacity: 1, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: DURATION },
};
