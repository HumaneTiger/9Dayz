// @ts-check

import Map from './map.js';
import Player from './player.js';
import Cards from './cards.js';
import MapManager from './core/map-manager.js';

/** Coordinates world-state setup with its map presentation. */
export default {
  /**
   * Sets up a fresh map and its initial world objects.
   * @param {string} mapKey
   */
  setupMap: function (mapKey) {
    if (MapManager.currentMapKey !== mapKey) {
      Map.clearMapView();
      Cards.clearCardDeck();
    }
    MapManager.setCurrentMap(mapKey);
    Map.setMapImages(mapKey);

    if (!MapManager.isCurrentMapInitialized()) {
      const playerStartPosition = MapManager.currentMap.playerStartPosition;
      Player.setPlayerPosition(playerStartPosition.x, playerStartPosition.y);
      MapManager.setupMapPaths();
      MapManager.setupAllBuildings();
      MapManager.setupAllZeds();
      MapManager.setupAllNpc();
      MapManager.setupMapEvents();
      MapManager.markCurrentMapInitialized();
    }

    Map.updateMapPosition();
  },
};
