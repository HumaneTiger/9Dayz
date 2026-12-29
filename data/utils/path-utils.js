// @ts-check

/** @import { GameMap } from '../definitions/map-definitions.js' */

export default {
  /**
   * @param {GameMap} map
   * @param {number} x
   * @param {number} y
   */
  setupPath: function (map, x, y) {
    map.paths[x][y] = true;
  },

  /**
   * @param {GameMap} map
   * @param {number} x
   * @param {number} y1
   * @param {number} y2
   * @param {boolean} [exists=true]
   */
  setupPathVer: function (map, x, y1, y2, exists = true) {
    for (var vert = y1; vert <= y2; vert += 1) {
      map.paths[x][vert] = exists;
    }
  },

  /**
   * @param {GameMap} map
   * @param {number} x1
   * @param {number} x2
   * @param {number} y
   * @param {boolean} [exists=true]
   */
  setupPathHor: function (map, x1, x2, y, exists = true) {
    for (var hor = x1; hor <= x2; hor += 1) {
      map.paths[hor][y] = exists;
    }
  },

  /**
   * @param {GameMap} map
   * @param {number} x1
   * @param {number} x2
   * @param {number} y
   * @param {boolean} [exists=true]
   */
  setupPathDiaDown: function (map, x1, x2, y, exists = true) {
    for (var dia = 0; dia <= x2 - x1; dia += 1) {
      map.paths[x1 + dia][y + dia] = exists;
    }
  },

  /**
   * @param {GameMap} map
   * @param {number} x1
   * @param {number} x2
   * @param {number} y
   * @param {boolean} [exists=true]
   */
  setupPathDiaUp: function (map, x1, x2, y, exists = true) {
    for (var dia = 0; dia <= x2 - x1; dia += 1) {
      map.paths[x1 + dia][y - dia] = exists;
    }
  },

  /**
   * @param {GameMap} map
   * @param {number} x
   * @param {number} y
   */
  removePath: function (map, x, y) {
    map.paths[x][y] = false;
  },
};
