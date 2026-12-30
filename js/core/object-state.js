// @ts-check

/**
 * @import { GameAction } from '../../data/definitions/actions-definitions.js'
 */

/**
 * @typedef {Object} LootItem
 * @property {string} name
 * @property {number} amount
 * @export
 */

/**
 * @typedef {Array<LootItem>} LootItemList
 * @export
 */

/**
 * @typedef {'building' | 'animal' | 'zombie' | 'event' | 'weapon' | 'npc'} ObjectGroup
 * @export
 */

/**
 * @typedef {'house' | 'car' | 'farm' | 'tree' | 'church' | 'signpost' | 'place' | 'train' | 'shop' | 'industrial' | 'water' | 'container' | 'collectable' | 'camping' | 'corpse' | 'rat' | 'bee'} ObjectType
 * @export
 */

/**
 * @typedef {'rat' | 'bee'} CreatureType
 * @export
 */

/**
 * @typedef {Object} CreatureObject
 * @property {number} x
 * @property {number} y
 * @property {string} name
 * @property {CreatureType} type
 * @property {LootItemList} items
 * @property {number} attack
 * @property {number} defense
 * @property {boolean} dead
 * @export
 */

/**
 * @typedef {Object} AdditionalGameObject
 * @property {number} x
 * @property {number} y
 * @property {string} name
 * @property {ObjectGroup} group
 * @property {BuildingOptions} [buildingOptions]
 * @property {LootItemList} [items]
 * @property {boolean} [dead]
 * @export
 */

/**
 * @typedef {Object} GameObject
 * @property {boolean} active
 * @property {Array<GameAction>} actions
 * @property {Array<AdditionalGameObject>} [additionalGameObjects]
 * @property {number|undefined} [attack]
 * @property {number|undefined} [defense]
 * @property {number|undefined} [durability]
 * @property {boolean|undefined} [dead]
 * @property {boolean} disabled
 * @property {boolean} discovered
 * @property {number|null} distance
 * @property {Array<CreatureObject>} [enemies]
 * @property {boolean} fighting
 * @property {ObjectGroup} [group]
 * @property {boolean} hasKey
 * @property {number|undefined} [health]
 * @property {boolean} infested
 * @property {boolean} inreach
 * @property {Array<LootItem>} items
 * @property {boolean|undefined} [locked]
 * @property {boolean} looted
 * @property {boolean|undefined} [luringSuccessful]
 * @property {number|undefined} [maxHealth]
 * @property {string} [name]
 * @property {boolean} [preview]
 * @property {boolean} [felled]
 * @property {boolean} removed
 * @property {boolean} [ready]
 * @property {boolean} [stationary]
 * @property {boolean} [onBoardOnly]
 * @property {string} text
 * @property {string} title
 * @property {ObjectType} [type]
 * @property {number} [x]
 * @property {number} [y]
 * @property {boolean} [zednearby]
 * @property {string} [highlightObjects]
 * @export
 */

/**
 * Building object overrides. Position and building identity are controlled by setupBuilding arguments.
 * @typedef {Partial<Omit<GameObject, 'x' | 'y' | 'name' | 'type' | 'group'>>} BuildingOptions
 * @export
 */

import WorldState from './world-state.js';

/**
 * @typedef {number[]} ObjectIdList
 * @export
 */

export default {
  /**
   * @param {Partial<GameObject>} [overrides={}]
   * @returns {GameObject}
   */
  createGameObject: function (overrides = {}) {
    return {
      x: undefined,
      y: undefined,
      name: undefined,
      title: '',
      type: undefined,
      group: undefined,
      text: '',
      actions: [],
      items: [],
      locked: undefined,
      hasKey: false,
      looted: false,
      infested: false,
      zednearby: false,
      active: true,
      inreach: false,
      discovered: false,
      distance: null,
      preview: undefined,
      felled: false,
      attack: undefined,
      defense: undefined,
      dead: undefined,
      luringSuccessful: undefined,
      fighting: false,
      health: undefined,
      maxHealth: undefined,
      disabled: false,
      removed: false,
      highlightObjects: undefined,
      onBoardOnly: undefined,
      ready: undefined,
      stationary: undefined,
      ...overrides,
    };
  },

  /**
   * @param {number} x
   * @param {number} y
   * @returns {ObjectIdList|undefined}
   */
  getObjectIdsAt: function (x, y) {
    const objectIdsAt = WorldState.getActiveMapWorldState().objectIdsAt;
    if (objectIdsAt[x]) {
      return objectIdsAt[x][y];
    }
    return undefined;
  },

  /**
   * @param {number} x
   * @param {number} y
   * @param {string} name
   * @returns {GameObject|undefined}
   */
  getObjectByNameAt: function (x, y, name) {
    const objectIds = this.getObjectIdsAt(x, y);
    if (!objectIds) return undefined;
    const filteredObjectId = objectIds.find(objectId => this.getObject(objectId).name === name);
    return filteredObjectId !== undefined ? this.getObject(filteredObjectId) : undefined;
  },

  /**
   * @param {number} x
   * @param {number} y
   * @returns {GameObject[]}
   */
  getStationaryObjectsAt: function (x, y) {
    const objectIds = this.getObjectIdsAt(x, y);
    if (!objectIds) return [];
    const stationaryObjects = objectIds
      .map(objectId => this.getObject(objectId))
      .filter(object => object.stationary);
    return stationaryObjects;
  },

  /**
   * Removes an object ID from the specified coordinates
   * @param {number} x
   * @param {number} y
   * @param {number} id
   */
  removeObjectIdAt: function (x, y, id) {
    const objectIdsAt = WorldState.getActiveMapWorldState().objectIdsAt;
    if (objectIdsAt[x] && objectIdsAt[x][y]) {
      const index = objectIdsAt[x][y].indexOf(id);
      if (index > -1) {
        objectIdsAt[x][y].splice(index, 1);
      }
    }
  },

  /**
   * @param {number} x
   * @param {number} y
   * @returns {GameObject[]}
   */
  getObjectsAt: function (x, y) {
    /** @type {GameObject[]} */
    let allObjectsAt = [];
    this.getObjectIdsAt(x, y)?.forEach(id => {
      allObjectsAt.push(this.getObject(id));
    });
    return allObjectsAt;
  },

  /**
   * Finds all objects in the 8 surrounding tiles + current tile and returns their ids
   * @param {number} x
   * @param {number} y
   * @returns {number[]}
   */
  findAllObjectsNearby: function (x, y) {
    /** @type {number[]} */
    let allFoundObjectIds = [];

    let ids = this.getObjectIdsAt(x, y);
    if (ids) allFoundObjectIds = allFoundObjectIds.concat(ids);

    ids = this.getObjectIdsAt(x, y - 1);
    if (ids) allFoundObjectIds = allFoundObjectIds.concat(ids);

    ids = this.getObjectIdsAt(x + 1, y - 1);
    if (ids) allFoundObjectIds = allFoundObjectIds.concat(ids);

    ids = this.getObjectIdsAt(x + 1, y);
    if (ids) allFoundObjectIds = allFoundObjectIds.concat(ids);

    ids = this.getObjectIdsAt(x + 1, y + 1);
    if (ids) allFoundObjectIds = allFoundObjectIds.concat(ids);

    ids = this.getObjectIdsAt(x, y + 1);
    if (ids) allFoundObjectIds = allFoundObjectIds.concat(ids);

    ids = this.getObjectIdsAt(x - 1, y + 1);
    if (ids) allFoundObjectIds = allFoundObjectIds.concat(ids);

    ids = this.getObjectIdsAt(x - 1, y);
    if (ids) allFoundObjectIds = allFoundObjectIds.concat(ids);

    ids = this.getObjectIdsAt(x - 1, y - 1);
    if (ids) allFoundObjectIds = allFoundObjectIds.concat(ids);

    return allFoundObjectIds;
  },

  /**
   * Finds all zombies in the 8 surrounding tiles + current tile and returns their ids
   * @param {number} x
   * @param {number} y
   * @returns {number[]}
   */
  findAllZedsNearObject: function (x, y) {
    const allFoundObjectIds = this.findAllObjectsNearby(x, y);
    const zedsOnly = allFoundObjectIds.filter(
      singleObject =>
        this.getObject(singleObject).group === 'zombie' &&
        !(this.getObject(singleObject).dead ?? false)
    );
    return zedsOnly;
  },

  /**
   * @param {number} x
   * @param {number} y
   * @returns {number}
   */
  addObjectIdAt: function (x, y) {
    const worldState = WorldState.getActiveMapWorldState();
    const id = WorldState.getNextObjectId();
    const objectIdsAt = worldState.objectIdsAt;
    if (!objectIdsAt[x]) {
      objectIdsAt[x] = [];
    }
    if (!objectIdsAt[x][y]) {
      objectIdsAt[x][y] = [];
    }
    objectIdsAt[x][y].push(id);
    return id;
  },

  /**
   * @param {number} id
   * @returns {GameObject}
   */
  getObject: function (id) {
    return WorldState.getActiveMapWorldState().objects[id];
  },

  /**
   * @param {number} id
   * @param {GameObject} data
   * @returns {void}
   */
  setObject: function (id, data) {
    WorldState.getActiveMapWorldState().objects[id] = data;
  },

  /**
   * @returns {GameObject[]}
   */
  getAllObjects: function () {
    return WorldState.getActiveMapWorldState().objects;
  },

  /**
   * @param {GameObject[]} newObjects
   * @returns {void}
   */
  setAllObjects: function (newObjects) {
    /** @type {GameObject[]} */
    const restoredObjects = [];
    newObjects.forEach((object, id) => {
      if (object !== null && object !== undefined) {
        restoredObjects[id] = object;
      }
    });
    WorldState.getActiveMapWorldState().objects = restoredObjects;
  },

  /**
   * @returns {ObjectIdList[][]}
   */
  getAllObjectIdsAt: function () {
    return WorldState.getActiveMapWorldState().objectIdsAt;
  },

  /**
   * @param {ObjectIdList[][]} newObjectIdsAt
   * @returns {void}
   */
  setAllObjectIdsAt: function (newObjectIdsAt) {
    WorldState.getActiveMapWorldState().objectIdsAt = newObjectIdsAt;
  },

  /**
   * @returns {number}
   */
  getObjectsIdCounter: function () {
    return WorldState.getNextObjectIdValue();
  },

  /**
   * @param {number} value
   * @returns {void}
   */
  setObjectsIdCounter: function (value) {
    WorldState.setNextObjectIdValue(value);
  },

  /**
   * @returns {number}
   */
  getZedCounter: function () {
    return WorldState.getActiveMapWorldState().zedCounter;
  },

  /**
   * @param {number} value
   * @returns {void}
   */
  setZedCounter: function (value) {
    WorldState.getActiveMapWorldState().zedCounter = value;
  },
};
