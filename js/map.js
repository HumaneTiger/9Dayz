import Props from './props.js';
import { ObjectState, MapManager, EventManager, EVENTS } from './core/index.js';
import BuildingDefinitions from '../data/definitions/building-definitions.js';
import { LocationInstances } from '../data/index.js';

const buidingsContainer = document.querySelector('.map .map-buildings');
const highlightsContainer = document.querySelector('.map .map-highlights');

const map = document.querySelector('#maximap .map');
const mapInner = document.querySelector('#maximap .inner');
const mapCover = map.querySelector('.map-cover .cover');

const fogImage = map.querySelector('.map-cover img');
const mapFog2dCtx = document.getElementById('map-fog').getContext('2d');
let canvasPrimed = false;
let zoom = 1;
let maxZoom = 1.9;

let uncoverMatrix = createUncoverMatrix();

function createUncoverMatrix() {
  return Array.from({ length: 15 }, () => new Array(30));
}

export default {
  init: function () {
    EventManager.on(EVENTS.NEW_OBJECTS_ADDED, ({ objectIds }) => {
      this.showObjectIconsByIds(objectIds);
    });
  },

  setMapImages: function (mapKey) {
    map.querySelector('.map-high img').src = `./img/map/${mapKey}/high.png`;
    map.querySelector('.map-middle img').src = `./img/map/${mapKey}/middle.png`;
    map.querySelector('.map-low img').src = `./img/map/${mapKey}/low.jpg`;
    this.restoreUncoveredMap();
  },

  clearMapView: function () {
    buidingsContainer.replaceChildren();
    highlightsContainer.querySelectorAll('.danger-area').forEach(area => area.remove());
    mapCover.querySelectorAll('.location').forEach(location => location.remove());
    this.hideScoutMarker();
    document.getElementById('ship-overlay').classList.add('is--hidden');

    if (mapFog2dCtx) {
      mapFog2dCtx.clearRect(0, 0, mapFog2dCtx.canvas.width, mapFog2dCtx.canvas.height);
    }
    canvasPrimed = false;
    uncoverMatrix = createUncoverMatrix();
    zoom = 1;
    maxZoom = 1.9;
    mapInner.style.transform = 'scale(1)';
  },

  restoreUncoveredMap: function () {
    const uncoveredCoords = MapManager.currentMap?.uncoveredCoords;
    if (!mapFog2dCtx || !fogImage.complete) return;

    this.primeCanvas();
    uncoveredCoords?.forEach(([x, y]) => {
      const uncoverX = Math.floor(x / 4);
      const uncoverY = Math.floor(y / 4);
      uncoverMatrix[uncoverX][uncoverY] = true;
      this.addNewMask(uncoverX, uncoverY);
    });
  },

  zoomMap: function (deltaY, limitZoom) {
    if (limitZoom) {
      if (zoom > limitZoom) zoom = limitZoom;
      maxZoom = limitZoom;
    } else if (deltaY > 0) {
      zoom > 1 ? (zoom -= 0.1) : false;
    } else if (zoom < maxZoom) {
      zoom += 0.1;
    }
    mapInner.style.transform = `scale(${zoom})`;
  },

  resetZoom: function () {
    maxZoom = 1.9;
  },

  getTileCoordinatesAt: function (clientX, clientY) {
    const mapRect = map.getBoundingClientRect();
    const scaleX = mapRect.width / map.offsetWidth;
    const scaleY = mapRect.height / map.offsetHeight;
    const mapTileSizePx = Props.getGameProp('mapTileSize');
    const mapX = (clientX - mapRect.left) / scaleX;
    const mapY = (clientY - mapRect.top) / scaleY + map.offsetHeight / 2;

    return {
      x: Math.floor(mapX / mapTileSizePx),
      y: Math.floor(mapY / mapTileSizePx),
    };
  },

  showScoutMarkerFor: function (cardId) {
    const object = Props.getObject(cardId);
    this.showScoutMarkerAt(object.x, object.y);
  },

  /**
   * @param {{ x: number, y: number }} position
   */
  showScoutMarkerForPlayer: function (position) {
    this.showScoutMarkerAt(position.x, position.y);
  },

  showScoutMarkerAt: function (x, y) {
    const scoutMarker = document.getElementById('scoutmarker');
    const mapTileSizePx = Props.getGameProp('mapTileSize');

    scoutMarker.style.left = `${Math.round(x * mapTileSizePx)}px`;
    scoutMarker.style.top = `${Math.round(y * mapTileSizePx)}px`;
    scoutMarker.classList.remove('is--hidden');
  },

  hideScoutMarker: function () {
    document.getElementById('scoutmarker').classList.add('is--hidden');
  },

  showObjectIconsByIds: function (objectIds) {
    objectIds?.forEach(objectId => {
      const object = Props.getObject(objectId);
      const x = object.x,
        y = object.y,
        group = object.group;
      const mapTileSizePx = Props.getGameProp('mapTileSize');

      const iconLeft = Math.round(x * mapTileSizePx + 12);
      const iconTop = Math.round(y * mapTileSizePx + 3);
      const areaTop = Math.round(y * mapTileSizePx + 8);

      const buildingProps = BuildingDefinitions.buildingProps[object.name];
      const iconType = buildingProps?.onBoardOnly ? 'onboard' : 'onmap';

      if (!object.discovered && !object.removed) {
        if (group === 'building') {
          buidingsContainer.insertAdjacentHTML(
            'beforeend',
            `<span class='icon icon-${objectId} ${iconType}' style='top: ${iconTop}px; left: ${iconLeft}px;'><img src='./img/icons/buildings/${object.type}.png'></span>`
          );
        } else if (group === 'weapon') {
          buidingsContainer.insertAdjacentHTML(
            'beforeend',
            `<span class='icon icon-${objectId} ${iconType}' style='top: ${iconTop}px; left: ${iconLeft}px;'><img src='./img/icons/weapons/${group}.png'></span>`
          );
        } else if (group === 'animal') {
          buidingsContainer.insertAdjacentHTML(
            'beforeend',
            `<span class='icon icon-${objectId} ${iconType}' style='top: ${iconTop}px; left: ${iconLeft}px;'><img src='./img/icons/animals/${group}.png'></span>`
          );
        } else if (group === 'zombie') {
          if (!object.dead) {
            highlightsContainer.insertAdjacentHTML(
              'beforeend',
              `<span class='danger-area area-${objectId} ${iconType}' style='top: ${areaTop}px; left: ${iconLeft}px;'></span>`
            );
            buidingsContainer.insertAdjacentHTML(
              'beforeend',
              `<span class='icon icon-${objectId} ${iconType}' style='top: ${iconTop}px; left: ${iconLeft}px;'><img src='./img/icons/buildings/${group}.png'></span>`
            );
          }
        } else if (group === 'npc') {
          buidingsContainer.insertAdjacentHTML(
            'beforeend',
            `<span class='icon icon-${objectId} onboard' style='top: ${iconTop}px; left: ${iconLeft}px;'><img src='./img/icons/npc/${group}.png'></span>`
          );
        }
      } else {
        if (group === 'zombie' && object.dead && !object.removed) {
          this.removeObjectIconById(objectId);
          buidingsContainer.insertAdjacentHTML(
            'beforeend',
            `<span class='icon icon-${objectId} ${iconType}' style='top: ${iconTop}px; left: ${iconLeft}px;'><img src='./img/icons/buildings/${group}-dead.png'></span>`
          );
        }
      }
    });
  },

  removeObjectIconById: function (objectId) {
    buidingsContainer.querySelector(`.icon.icon-${objectId}`)?.remove();
    highlightsContainer.querySelector(`.danger-area.area-${objectId}`)?.remove();
  },

  highlightObject: function (objectId, highlight = true) {
    const object = Props.getObject(objectId);
    const objectIcon = document.querySelector(`#maximap .icon-${objectId}`);
    if (objectIcon) {
      if (highlight) {
        objectIcon.classList.add('highlight');
      } else {
        objectIcon.classList.remove('highlight');
      }
    } else if (object.group === 'event') {
      if (object.highlightObjects) {
        const nearbyObjectIds = ObjectState.findAllObjectsNearby(object.x, object.y);
        nearbyObjectIds.forEach(nearbyObjectId => {
          const nearbyObject = Props.getObject(nearbyObjectId);
          if (
            (nearbyObject.group === 'building' && nearbyObject.type === object.highlightObjects) ||
            nearbyObject.group === object.highlightObjects
          ) {
            const nearbyObjectIcon = document.querySelector(`#maximap .icon-${nearbyObjectId}`);
            if (nearbyObjectIcon) {
              if (highlight) {
                nearbyObjectIcon.classList.add('highlight');
              } else {
                nearbyObjectIcon.classList.remove('highlight');
              }
            }
          }
        });
      }
    }
  },

  moveMapXTo: function (x) {
    MapManager.setPositionX(x * Props.getGameProp('mapTileSize'));
    this.updateMapPosition();
  },

  moveMapYTo: function (y) {
    MapManager.setPositionY(
      (MapManager.getMapPosition().refY - y) * Props.getGameProp('mapTileSize')
    );
    this.updateMapPosition();
  },

  updateMapPosition() {
    const mapPosition = MapManager.getMapPosition();
    map.style.transform = `translate3d(${mapPosition.x}px, ${mapPosition.y + mapPosition.offsetY}px, 0)`;
  },

  showTargetLocation: function (target, offset = { top: 3, left: 12 }) {
    const targetLocations = LocationInstances[MapManager.currentMapKey];
    if (targetLocations[target] && !MapManager.currentMap.shownLocations.includes(target)) {
      const x = targetLocations[target].coords[0];
      const y = targetLocations[target].coords[1];
      const mapTileSizePx = Props.getGameProp('mapTileSize');
      const locationLeft = Math.round(x * mapTileSizePx + offset.left);
      const locationTop = Math.round(y * mapTileSizePx + offset.top);
      mapCover.insertAdjacentHTML(
        'beforeend',
        `<span class='location ${targetLocations[target].specialLoot ? 'special-loot' : ''}' style='top: ${locationTop}px; left: ${locationLeft}px;'>${target}</span>`
      );
      MapManager.currentMap.shownLocations.push(target);
    }
  },

  /**
   * Reveals a horde warning at the configured map position.
   * @param {string} hordeId
   */
  showHordeWarning: function (hordeId) {
    const hordePosition = MapManager.currentMap.hordePositions?.[hordeId];
    if (!hordePosition) return;

    const alreadyShown = [...buidingsContainer.querySelectorAll('.horde-warning')].some(
      warning => warning.dataset.hordeId === hordeId
    );
    if (alreadyShown) return;

    const mapTileSizePx = Props.getGameProp('mapTileSize');
    const warning = document.createElement('div');
    warning.className = 'horde-warning';
    warning.dataset.hordeId = hordeId;
    warning.style.left = `${Math.round((hordePosition.x + 0.5) * mapTileSizePx - 60)}px`;
    warning.style.top = `${Math.round((hordePosition.y + 0.5) * mapTileSizePx - 60)}px`;
    buidingsContainer.append(warning);
  },

  mapUncoverAt: function (x, y) {
    const uncoverX = Math.floor(x / 4);
    const uncoverY = Math.floor(y / 4);
    if (mapFog2dCtx && uncoverMatrix[uncoverX][uncoverY] === undefined) {
      uncoverMatrix[uncoverX][uncoverY] = true;
      MapManager.currentMap.uncoveredCoords.push([uncoverX * 4, uncoverY * 4]);
      if (canvasPrimed) {
        this.addNewMask(uncoverX, uncoverY);
      } else {
        if (fogImage.complete) {
          this.primeCanvas();
          this.addNewMask(uncoverX, uncoverY);
        } else {
          fogImage.addEventListener('load', () => {
            this.primeCanvas();
            this.addNewMask(uncoverX, uncoverY);
          });
        }
      }
    }
  },

  primeCanvas: function () {
    mapFog2dCtx.globalCompositeOperation = 'source-over';
    mapFog2dCtx.drawImage(fogImage, 0, 0, 2135, 2135);
    mapFog2dCtx.globalCompositeOperation = 'destination-out';
    canvasPrimed = true;
  },

  addNewMask: function (x, y) {
    const mapTileSizePx = Props.getGameProp('mapTileSize');
    const maskX = x * mapTileSizePx * 4 + 40;
    const maskY = y * mapTileSizePx * 4;
    const fogGradient = mapFog2dCtx.createRadialGradient(maskX, maskY, 300, maskX, maskY, 100);
    fogGradient.addColorStop(0, 'rgba(0,0,0,0)');
    fogGradient.addColorStop(1, 'rgba(0,0,0,1)');
    mapFog2dCtx.fillStyle = fogGradient;
    mapFog2dCtx.beginPath();
    mapFog2dCtx.arc(maskX, maskY, 300, 0, 2 * Math.PI);
    mapFog2dCtx.closePath();
    mapFog2dCtx.fill();
  },
};
