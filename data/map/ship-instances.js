/**
 * @import { PathInstances as PathInstance } from './path-instances.js'
 */

/**
 * @typedef {Object} ShipOverlayPosition
 * @property {number} left
 * @property {number} top
 * @export
 */

/**
 * @typedef {Object} ShipStateInstance
 * @property {ShipOverlayPosition} overlay
 * @property {PathInstance} paths
 * @export
 */

/**
 * @typedef {Object} ShipPathInstance
 * @property {ShipStateInstance|null} arrival - Optional paths and overlay position for an arriving ship
 * @property {ShipStateInstance} departure - Paths and overlay position for the departing ship
 * @export
 */

/** @type {Record<string, ShipPathInstance>} */
export default {
  start: {
    arrival: null, // start map has no arrival path
    departure: {
      overlay: {
        left: 1119,
        top: -516,
      },
      paths: {
        vertical: [],
        horizontal: [
          { x1: 30, x2: 33, y: 7 },
          { x1: 30, x2: 33, y: 5 },
        ],
        diagonalDown: [],
        diagonalUp: [],
        single: [{ x: 30, y: 6 }],
        remove: [{ x: 29, y: 8 }],
      },
    },
  },
};
