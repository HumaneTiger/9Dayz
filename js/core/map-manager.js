// @ts-check

/**
 * @import { GameMap, MapCoordinate, MapPosition } from '../../data/definitions/map-definitions.js'
 * @import { PathInstances as PathInstance } from '../../data/map/path-instances.js'
 * @import { ShipOverlayPosition } from '../../data/map/ship-instances.js'
 */

import {
  BuildingInstances,
  ZombieInstances,
  PathInstances,
  ShipInstances,
  PathUtils,
} from '../../data/index.js';
import { MapDefinitions } from '../../data/definitions/index.js';
import ObjectFactory from './object-factory.js';
import { GameState, EventManager, EVENTS } from './index.js';

/**
 * Initializes the map by setting up buildings, zombies, and paths based on imported JSON data.
 * Also modifies object properties based on the selected character's definition.
 */
export default {
  /** @type {GameMap} */
  currentMap: MapDefinitions['start'],
  /** @type {string} */
  currentMapKey: 'start',

  /**
   * Sets up the map based on the provided map key.
   * @param {string} key - The key of the map to set up.
   */
  setupMap: function (key) {
    /* Checklist:
    Map-Konfiguration und Runtime-Zustand:
    - Map auswählen und eine ungültige oder unvollständige Map-Konfiguration früh erkennen.
    - Map-Größe und Pfad-Grid initialisieren. Das Grid sollte beim Laden neu aufgebaut werden, damit zur Map gehörende und zur Ship-Bewegung hinzugefügte Paths nicht aus einem vorherigen Zustand übernommen werden.
    - Startposition der Karte/Viewport-Position setzen, einschließlich ihrer Referenzkoordinaten.
    - Fog-of-war-Zustand initialisieren: aufgedeckte Koordinaten, Canvas-Maske und interne Uncover-Matrix.
    - Angezeigte Locations initialisieren und Map-spezifische Location-Daten verfügbar machen.
    Weltinhalt:
    - Map-Instanzen für Gebäude und Zeds sowie die zugehörigen Paths anhand des Map-Namens einrichten.
    - Statische NPCs einschließlich Captain und deren Position einrichten.
    - Initiale Spielerposition aus der Map-Konfiguration setzen und die Spieleransicht/Viewport darauf ausrichten.
    - Companion-Startposition berücksichtigen, falls sie je Map variieren soll.
    - Ship-Hotspot und Ship-Position berücksichtigen. Der Hotspot muss zur sichtbaren Position des Schiffs auf dem Kartenbild passen.
    - Ship-Paths berücksichtigen: sowohl die normalen Map-Paths als auch die Path-Änderungen beim Betreten und Verlassen des Schiffs. Die Umschaltung selbst bleibt ein Laufzeitvorgang.
    Kartenansicht und Ebenen:
    - Map-spezifische Kartenbilder laden. Aktuell sind die Ebenen fest in index.html:480-497 eingebunden:
      - niedrige Ebene (map-low)
      - mittlere Ebene (map-middle)
      - hohe Ebene (map-high)
      - Fog-/Grid-Bild sowie breite Abdeckung sind immer gleich (map-cover-wide)
    - Ebenen gemeinsam wechseln, damit sie dieselbe Map, Skalierung und Koordinatenbasis verwenden.
    - Fog-Canvas und Cover zurücksetzen, Maße bleiben immer gleich
    - Map-Position und Transformation bleiben immer gleich.
    - Das Ship Artwork ist immer gleich. Das ship-overlay beim Entern ist davon getrennte UI.

    Ausgenommen sind wie besprochen Tiere und während des Spiels entstehende Gebäude. Die Tutorial-Sonderfälle gehören ebenfalls nicht in diese Liste.
    */
    this.setCurrentMap(key);
    this.setupAllBuildings();
    this.setupAllZeds();
    this.setupMapPaths();
    this.setupAllNpc();
    // this.setupShip(); dynamisch zur laufzeit beim Betreten/Verlassen des Schiffs
  },

  /**
   * Sets the current map based on the provided map key.
   * @param {string} key - The key of the map to set as current.
   */
  setCurrentMap: function (key) {
    this.currentMap = MapDefinitions[key];
    this.currentMapKey = key;
  },

  /**
   * Initializes the map with buildings
   * @returns {void}
   */
  setupAllBuildings: function () {
    // Setup all regular buildings from imported JSON
    // todo: provide building instances for current map (dynamic map loading)
    BuildingInstances[this.currentMapKey].forEach(entry => {
      ObjectFactory.setupBuilding(entry.x, entry.y, entry.buildings, entry.infested);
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
    const mapKey = this.getMapKey();
    pathInstance.vertical.forEach(path => {
      PathUtils.setupPathVer(mapKey, path.x, path.y1, path.y2, addPaths);
    });
    pathInstance.horizontal.forEach(path => {
      PathUtils.setupPathHor(mapKey, path.x1, path.x2, path.y, addPaths);
    });
    pathInstance.diagonalDown.forEach(path => {
      PathUtils.setupPathDiaDown(mapKey, path.x1, path.x2, path.y, addPaths);
    });
    pathInstance.diagonalUp.forEach(path => {
      PathUtils.setupPathDiaUp(mapKey, path.x1, path.x2, path.y, addPaths);
    });
    pathInstance.single.forEach(path => {
      if (addPaths) {
        PathUtils.setupPath(mapKey, path.x, path.y);
      } else {
        PathUtils.removePath(mapKey, path.x, path.y);
      }
    });
    pathInstance.remove.forEach(path => {
      if (addPaths) {
        PathUtils.removePath(mapKey, path.x, path.y);
      } else {
        PathUtils.setupPath(mapKey, path.x, path.y);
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
    this.setupPaths(ShipInstances[this.currentMapKey].departure.paths);
  },

  removeShip: function () {
    this.applyPaths(ShipInstances[this.currentMapKey].departure.paths, false);
  },

  /**
   * @returns {ShipOverlayPosition} - the ship overlay position for the current map
   */
  getShipOverlayPosition: function () {
    return ShipInstances[this.currentMapKey].departure.overlay;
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
   * @returns {MapCoordinate} - the current position of the map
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
