// What a rank's insignia is made of. The renderer (Insignia.tsx) draws our own
// vector version from this spec; no official artwork is copied.

export type { Service } from '../../shared/nations'

/** Lace stripe widths: normal, thin, broad. Listed bottom to top. */
export type Lace = 'n' | 't' | 'b'

export type InsigniaSpec =
  | { kind: 'blank' }
  /** Army officers: Bath-star pips, crown, crossed sword and baton. */
  | { kind: 'army-officer'; pips: number; crown: boolean; swordBaton: boolean }
  /** Army Officer Cadet: a white band across the slide. */
  | { kind: 'army-cadet' }
  /** Chevrons (army boards gold, air boards white), with a crown or (RAF Chief Technician) a four-bladed propeller above. */
  | { kind: 'chevrons'; count: number; crown?: boolean; propeller?: boolean }
  /** A crown on its own (Army WO2), in a laurel wreath for the UK's naval WO2s. */
  | { kind: 'crown'; wreath?: boolean }
  /** The Royal Arms (UK warrant officers). Drawn in low detail (RoyalArms). */
  | { kind: 'royal-arms' }
  /** RAF aircraftmen: a propeller of two or three blades, ringed for the technician. */
  | { kind: 'propeller'; blades: 2 | 3; ring?: boolean }
  /** Commonwealth Coat of Arms (warrant officers), wreathed for the senior appointments. Drawn in low detail (CoatOfArms). */
  | { kind: 'arms'; wreath: boolean }
  /** Navy Able Seaman: figure-of-eight knot. */
  | { kind: 'knot' }
  /** Navy Leading Seaman: fouled anchor. */
  | { kind: 'anchor' }
  /** Navy Petty Officer: crossed anchors under a crown. */
  | { kind: 'crossed-anchors' }
  /** Navy Chief Petty Officer: anchor in a wreath under a crown. */
  | { kind: 'anchor-wreath' }
  /** Navy officers below Commodore: gold lace with the executive curl. */
  /**
   * acting: an A above the stripes. Not worn on the real board: the game's own
   * mark so the Acting Sub Lieutenant can be told from the Sub Lieutenant
   * (Harry, 20261206).
   */
  | { kind: 'navy-lace'; stripes: Lace[]; acting?: boolean }
  /** Navy flag officers' gold shoulder boards. */
  | { kind: 'navy-board'; emblem: 'anchor' | 'sword-baton'; stars: number }
  /** Navy Midshipman: white patch with a button. */
  | { kind: 'navy-midshipman' }
  /** RAAF officers: black lace with a light-blue centre line. */
  | { kind: 'raaf-lace'; stripes: Lace[] }
  /** RAAF Officer Cadet: white tab with a button. */
  | { kind: 'raaf-cadet' }
