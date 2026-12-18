/**
 * The hero's ASCII ring, shared with the swarm so the ring's characters can fly into the sections below.
 * The hero writes the geometry every frame it draws; the swarm reads it and sets `claim` while it holds them.
 */
export const ring = {
  /** the hero drew the ring on its last frame */
  live: false,
  /** centre and radii, viewport px */
  gx: 0,
  gy: 0,
  rx: 0,
  ry: 0,
  /** how visible the ring was (0 to 1) */
  on: 0,
  /** performance.now() / 1000 of the last write */
  t: 0,
  /** 0 to 1: how much of the ring the swarm has taken over (the hero fades its ring by this) */
  claim: 0,
};

/** Half-width of the ring band, px (the prototype's 44). */
export const RING_BAND = 44;

export const ringFresh = (now: number) => ring.live && ring.on > 0.05 && now - ring.t < 0.25;
