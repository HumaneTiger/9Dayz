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

  /**
   * Creates a JSON-safe snapshot of every map visited in this run.
   * @returns {Record<string, Object>}
   */
  getMapWorldStatesSnapshot: function () {
    return Object.fromEntries(
      Object.entries(mapWorldStates).map(([mapKey, state]) => [
        mapKey,
        {
          map: {
            paths: state.map.paths,
            mapPosition: state.map.mapPosition,
            uncoveredCoords: state.map.uncoveredCoords,
            shownLocations: state.map.shownLocations,
          },
          objects: state.objects,
          objectIdsAt: state.objectIdsAt,
          zedCounter: state.zedCounter,
          initialized: state.initialized,
        },
      ])
    );
  },

  /**
   * Restores saved map states and activates the checkpoint's current map.
   * @param {Record<string, any>} savedMapStates
   * @param {string} mapKey
   * @param {number|undefined} savedNextObjectId
   * @returns {string}
   */
  restoreMapWorldStates: function (savedMapStates, mapKey, savedNextObjectId) {
    Object.keys(mapWorldStates).forEach(key => delete mapWorldStates[key]);

    Object.entries(savedMapStates ?? {}).forEach(([key, savedState]) => {
      if (!MapDefinitions[key] || !savedState?.map) return;

      const state = createMapWorldState(key);
      const savedMap = savedState.map;
      if (Array.isArray(savedMap.paths)) state.map.paths = savedMap.paths;
      if (savedMap.mapPosition) {
        state.map.mapPosition = { ...state.map.mapPosition, ...savedMap.mapPosition };
      }
      if (Array.isArray(savedMap.uncoveredCoords)) {
        state.map.uncoveredCoords = savedMap.uncoveredCoords;
      }
      if (Array.isArray(savedMap.shownLocations)) {
        state.map.shownLocations = savedMap.shownLocations;
      }
      if (Array.isArray(savedState.objects)) state.objects = savedState.objects;
      if (Array.isArray(savedState.objectIdsAt)) state.objectIdsAt = savedState.objectIdsAt;
      if (typeof savedState.zedCounter === 'number') state.zedCounter = savedState.zedCounter;
      state.initialized = savedState.initialized === true && Array.isArray(savedMap.paths);
      mapWorldStates[key] = state;
    });

    const restoredMapKey = MapDefinitions[mapKey] ? mapKey : 'start';
    getMapWorldState(restoredMapKey);
    activeMapKey = restoredMapKey;
    nextObjectId =
      typeof savedNextObjectId === 'number' && Number.isInteger(savedNextObjectId)
        ? savedNextObjectId
        : 0;
    return restoredMapKey;
  },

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
