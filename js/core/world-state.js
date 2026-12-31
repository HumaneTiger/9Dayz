// @ts-check

/**
 * @import { GameMap } from '../../data/definitions/map-definitions.js'
 * @import { GameObject, ObjectIdList } from './object-state.js'
 */

import { MapDefinitions } from '../../data/definitions/index.js';

/**
 * @typedef {Object} MapWorldState
 * @property {string} mapKey
 * @property {GameMap} map
 * @property {GameObject[]} objects
 * @property {ObjectIdList[][]} objectIdsAt
 * @property {number} zedCounter
 * @property {boolean} initialized
 */

/** @type {Record<string, MapWorldState>} */
const mapWorldStates = Object.create(null);
let activeMapKey = 'start';
let nextObjectId = 0;

/**
 * Creates a new world state for the specified map.
 * @param {string} mapKey
 * @returns {MapWorldState}
 */

function createMapWorldState(mapKey) {
  const definition = MapDefinitions[mapKey];
  if (!definition) {
    throw new Error(`Unknown map: ${mapKey}`);
  }

  const { width, height } = definition.mapSize;
  /** @type {GameMap} */
  const map = {
    ...definition,
    mapSize: { ...definition.mapSize },
    paths: Array.from({ length: width }, () => new Array(height)),
    mapPosition: { ...definition.mapPosition },
    playerStartPosition: { ...definition.playerStartPosition },
    ...(definition.shipHotSpot ? { shipHotSpot: { ...definition.shipHotSpot } } : {}),
    uncoveredCoords: [],
    shownLocations: [],
  };

  return {
    mapKey,
    map,
    objects: [],
    objectIdsAt: Array.from({ length: width }, () => new Array(height)),
    zedCounter: 1,
    initialized: false,
  };
}

/**
 * Retrieves the world state for the specified map, creating it if it doesn't exist.
 * @param {string} mapKey
 * @returns {MapWorldState}
 */
function getMapWorldState(mapKey) {
  if (!mapWorldStates[mapKey]) {
    mapWorldStates[mapKey] = createMapWorldState(mapKey);
  }
  return mapWorldStates[mapKey];
}

export default {
  /**
   * Activates the specified map, creating its world state if it doesn't exist.
   * @param {string} mapKey
   * @returns {void}
   */
  activateMap: function (mapKey) {
    getMapWorldState(mapKey);
    activeMapKey = mapKey;
  },

  getActiveMapKey: function () {
    return activeMapKey;
  },

  getActiveMapWorldState: function () {
    return getMapWorldState(activeMapKey);
  },

  getMapWorldState,

  isActiveMapInitialized: function () {
    return getMapWorldState(activeMapKey).initialized;
  },

  markActiveMapInitialized: function () {
    getMapWorldState(activeMapKey).initialized = true;
  },

  getNextObjectId: function () {
    const id = nextObjectId;
    nextObjectId += 1;
    return id;
  },

  getNextObjectIdValue: function () {
    return nextObjectId;
  },

  /**
   * Sets the next object ID value, ensuring it is at least the specified value.
   * @param {number} value
   */
  setNextObjectIdValue: function (value) {
    nextObjectId = Math.max(nextObjectId, value);
  },
};
