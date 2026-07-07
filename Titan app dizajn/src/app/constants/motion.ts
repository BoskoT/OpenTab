// Apple-grade motion system
// Principles: Natural, calm, precise, effortless

export const MOTION = {
  // Easing curves - iOS-inspired
  ease: {
    // Primary easing - smooth and natural
    out: [0.16, 1, 0.3, 1] as const,
    // Quick exits
    in: [0.32, 0, 0.67, 0] as const,
    // Both
    inOut: [0.65, 0, 0.35, 1] as const,
    // Subtle spring feel
    spring: [0.32, 0.72, 0, 1] as const,
  },

  // Duration - measured, not rushed
  duration: {
    instant: 0.15,
    fast: 0.25,
    base: 0.35,
    slow: 0.5,
    slower: 0.65,
  },

  // Scale transforms - extremely subtle
  scale: {
    press: 0.97,
    lift: 1.0,
  },

  // Stagger - barely noticeable
  stagger: {
    minimal: 0.02,
    subtle: 0.04,
    base: 0.06,
  },

  // Spring configs
  spring: {
    gentle: {
      type: "spring" as const,
      stiffness: 300,
      damping: 30,
    },
    snappy: {
      type: "spring" as const,
      stiffness: 400,
      damping: 30,
    },
  },

  // Common transition presets
  preset: {
    fade: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
    },
    fadeUp: {
      initial: { opacity: 0, y: 12 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -12 },
    },
    fadeScale: {
      initial: { opacity: 0, scale: 0.96 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.96 },
    },
    slideUp: {
      initial: { y: "100%" },
      animate: { y: 0 },
      exit: { y: "100%" },
    },
    // Subtle left-to-right reveal - Apple-like
    fadeSlideRight: {
      initial: { opacity: 0, x: -16 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: 16 },
    },
  },
};