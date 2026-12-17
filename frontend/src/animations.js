const ease = [0.22, 1, 0.36, 1];

export const heroItem = {
  hidden: { opacity: 0, y: 18 },
  visible: (order = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay: order * 0.11, ease }
  })
};

export const formItem = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease }
  }
};

export const pageTransition = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease }
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.25, ease: 'easeInOut' }
  }
};

export const errorTransition = {
  hidden: { opacity: 0, y: -6, height: 0 },
  visible: {
    opacity: 1,
    y: 0,
    height: 'auto',
    transition: { duration: 0.25, ease }
  },
  exit: {
    opacity: 0,
    y: -4,
    height: 0,
    transition: { duration: 0.18, ease: 'easeInOut' }
  }
};

export const checkTransition = {
  hidden: { pathLength: 0 },
  visible: {
    pathLength: 1,
    transition: { duration: 0.35, ease }
  }
};
