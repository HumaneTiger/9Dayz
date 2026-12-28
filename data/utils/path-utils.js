// @ts-check
import { MapDefinitions } from '../definitions/index.js';

export default {
  /**
   * @param {string} mapKey
   * @param {number} x
   * @param {number} y
   */
  setupPath: function (mapKey, x, y) {
    MapDefinitions[mapKey].paths[x][y] = true;
  },

  /**
   * @param {string} mapKey
   * @param {number} x
   * @param {number} y1
   * @param {number} y2
   * @param {boolean} [exists=true]
   */
  setupPathVer: function (mapKey, x, y1, y2, exists = true) {
    for (var vert = y1; vert <= y2; vert += 1) {
      MapDefinitions[mapKey].paths[x][vert] = exists;
    }
  },

  /**
   * @param {string} mapKey
   * @param {number} x1
   * @param {number} x2
   * @param {number} y
   * @param {boolean} [exists=true]
   */
  setupPathHor: function (mapKey, x1, x2, y, exists = true) {
    for (var hor = x1; hor <= x2; hor += 1) {
      MapDefinitions[mapKey].paths[hor][y] = exists;
    }
  },

  /**
   * @param {string} mapKey
   * @param {number} x1
   * @param {number} x2
   * @param {number} y
   * @param {boolean} [exists=true]
   */
  setupPathDiaDown: function (mapKey, x1, x2, y, exists = true) {
    for (var dia = 0; dia <= x2 - x1; dia += 1) {
      MapDefinitions[mapKey].paths[x1 + dia][y + dia] = exists;
    }
  },

  /**
   * @param {string} mapKey
   * @param {number} x1
   * @param {number} x2
   * @param {number} y
   * @param {boolean} [exists=true]
   */
  setupPathDiaUp: function (mapKey, x1, x2, y, exists = true) {
    for (var dia = 0; dia <= x2 - x1; dia += 1) {
      MapDefinitions[mapKey].paths[x1 + dia][y - dia] = exists;
    }
  },

  /**
   * @param {string} mapKey
   * @param {number} x
   * @param {number} y
   */
  removePath: function (mapKey, x, y) {
    MapDefinitions[mapKey].paths[x][y] = false;
  },
};
