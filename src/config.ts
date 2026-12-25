/** Internal (retro) resolution. The browser scales this up with hard pixels. */
export const VIEW_W = 960;
export const VIEW_H = 540;
/** Battles show more ground than the menus, so a whole stronghold always fits on screen. */
export const ARENA_W = 1152;
export const ARENA_H = 648;
/** Screen y of the grass during a battle. */
export const GRASS = 552;
/** World space is in pixels with y pointing down and the grass at y = 0. */
export const GROUND_Y = 0;
/** Screen y of the grass behind the menus. */
export const HORIZON = 452;
/** World x where strongholds may start, and the biggest one that still fits on screen. */
export const FORT_X = 400;
export const FORT_W = 720;
export const FORT_H = 480;
/** Pixels per physics metre. */
export const PPM = 16;
export const GRAVITY = 20;
export const STEP = 1 / 60;

/** Engine axle, arm length and the point where a monster leaves the bucket. */
export const PIVOT = { x: 130, y: GROUND_Y - 34 };
export const ARM_LENGTH = 54;
export const RELEASE = { x: PIVOT.x + 6, y: PIVOT.y - ARM_LENGTH };

/** As far down and as far up as the launcher will aim. Down matters: it is how you throw hard at somebody close by. */
export const AIM_DOWN = 0.62;
export const AIM_UP = -1.5;

export const MIN_SPEED = 14;
export const MAX_SPEED = 47;
/** Drag distance (in game pixels) that gives full power. */
export const MAX_DRAG = 120;
