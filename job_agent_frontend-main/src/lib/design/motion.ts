import type { Variants, Transition } from "framer-motion";

/** Motion that respects the user's reduced-motion preference. */
const reduceMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const baseTransition: Transition = {
  duration: 0.24,
  ease: [0.2, 0.8, 0.2, 1],
};

export const fade: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: baseTransition },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

export const rise: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: baseTransition },
  exit: { opacity: 0, y: 4, transition: { duration: 0.12 } },
};

export const slideInRight: Variants = {
  initial: { x: "100%" },
  animate: { x: 0, transition: { ...baseTransition, duration: 0.32 } },
  exit: { x: "100%", transition: { duration: 0.2, ease: "easeIn" } },
};

export const pop: Variants = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: baseTransition },
  exit: { opacity: 0, scale: 0.98, transition: { duration: 0.12 } },
};

/** Parent that staggers children with `rise`. */
export const stagger = (delay = 0.04): Variants => ({
  initial: {},
  animate: {
    transition: {
      staggerChildren: reduceMotion ? 0 : delay,
      delayChildren: reduceMotion ? 0 : 0.04,
    },
  },
});

export const noMotion = reduceMotion;