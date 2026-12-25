/** Internal (retro) resolution. The browser scales this up with hard pixels. */
export const VIEW_W = 960;
export const VIEW_H = 540;
/** World space is in pixels with y pointing down and the grass at y = 0. */
export const GROUND_Y = 0;
/** Screen y of the grass when the camera is at rest. */
export const HORIZON = 452;
/** World x of a fortress's left edge. Blueprints start at x = 0 there. */
export const FORT_X = 620;
/** Pixels per physics metre. */
export const PPM = 16;
export const GRAVITY = 20;
export const STEP = 1 / 60;

/** Engine axle, arm length and the point where a monster leaves the bucket. */
export const PIVOT = { x: 130, y: GROUND_Y - 34 };
export const ARM_LENGTH = 54;
export const RELEASE = { x: PIVOT.x + 6, y: PIVOT.y - ARM_LENGTH };

export const MIN_SPEED = 14;
export const MAX_SPEED = 47;
/** Drag distance (in game pixels) that gives full power. */
export const MAX_DRAG = 120;
