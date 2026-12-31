import { GameState } from './core/index.js';
import Map from './map.js';

const viewport = document.getElementById('viewport');
const mapBorder = document.getElementById('map-border');

export default {
  init() {
    window.addEventListener('resize', this.resizeViewport.bind(this));
    document.body.addEventListener('wheel', this.handleMouseWheel.bind(this));
    this.resizeViewport();
  },

  showMapBorder: function () {
    mapBorder.classList.add('in-front');
  },

  resizeViewport: function () {
    const viewWidth = window.innerWidth,
      viewHeight = window.innerHeight;

    if (viewWidth / viewHeight < 1.73) {
      GameState.setGameProp('scaleFactor', viewWidth / 2135);
      GameState.setGameProp('viewMode', 'vertical');
      mapBorder.style.transform =
        'scale3d(' +
        GameState.getGameProp('scaleFactor') * 1.173 +
        ',' +
        GameState.getGameProp('scaleFactor') * 1.173 +
        ', 1) translate3d(-5%, -50% , 0)';
    } else {
      GameState.setGameProp('scaleFactor', viewHeight / 1200);
      GameState.setGameProp('viewMode', 'horizontal');
      mapBorder.removeAttribute('style');
    }
    mapBorder.classList.remove('horizontal', 'vertical');
    mapBorder.classList.add(GameState.getGameProp('viewMode'));
    viewport.style.transform =
      'scale3d(' +
      GameState.getGameProp('scaleFactor') +
      ',' +
      GameState.getGameProp('scaleFactor') +
      ', 1) translate3d(-50%, -50% , 0)';
    this.handleFullscreenChange();
  },

  handleFullscreenChange: function () {
    if (document.fullscreenElement) {
      document.querySelector('#actions .fullscreen .fullscreen--on').classList.add('is--hidden');
      document
        .querySelector('#actions .fullscreen .fullscreen--off')
        .classList.remove('is--hidden');
    } else {
      document.querySelector('#actions .fullscreen .fullscreen--on').classList.remove('is--hidden');
      document.querySelector('#actions .fullscreen .fullscreen--off').classList.add('is--hidden');
    }
  },

  handleMouseWheel: function (ev) {
    const target = ev.target;
    const cardsContainer = target.closest('#cards');
    const almanacContainer = target.closest('#almanac');
    if (cardsContainer || almanacContainer) return; // do not zoom when mouse is over cards or almanac container
    ev.stopPropagation();
    Map.zoomMap(ev.deltaY);
  },
};
