import Audio from './audio.js';
import Player from './player.js';
import Props from './props.js';
import Map from './map.js';
import Cards from './cards.js';
import Items from './items.js';
import Crafting from './crafting.js';
import Tutorial from './tutorial.js';
import Ui from './ui.js';
import Viewport from './viewport.js';
import Checkpoint from './checkpoint.js';
import Character from './character.js';
import Cooking from './cooking.js';
import RngUtils from './utils/rng-utils.js';
import TimingUtils from './utils/timing-utils.js';
import Preloading from './preloading.js';
import WorldOrchestration from './world-orchestration.js';
import {
  EventManager,
  EVENTS,
  GameState,
  PlayerManager,
  TutorialManager,
  ShipManager,
  ObjectState,
  InventoryManager,
} from './core/index.js';

const saveCheckpoint = JSON.parse(localStorage.getItem('saveCheckpoint'));
const startscreenContainer = document.getElementById('startscreen');
let gameplaySystemsInitialized = false;

export default {
  init: function () {
    document.body.addEventListener('mousedown', this.handleClick.bind(this));
    document.body.addEventListener('keypress', this.handleKeypress.bind(this));
    startscreenContainer.addEventListener('mousemove', this.handleMove.bind(this));
    Props.setGameProp('startMode', 1);
    if (saveCheckpoint !== null) {
      document.getElementById('start-option-new').classList.add('is--hidden');
      document.getElementById('start-option-continue').classList.remove('is--hidden');
    } else {
      document.getElementById('start-option-new').classList.remove('is--hidden');
      document.getElementById('start-option-continue').classList.add('is--hidden');
    }
    // Register event listeners
    EventManager.on(EVENTS.GAME_OVER, () => {
      this.switchToGameOverScreen();
    });

    // start game immediately in local dev mode
    /*
    if (Props.getGameProp('local')) {
      document.querySelector('#startscreen .screen__1').classList.add('is--hidden');
      document.querySelector('#startscreen .screen__2').classList.add('is--hidden');
      Props.setGameProp('startMode', 2);
      this.prepareGameStart();
      this.initGame();
      this.startReal();
    }
    */
    this.initCharacterSelection();
  },

  initCharacterSelection: function () {
    const character = Props.getGameProp('character');
    document
      .querySelectorAll(
        '#startscreen .character__button.is--selected, .screen__menu div[data-character].is--selected'
      )
      .forEach(element => element.classList.remove('is--selected'));
    // preselect game character
    document
      .querySelector('.button[data-character="' + character + '"]')
      ?.parentNode.classList.add('is--selected');
    document
      .querySelector('.screen__menu div[data-character="' + character + '"]')
      ?.classList.add('is--selected');
    this.presetCharacterInventory();
  },

  presetCharacterInventory: function () {
    const character = Props.getGameProp('character');
    const inventoryPresets = Props.getInventoryPresets(character);
    const inventoryPresetsContainer = document.getElementById('inventory-presets');
    if (inventoryPresets && Object.keys(inventoryPresets).length) {
      document.querySelector('.screen__menu .button.start-game').classList.remove('not--available');
      inventoryPresetsContainer.innerHTML = '';
      for (let item in inventoryPresets) {
        inventoryPresetsContainer.insertAdjacentHTML(
          'beforeend',
          '<li class="filled"><span class="amount">' +
            inventoryPresets[item] +
            '</span><img class="item" src="img/items/' +
            item +
            '.PNG"></li>'
        );
      }
      for (let i = 0; i < 6 - Object.keys(inventoryPresets).length; i += 1) {
        inventoryPresetsContainer.insertAdjacentHTML('beforeend', '<li class="empty"></li>');
      }
    } else {
      document.querySelector('.screen__menu .button.start-game').classList.add('not--available');
      inventoryPresetsContainer.innerHTML = '';
      for (let i = 0; i < 6; i += 1) {
        inventoryPresetsContainer.insertAdjacentHTML('beforeend', '<li class="empty"></li>');
      }
    }
  },

  initGame: function () {
    Props.setGameProp('tutorial', false);
    this.initializeRunTime();
    this.initializeRunInventory();
    this.initializeInventorySystems();
    WorldOrchestration.setupMap('start');
    this.spawnStartingCompanion();
    this.initializePlayerStats(75);
    this.initializeGameplaySystems();
  },

  initTutorial: function () {
    Props.setGameProp('tutorial', true);
    Props.setGameProp('tutorialFollowUp', false);
    this.initializeRunTime();
    this.initializeRunInventory();
    this.initializeInventorySystems();
    WorldOrchestration.setupMap('tutorial');
    TutorialManager.setupTutorialMap();
    this.initializePlayerStats(100);
    this.initializeGameplaySystems();
  },

  initializeRunInventory: function () {
    const inventoryPresets = Props.getInventoryPresets(Props.getGameProp('character'));
    RngUtils.init(Props.getGameProp('gameSeed'));

    // TESTING
    Props.beginInventoryBatch();
    InventoryManager.resetInventory();
    if (Props.getGameProp('local')) {
      //Props.addWeaponToInventory('improvised-axe', 1, { durability: 2 });
    }
    if (inventoryPresets && Object.keys(inventoryPresets).length) {
      for (let item in inventoryPresets) {
        Props.addItemToInventory(item, inventoryPresets[item]);
      }
    }
    Character.resetInventorySlots();
    Props.endInventoryBatch();
  },

  initializeRunTime: function () {
    const timeConfig = Props.getGameProp('timeConfig');
    const startHour = timeConfig.startHour;
    timeConfig.tickCurrent = 0;
    timeConfig.gameTickThreshold = 4000;
    Props.setGameProp('timeConfig', timeConfig);
    Props.setGameProp('startDay', 1);
    Props.setGameProp('timeMode', 'day');
    Ui.switchDayNight(5);
    Props.updateTimeIsUnity({
      gameTick: 0,
      gameHours: 24 + startHour,
      gameDays: 1,
      todayHours: startHour,
      todayTime: `${String(startHour).padStart(2, '0')}:00`,
    });
  },

  initializeInventorySystems: function () {
    Items.generateInventorySlots();
    Items.fillInventorySlots();
    Character.updateInventorySlots();
    Cooking.checkAllCookingModeCards();
    Crafting.checkCraftingPrerequisits();
  },

  spawnStartingCompanion: function () {
    if (Props.getGameProp('character') === 'furbuddy') {
      const playerPosition = Props.getGameProp('playerPosition');
      Props.spawnCompanionAt(playerPosition.x, playerPosition.y, 'doggy');
    } else {
      Props.spawnCompanionAt(12, 44, 'doggy');
    }
  },

  initializePlayerStats: function (energy) {
    Props.changePlayerProp('health', 100);
    Props.changePlayerProp('food', 65);
    Props.changePlayerProp('thirst', 70);
    Props.changePlayerProp('energy', energy);
  },

  initializeGameplaySystems: function () {
    if (!gameplaySystemsInitialized) {
      Player.init();
      Items.init();
      gameplaySystemsInitialized = true;
    } else {
      Player.initPlayer();
    }
  },

  endTutorial: async function () {
    Props.setGameProp('tutorial', false);
    Props.setGameProp('tutorialFollowUp', true);
    Props.pauseGame(true);
    Ui.hideUI();
    await TimingUtils.wait(300);
    this.chooseCharacter();
    this.initCharacterSelection();
    startscreenContainer.classList.remove('is--hidden');
    void startscreenContainer.offsetWidth; // force style/layout calculation
    startscreenContainer.style.opacity = 1;
    await TimingUtils.wait(1000);
    Map.clearMapView();
    Cards.clearCardDeck();
  },

  restoreCheckpoint: function (saveCheckpoint) {
    const activeMapKey = Checkpoint.restoreMapStates(saveCheckpoint);
    WorldOrchestration.setupMap(activeMapKey);
    Checkpoint.restore(saveCheckpoint);
    RngUtils.init(Props.getGameProp('gameSeed'));
    this.initializeGameplaySystems();
  },

  // just finds a class among a predefined set
  getActionType: function (element) {
    const classes = [
      'start-new',
      'start-game',
      'back-screen-2',
      'continue-real',
      'start-tutorial',
      'restart',
      'resume',
      'quit',
    ];
    return classes.find(cls => element.classList.contains(cls));
  },

  handleClick: async function (ev) {
    const target = ev.target;
    const leftMouseButton = ev.button === 0;

    if (Props.getGameProp('startMode') === 1) {
      this.switchToScreen2();
      return;
    }

    const startscreenAction = target.closest('#startscreen');
    if (startscreenAction && leftMouseButton) {
      ev.preventDefault();
      ev.stopPropagation();

      // Handle action buttons
      const action = target.closest('.button');
      if (action) {
        const actionType = this.getActionType(action);
        switch (actionType) {
          case 'start-new':
            Audio.sfx('click');
            localStorage.removeItem('saveCheckpoint');
            this.prepareGameStart();
            this.chooseCharacter();
            break;
          case 'start-game':
            if (!action.classList.contains('not--available')) {
              Audio.sfx('click');
              this.initGame();
              this.startReal();
            } else {
              Audio.sfx('nope');
            }
            break;
          case 'back-screen-2':
            Audio.sfx('click');
            this.switchToScreen2();
            break;
          case 'continue-real':
            Audio.sfx('click');
            this.restoreCheckpoint(saveCheckpoint);
            this.prepareGameStart();
            this.startReal();
            break;
          case 'start-tutorial':
            this.prepareGameStart();
            Preloading.preloadTutorial();
            this.initTutorial();
            this.startGame();
            this.startTutorial();
            break;
          case 'restart':
            await TimingUtils.wait(300);
            document.location.reload();
            break;
          case 'resume':
            startscreenContainer.querySelector('.screen__quit').classList.add('is--hidden');
            startscreenContainer.classList.add('is--hidden');
            startscreenContainer.style.opacity = 0;
            Ui.showUI();
            break;
          case 'quit':
            if (window.electronAPI?.isElectron) {
              window.electronAPI.closeApp();
            } else {
              document.location.reload();
            }
            break;
          default: {
            const character = target.closest('.button')?.getAttribute('data-character');
            if (character) {
              Audio.sfx('click');
              document
                .querySelector('.screen__menu div[data-character].is--selected')
                ?.classList.remove('is--selected');
              document
                .querySelector('.screen__menu div[data-character="' + character + '"]')
                ?.classList.add('is--selected');
              document
                .querySelector('#startscreen .character__button.is--selected')
                ?.classList.remove('is--selected');
              target.closest('.character__button').classList.add('is--selected');
              Props.setGameProp('character', character);
              this.presetCharacterInventory();
            }
            break;
          }
        }
      }

      // Handle sliders
      const slider = target.closest('.slider');
      if (slider) {
        Audio.sfx('click');
        if (slider.id && slider.id === 'fullscreen') {
          if (slider.classList.contains('on')) {
            slider.classList.remove('on');
          } else {
            slider.classList.add('on');
          }
        } else {
          slider.classList.toggle('on');
        }
      }

      // Handle external links
      const href = target.getAttribute('data-href');
      if (href && href !== '#') {
        window.open(href, '_blank');
      }
    }
  },

  handleMove: function (ev) {
    let translateX = window.innerWidth / 2 - ev.clientX,
      translateY = window.innerHeight / 2 - ev.clientY,
      translateRatio = window.innerWidth / 80;

    startscreenContainer.style.backgroundPositionX = translateX / translateRatio - 50 + 'px';
    startscreenContainer.style.backgroundPositionY = translateY / translateRatio - 30 + 'px';
  },

  prepareGameStart: function () {
    document.querySelector('#startscreen .screen__update')?.classList.add('is--hidden');
    if (document.getElementById('touchsupport')?.classList.contains('on')) {
      GameState.setGameProp('touchControls', true);
    }
    if (document.getElementById('fullscreen')?.classList.contains('on')) {
      if (
        document.fullscreenEnabled &&
        !window.electronAPI?.isElectron &&
        !Props.getGameProp('testPlayback')
      ) {
        document.documentElement.requestFullscreen();
      }
    }
  },

  chooseCharacter: function () {
    document.querySelector('#startscreen .screen__1').classList.add('is--hidden');
    document.querySelector('#startscreen .screen__2').classList.add('is--hidden');
    document.querySelector('#startscreen .screen__2a').classList.remove('is--hidden');
  },

  startReal: function () {
    document.querySelector('#startscreen .screen__1').classList.add('is--hidden');
    document.querySelector('#startscreen .screen__2').classList.add('is--hidden');
    document.querySelector('#startscreen .screen__2a').classList.add('is--hidden');
    this.startGame();
  },

  startTutorial: function () {
    Props.pauseGame(true);
    Tutorial.triggerIntroTutorial();
  },

  startGame: async function () {
    Props.setGameProp('startMode', -1);
    const playerPosition = GameState.getGameProp('playerPosition');
    EventManager.emit(EVENTS.NEW_OBJECTS_ADDED, {
      objectIds: ObjectState.findAllObjectsNearby(playerPosition.x, playerPosition.y),
    });
    Props.pauseGame(false);
    Audio.playAmbientLoop();
    Viewport.showMapBorder();
    Ui.showUI();
    if (GameState.getGameProp('touchControls')) {
      document.getElementById('touchcontrols')?.classList.remove('is--hidden');
      document.getElementById('character')?.classList.add('touchcontrols');
    }
    await this.fadeIntoGame();
    Ui.showNewDay(0, true);
  },

  fadeIntoGame: async function () {
    startscreenContainer.style.opacity = 0;
    await TimingUtils.waitForTransition(startscreenContainer);
    startscreenContainer.classList.add('is--hidden');
  },

  handleKeypress: function () {
    if (Props.getGameProp('startMode') === 1) {
      this.switchToScreen2();
    }
  },

  switchToScreen2: function () {
    Props.setGameProp('startMode', 2);
    document.querySelector('#startscreen .screen__1')?.classList.add('is--hidden');
    document.querySelector('#startscreen .screen__2')?.classList.remove('is--hidden');
    document.querySelector('#startscreen .screen__2a')?.classList.add('is--hidden');
    document.querySelector('#startscreen .screen__update')?.classList.remove('is--hidden');
  },

  switchToGameOverScreen: function () {
    let startScreen = document.getElementById('startscreen');
    let reasonDead = document.getElementById('reason-dead');
    const playerProps = PlayerManager.getPlayerProps();
    if (reasonDead) {
      if (ShipManager.getShipProps().time <= 0) {
        reasonDead.textContent = "You couldn't reach the ship in time.";
      } else if (Props.getGameProp('battle')) {
        reasonDead.textContent = 'You were killed in battle.';
      } else if (playerProps.food <= 0) {
        reasonDead.textContent = 'You starved to death.';
      } else if (playerProps.thirst <= 0) {
        reasonDead.textContent = 'You died of thirst.';
      } else if (playerProps.energy <= 0) {
        reasonDead.textContent = 'You died of exhaustion.';
      } else {
        reasonDead.textContent = 'You died.';
      }
    }
    startScreen.classList.remove('is--hidden');
    startScreen.style.opacity = 0;
    window.setTimeout(() => {
      startScreen.querySelector('.screen__1').classList.add('is--hidden');
      startScreen.querySelector('.screen__2').classList.add('is--hidden');
      startScreen.querySelector('.screen__win').classList.add('is--hidden');
      startScreen.querySelector('.screen__dead').classList.remove('is--hidden');
      startScreen.style.opacity = 1;
    }, 100);
  },

  switchToWinScreen: function () {
    let startScreen = document.getElementById('startscreen');
    startScreen.classList.remove('is--hidden');
    startScreen.style.opacity = 0;
    window.setTimeout(() => {
      startScreen.querySelector('.screen__1').classList.add('is--hidden');
      startScreen.querySelector('.screen__2').classList.add('is--hidden');
      startScreen.querySelector('.screen__dead').classList.add('is--hidden');
      startScreen.querySelector('.screen__win').classList.remove('is--hidden');
      startScreen.style.opacity = 1;
    }, 300);
  },
};
