// @ts-check

/**
 * @import { GameMap, MapCoordinate, MapPosition } from '../../data/definitions/map-definitions.js'
 * @import { PathInstances as PathInstance } from '../../data/map/path-instances.js'
 * @import { ShipOverlayPosition } from '../../data/map/ship-instances.js'
 */

import {
  BuildingInstances,
  ZombieInstances,
  EventInstances,
  PathInstances,
  ShipInstances,
  PathUtils,
} from '../../data/index.js';
import ObjectFactory from './object-factory.js';
import WorldState from './world-state.js';
import { GameState, EventManager, EVENTS } from './index.js';

/**
 * Initializes the map by setting up buildings, zombies, and paths based on imported JSON data.
 * Also modifies object properties based on the selected character's definition.
 */
export default {
  get currentMap() {
    return WorldState.getActiveMapWorldState().map;
  },

  get currentMapKey() {
    return WorldState.getActiveMapKey();
  },

  /**
   * Sets the current map based on the provided map key.
   * @param {string} key - The key of the map to set as current.
   */
  setCurrentMap: function (key) {
    WorldState.activateMap(key);
  },

  isCurrentMapInitialized: function () {
    return WorldState.isActiveMapInitialized();
  },

  markCurrentMapInitialized: function () {
    WorldState.markActiveMapInitialized();
  },

  /**
   * Initializes the map with buildings
   * @returns {void}
   */
  setupAllBuildings: function () {
    // Setup all regular buildings from imported JSON
    // todo: provide building instances for current map (dynamic map loading)
    BuildingInstances[this.currentMapKey].forEach(entry => {
      ObjectFactory.setupBuilding(
        entry.x,
        entry.y,
        entry.buildings,
        entry.infested === undefined ? {} : { infested: entry.infested }
      );
    });
  },

  /**
   * Initializes the map with zombies
   * @returns {void}
   */
  setupAllZeds: function () {
    // Setup all zombies from imported JSON
    // todo: provide zombie instances for current map (dynamic map loading)
    ZombieInstances[this.currentMapKey].forEach(entry => {
      ObjectFactory.setZedAt(entry.x, entry.y, entry.amount);
    });
  },

  /**
   * Initializes the map with NPCs
   * @returns {void}
   */
  setupAllNpc: function () {
    // Setup all NPCs
    // for now this is only the captain
    ObjectFactory.spawnNpc('the-captain', 32, 6);
  },

  /** Initializes the coordinate events configured for the active map. */
  setupMapEvents: function () {
    EventInstances[this.currentMapKey].forEach(event => {
      ObjectFactory.setEventAt(event.x, event.y, event.title, event.text, event.highlightObjects);
    });
  },

  /**
   * Sets up paths based on the provided path instance.
   * @param {PathInstance} pathInstance - The path instance containing path coordinates.
   */

  setupPaths: function (pathInstance) {
    this.applyPaths(pathInstance, true);
  },

  /**
   * Applies or reverses a path configuration.
   * @param {PathInstance} pathInstance
   * @param {boolean} addPaths
   */
  applyPaths: function (pathInstance, addPaths) {
    const map = this.currentMap;
    pathInstance.vertical.forEach(path => {
      PathUtils.setupPathVer(map, path.x, path.y1, path.y2, addPaths);
    });
    pathInstance.horizontal.forEach(path => {
      PathUtils.setupPathHor(map, path.x1, path.x2, path.y, addPaths);
    });
    pathInstance.diagonalDown.forEach(path => {
      PathUtils.setupPathDiaDown(map, path.x1, path.x2, path.y, addPaths);
    });
    pathInstance.diagonalUp.forEach(path => {
      PathUtils.setupPathDiaUp(map, path.x1, path.x2, path.y, addPaths);
    });
    pathInstance.single.forEach(path => {
      if (addPaths) {
        PathUtils.setupPath(map, path.x, path.y);
      } else {
        PathUtils.removePath(map, path.x, path.y);
      }
    });
    pathInstance.remove.forEach(path => {
      if (addPaths) {
        PathUtils.removePath(map, path.x, path.y);
      } else {
        PathUtils.setupPath(map, path.x, path.y);
      }
    });
  },

  /**
   * Initializes the map with paths
   * @returns {void}
   */
  setupMapPaths: function () {
    this.setupPaths(PathInstances[this.currentMapKey]);
  },

  setupShip: function () {
    const departure = ShipInstances[this.currentMapKey].departure;
    if (departure) {
      this.setupPaths(departure.paths);
    }
  },

  removeShip: function () {
    const departure = ShipInstances[this.currentMapKey].departure;
    if (departure) {
      this.applyPaths(departure.paths, false);
    }
  },

  /**
   * @returns {ShipOverlayPosition|null} - the ship overlay position, if the current map has a departing ship
   */
  getShipOverlayPosition: function () {
    return ShipInstances[this.currentMapKey].departure?.overlay ?? null;
  },

  /**
   * @returns {string} - the key of the current map
   */
  getMapKey: function () {
    return this.currentMapKey;
  },

  /**
   * @returns {GameMap['paths']} - the 2D array representing the map's paths
   */
  getAllPaths: function () {
    return this.currentMap.paths;
  },

  /**
   * @returns {MapPosition} - the current position of the map
   */
  getMapPosition: function () {
    return this.currentMap.mapPosition;
  },

  /**
   * @returns {MapCoordinate | undefined} - the ship hot spot, if this map has one
   */
  getShipHotSpot: function () {
    return this.currentMap.shipHotSpot;
  },

  /**
   *
   * @param {number} x - The new X coordinate for the map
   */
  setPositionX: function (x) {
    this.currentMap.mapPosition.x = x;
  },

  /**
   *
   * @param {number} y - The new Y coordinate for the map
   */
  setPositionY: function (y) {
    this.currentMap.mapPosition.y = y;
  },

  /**
   * Checks if the player is entering or leaving the ship hotspot and updates onBoard state.
   * @param {{ x: number, y: number }} position
   */
  updateBoardingState: function (position) {
    const shipHotSpot = this.getShipHotSpot();
    if (!shipHotSpot) return;

    if (position.x === shipHotSpot.x && position.y === shipHotSpot.y) {
      if (!GameState.getGameProp('onBoard')) {
        GameState.setGameProp('onBoard', true);
        EventManager.emit(EVENTS.PLAYER_BOARDED_SHIP);
      } else {
        GameState.setGameProp('onBoard', false);
        EventManager.emit(EVENTS.PLAYER_LEFT_SHIP);
      }
    }
  },
};
