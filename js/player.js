import {
  EventManager,
  EVENTS,
  GameState,
  PlayerManager,
  ObjectState,
  CharacterManager,
  MapManager,
} from './core/index.js';
import Cards from './cards.js';
import Map from './map.js';
import Ui from './ui.js';
import Viewport from './viewport.js';

const playerPosition = GameState.getGameProp('playerPosition');

let player = document.getElementById('player');
const MAP_FOLLOW_MIN_X = 12;
const MAP_FOLLOW_MAX_X = 29;
const MAP_FOLLOW_MIN_Y = 20;
const MAP_FOLLOW_MAX_Y = 40;
const PLAYER_SCREEN_LEFT_X = 550;
const PLAYER_SCREEN_RIGHT_X = 1304;
const PLAYER_SCREEN_OFFSET_X = 17;
const PLAYER_SCREEN_BASELINE_Y = 885;
const MAP_ZOOM_THRESHOLD_Y = 16;
const MAP_ZOOM_SCALE = 1.1;
const MAP_UNCOVER_INTERVAL_TILES = 4;

export default {
  init: function () {
    EventManager.on(EVENTS.PLAYER_MOVE_TO, ({ x, y }) => {
      this.movePlayerTo(x, y);
    });
    EventManager.on(EVENTS.PLAYER_UPDATE, ({ noPenalty }) => {
      this.updatePlayer(noPenalty);
    });
    PlayerManager.changePlayerProp('health', 0); // trigger initial UI update
    PlayerManager.changePlayerProp('food', 0);
    PlayerManager.changePlayerProp('thirst', 0);
    PlayerManager.changePlayerProp('energy', 0);
    this.initPlayer();
    this.initMovement();
  },

  checkForDamage: function () {
    this.updateDamageOverlay(PlayerManager.getProp('health'));
  },

  checkForDeath: function (secondWind) {
    return PlayerManager.checkForDeath(secondWind);
  },

  initPlayer: function () {
    Ui.showUI();
    this.movePlayerTo(playerPosition.x, playerPosition.y);
    Map.mapUncoverAt(playerPosition.x, playerPosition.y);
    window.setTimeout(() => {
      Cards.enableActions();
    }, 0);
  },

  updatePlayer: function (noPenalty) {
    Ui.showUI();
    this.movePlayerTo(playerPosition.x, playerPosition.y);
    MapManager.updateBoardingState(playerPosition);
    EventManager.emit(EVENTS.NEW_OBJECTS_ADDED, {
      objectIds: ObjectState.findAllObjectsNearby(playerPosition.x, playerPosition.y),
    });
    EventManager.emit(EVENTS.PLAYER_ENTERED_TILE, { x: playerPosition.x, y: playerPosition.y });
    CharacterManager.applyMovementAndHealthCosts(noPenalty);
  },

  movePlayerTo: function (x, y) {
    const mapTileSizePx = GameState.getGameProp('mapTileSize');
    /* handle horizontal position */
    let cameraX = 0;
    if (x <= MAP_FOLLOW_MIN_X) {
      cameraX = MAP_FOLLOW_MIN_X - x;
      player.style.left = `${PLAYER_SCREEN_LEFT_X}px`;
    } else if (x >= MAP_FOLLOW_MAX_X) {
      cameraX = MAP_FOLLOW_MAX_X - x;
      player.style.left = `${PLAYER_SCREEN_RIGHT_X}px`;
    } else {
      player.style.left = `${Math.round(x * mapTileSizePx + PLAYER_SCREEN_OFFSET_X)}px`;
    }
    Map.moveMapXTo(cameraX);
    /* handle vertical position */
    if (y < MAP_FOLLOW_MIN_Y) {
      player.style.top = `${PLAYER_SCREEN_BASELINE_Y - Math.round((MAP_FOLLOW_MIN_Y - y) * mapTileSizePx)}px`;
    } else if (y > MAP_FOLLOW_MAX_Y) {
      player.style.top = `${PLAYER_SCREEN_BASELINE_Y + Math.round((y - MAP_FOLLOW_MAX_Y) * mapTileSizePx)}px`;
    } else {
      player.style.top = `${PLAYER_SCREEN_BASELINE_Y}px`;
    }
    if (y < MAP_ZOOM_THRESHOLD_Y) {
      Viewport.zoomMap(0, MAP_ZOOM_SCALE);
    } else {
      Viewport.resetZoom();
    }
    const cameraY = Math.max(MAP_FOLLOW_MIN_Y, Math.min(MAP_FOLLOW_MAX_Y, y));
    Map.moveMapYTo(cameraY);
    /* uncover map at player position */
    if (x % MAP_UNCOVER_INTERVAL_TILES === 0 || y % MAP_UNCOVER_INTERVAL_TILES === 0) {
      Map.mapUncoverAt(x, y);
    }
    /* update player hint position */
    document.getElementById('player-hint').style.left = player.style.left;
    document.getElementById('player-hint').style.top = player.style.top;
  },

  lockMovement: function (moveable) {
    return PlayerManager.lockMovement(moveable);
  },

  initMovement: function () {
    document.body.addEventListener('keydown', this.handleKeydown.bind(this));
    document
      .getElementById('touchcontrols')
      .addEventListener('pointerdown', this.handlePointerdown.bind(this));
  },

  handleKeydown: function (ev) {
    const allPaths = MapManager.getAllPaths();
    const posXBefore = playerPosition.x,
      posYBefore = playerPosition.y;

    if (
      !GameState.getGameProp('isWalking') &&
      !GameState.getGameProp('isMoveLocked') &&
      !GameState.getGameProp('gamePaused')
    ) {
      if (ev.key && (ev.key.toLowerCase() === 'w' || ev.key === 'ArrowUp')) {
        ev.preventDefault();
        if (allPaths[playerPosition.x][playerPosition.y - 1]) {
          playerPosition.y -= 1;
        } else if (
          allPaths[playerPosition.x - 1][playerPosition.y - 1] &&
          !allPaths[playerPosition.x - 1][playerPosition.y]
        ) {
          playerPosition.x -= 1;
          playerPosition.y -= 1;
        } else if (
          allPaths[playerPosition.x + 1][playerPosition.y - 1] &&
          !allPaths[playerPosition.x + 1][playerPosition.y]
        ) {
          playerPosition.x += 1;
          playerPosition.y -= 1;
        }
      }
      if (ev.key && (ev.key.toLowerCase() === 's' || ev.key === 'ArrowDown')) {
        ev.preventDefault();
        if (allPaths[playerPosition.x][playerPosition.y + 1]) {
          playerPosition.y += 1;
        } else if (
          allPaths[playerPosition.x - 1][playerPosition.y + 1] &&
          !allPaths[playerPosition.x - 1][playerPosition.y]
        ) {
          playerPosition.x -= 1;
          playerPosition.y += 1;
        } else if (
          allPaths[playerPosition.x + 1][playerPosition.y + 1] &&
          !allPaths[playerPosition.x + 1][playerPosition.y]
        ) {
          playerPosition.x += 1;
          playerPosition.y += 1;
        }
        // bloody overrule sidecases caused by diagonals, else is important here!
        else if (playerPosition.x === 6 && playerPosition.y === 38) {
          playerPosition.x += 1;
          playerPosition.y += 1;
        }
      }
      if (ev.key && (ev.key.toLowerCase() === 'a' || ev.key === 'ArrowLeft')) {
        ev.preventDefault();
        if (allPaths[playerPosition.x - 1][playerPosition.y]) {
          playerPosition.x -= 1;
        } else if (
          allPaths[playerPosition.x - 1][playerPosition.y - 1] &&
          !allPaths[playerPosition.x - 1][playerPosition.y]
        ) {
          playerPosition.x -= 1;
          playerPosition.y -= 1;
        } else if (
          allPaths[playerPosition.x - 1][playerPosition.y + 1] &&
          !allPaths[playerPosition.x + 1][playerPosition.y]
        ) {
          playerPosition.x -= 1;
          playerPosition.y += 1;
        }
      }
      if (ev.key && (ev.key.toLowerCase() === 'd' || ev.key === 'ArrowRight')) {
        ev.preventDefault();
        if (allPaths[playerPosition.x + 1][playerPosition.y]) {
          playerPosition.x += 1;
        } else if (
          allPaths[playerPosition.x + 1][playerPosition.y - 1] &&
          !allPaths[playerPosition.x + 1][playerPosition.y]
        ) {
          playerPosition.x += 1;
          playerPosition.y -= 1;
        } else if (
          allPaths[playerPosition.x + 1][playerPosition.y + 1] &&
          !allPaths[playerPosition.x + 1][playerPosition.y]
        ) {
          playerPosition.x += 1;
          playerPosition.y += 1;
        }
      }
      if (posXBefore !== playerPosition.x || posYBefore !== playerPosition.y) {
        EventManager.emit(EVENTS.PLAYER_UPDATE, { noPenalty: false });
        GameState.setGameProp('isWalking', true);
        window.setTimeout(function () {
          GameState.setGameProp('isWalking', false);
        }, 1000);
      }
    }
  },

  handlePointerdown: function (ev) {
    let target = ev.target;
    let synthKey = '';

    const direction = ['up', 'down', 'left', 'right'].find(dir => target.classList.contains(dir));

    switch (direction) {
      case 'up':
        synthKey = 'w';
        break;
      case 'down':
        synthKey = 's';
        break;
      case 'left':
        synthKey = 'a';
        break;
      case 'right':
        synthKey = 'd';
        break;
    }

    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: synthKey }));
  },

  getPlayerPosition: function () {
    return playerPosition;
  },

  setPlayerPosition: function (x, y) {
    playerPosition.x = x;
    playerPosition.y = y;
  },

  getPlayerViewportPosition: function () {
    return {
      x: player.style.left,
      y: player.style.top,
    };
  },
};
