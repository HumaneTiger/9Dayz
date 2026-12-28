// @ts-check

import Map from './map.js';
import Player from './player.js';
import MapManager from './core/map-manager.js';

/** Coordinates world-state setup with its map presentation. */
export default {
  /**
   * Sets up a fresh map and its initial world objects.
   * @param {string} mapKey
   */
  setupMap: function (mapKey) {
    MapManager.setCurrentMap(mapKey);
    const playerStartPosition = MapManager.currentMap.playerStartPosition;
    Player.setPlayerPosition(playerStartPosition.x, playerStartPosition.y);
    Map.setMapImages(mapKey);
    MapManager.setupMapPaths();
    MapManager.setupAllBuildings();
    MapManager.setupAllZeds();
    MapManager.setupAllNpc();
    Map.updateMapPosition();
  },
};
