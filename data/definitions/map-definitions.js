// @ts-check
const mapSize = { width: 49, height: 45 };

/**
 * @typedef {boolean} Coordinate
 */

/**
 * @typedef {Coordinate[][]} PathGrid
 */

/**
 * @typedef {Object} MapPosition
 * @property {number} refX - The reference X coordinate for the map
 * @property {number} refY - The reference Y coordinate for the map
 * @property {number} x - The actual X coordinate of the map
 * @property {number} y - The actual Y coordinate of the map
 * @property {number} offsetY - Additional vertical pixel offset applied to the map
 */
/**
 * @typedef {Object} MapCoordinate
 * @property {number} x - X coordinate for building spawn
 * @property {number} y - Y coordinate for building spawn
 */

/**
 * @typedef {Object} GameMap
 * @property {{ width: number, height: number }} mapSize - The dimensions of the map (width and height)
 * @property {PathGrid} paths - 2D array where each [x][y] is a Coordinate (boolean) representing if a path exists
 * @property {MapPosition} mapPosition - The current position of the map with reference points and actual x, y coordinates
 * @property {MapCoordinate} playerStartPosition - Initial player position on this map
 * @property {MapCoordinate} [shipHotSpot] - The optional position of the ship's hot spot on the map
 * @property {Record<string, MapCoordinate>} [hordePositions] - Optional horde positions, keyed by horde identifier
 * @property {number[][]} uncoveredCoords - Runtime state: game coords that have been uncovered (fog removed)
 * @property {string[]} shownLocations - Runtime state: target location names that have been revealed on the map
 */

/**
 * @typedef {Object} Path
 * @property {number} x
 * @property {number} y
 */

/** @type {Record<string, GameMap>} */
export default {
  start: {
    mapSize: mapSize,
    /** @type {PathGrid} - create 2D array with map size for paths */
    paths: Array.from({ length: mapSize.width }, () => new Array(mapSize.height)),
    mapPosition: {
      refX: 12,
      refY: 33,
      x: 0,
      y: 0, // war -311
      offsetY: 0,
    },
    playerStartPosition: {
      x: 18,
      y: 44,
    },
    shipHotSpot: {
      x: 31,
      y: 8,
    },
    hordePositions: {
      'horde-1': { x: 18, y: 26 },
      'horde-2': { x: 35, y: 17 },
    },
    /** @type {number[][]} */
    uncoveredCoords: [],
    /** @type {string[]} */
    shownLocations: [],
  },
  tutorial: {
    mapSize: mapSize,
    /** @type {PathGrid} - create 2D array with map size for paths */
    paths: Array.from({ length: mapSize.width }, () => new Array(mapSize.height)),
    mapPosition: {
      refX: 12,
      refY: 33,
      x: 0,
      y: 0,
      offsetY: 5,
    },
    playerStartPosition: {
      x: 19,
      y: 37,
    },
    /** @type {number[][]} */
    uncoveredCoords: [],
    /** @type {string[]} */
    shownLocations: [],
  },
};
