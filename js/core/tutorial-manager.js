// @ts-check
/**
 * @import { TutorialEvent, SpecialEvent } from '../../data/definitions/tutorial-definitions.js'
 */

import { LootUtils, TutorialDefinitions } from '../../data/index.js';
import ObjectFactory from './object-factory.js';
import Props from '../props.js';

/**
 * Tutorial-specific initializer for setting up the map and objects
 */

export default {
  /**
   * @returns {Record<string, TutorialEvent>}
   */
  getTutorialEvents: function () {
    return TutorialDefinitions.events;
  },

  /**
   * @returns {Record<string, SpecialEvent>}
   */
  getSpecialEvents: function () {
    return TutorialDefinitions.specialEvents;
  },

  /** Tutorial-specific map setup
   * Setting up buildings with specific loot
   * Tutorial-specific building state is configured explicitly via building options.
   * @returns {void}
   */
  setupTutorialMap: function () {
    ObjectFactory.setupBuilding(18, 37, ['log-cabine'], {
      locked: false,
      infested: false,
      additionalGameObjects: [],
      items: LootUtils.forceLootItemList(['drink-1', 'snack-1', 'axe']),
    });
    ObjectFactory.setupBuilding(27, 36, ['farm-house'], {
      locked: false,
      infested: false,
      additionalGameObjects: [],
      items: LootUtils.forceLootItemList(['captains-letter']),
    });
    ObjectFactory.setupBuilding(26, 36, ['car-1'], {
      locked: false,
    });
    ObjectFactory.setupBuilding(22, 40, ['tool-shed'], {
      locked: true,
      infested: false,
      hasKey: true,
      additionalGameObjects: [],
      items: LootUtils.forceLootItemList(['bone-hook', 'rope', 'straw-wheet'], 2),
    });
    ObjectFactory.setupBuilding(24, 39, ['small-tree'], {
      items: LootUtils.forceLootItemList(['stone']),
    });
    ObjectFactory.setZedAt(23, 32, 1, 6, 8);
    ObjectFactory.setZedAt(22, 32, 1, 2, 4);
  },

  setupAllEvents: function () {
    const events = this.getTutorialEvents();
    for (var event in events) {
      if (Props.getGameProp('tutorial') || events[event].showAlways) {
        const x = parseInt(event.split('-')[0]);
        const y = parseInt(event.split('-')[1]);
        Props.setEventAt(
          x,
          y,
          events[event].title,
          events[event].text,
          events[event].highlightObjects
        );
      }
    }
  },

  /**
   *
   * @param {string} eventId
   * @param {number} x
   * @param {number} y
   * @returns {number}
   */
  setupSpecialEvent: function (eventId, x, y) {
    const specialEvents = this.getSpecialEvents();
    if (!specialEvents[eventId]) {
      console.error('Special event not found:', eventId);
      return 0;
    }
    const currentObjectsIdCounter = Props.setEventAt(
      x,
      y,
      specialEvents[eventId].title,
      specialEvents[eventId].text,
      specialEvents[eventId].highlightObjects
    );
    return currentObjectsIdCounter;
  },
};
