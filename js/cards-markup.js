import Audio from './audio.js';
import Props from './props.js';
import Player from './player.js';
import Cards from './cards.js';
import Map from './map.js';
import Cooking from './cooking.js';
import { RecipeDefinitions } from '../data/index.js';
import TimingUtils from './utils/timing-utils.js';
import {
  ActionsManager,
  CardsManager,
  MapManager,
  NpcManager,
  PlayerManager,
  ObjectState,
  RecipesManager,
  WeaponsManager,
} from './core/index.js';

const cardsContainer = document.getElementById('cards');
const CARD_DECK_LIMIT = 10;

let smallTreeCounter = 1,
  bigTreeCounter = 1,
  fieldCounter = 1;

export default {
  init: function () {},

  clearCardDeck: function () {
    cardsContainer.querySelectorAll('.card').forEach(card => card.remove());
    cardsContainer.classList.remove('filter-active', 'cards-at-bottom');
    cardsContainer.querySelector('.cards-filter-out').textContent = '0';
    cardsContainer.querySelector('.cards-filter-out').classList.add('out');
    document.getElementById('character').classList.remove('character-at-top', 'actions-locked');
    document.getElementById('craft').classList.remove('actions-locked');
  },

  getBuildingImageSource: function (buildingName, ready) {
    return ready
      ? `./img/buildings/${buildingName}-ready.png`
      : `./img/buildings/${buildingName}.png`;
  },

  updateBuildingImageSource: function (cardId) {
    const object = Props.getObject(cardId);
    const buildingName = object.name.startsWith('signpost-') ? 'signpost' : object.name;
    const imageSource = this.getBuildingImageSource(buildingName, object.ready);
    const cardElement = document.getElementById(cardId);
    if (cardElement) {
      const motiveElement = cardElement.querySelector('.motive');
      if (motiveElement) {
        motiveElement.src = imageSource;
      }
    }
  },

  getSourcePosition: function (id) {
    const object = Props.getObject(id);
    const iconEl = document.querySelector(`.icon-${id}`);
    const scale = Props.getGameProp('scaleFactor');
    const mapTileSizePx = Props.getGameProp('mapTileSize');
    const viewportRect = document.getElementById('viewport').getBoundingClientRect();
    const cardHeight = 450 / 2;
    if (iconEl) {
      const LEFT_JITTER = 40;
      const iconRect = iconEl.getBoundingClientRect();
      const cardsRect = cardsContainer.getBoundingClientRect();
      const left = Math.round((iconRect.left - viewportRect.left) / scale - 120);
      const top = Math.round((iconRect.top - cardsRect.top) / scale - cardHeight);
      return {
        left: left + Math.round((Math.random() * 2 - 1) * LEFT_JITTER),
        top: top,
      };
    }
    return {
      left: Math.round(object.x * mapTileSizePx - 120),
      top: 600,
    };
  },

  createCardMarkup: function (id, spawnLeft, spawnTop) {
    let object = Props.getObject(id);
    let cardMarkupExtension;
    let buildingName = object.name.startsWith('signpost-') ? 'signpost' : object.name;

    if (object.name === 'small-tree') {
      buildingName = buildingName + '-' + smallTreeCounter;
      smallTreeCounter === 1 ? (smallTreeCounter = 2) : (smallTreeCounter = 1);
    } else if (object.name === 'big-tree') {
      buildingName = buildingName + '-' + bigTreeCounter;
      bigTreeCounter === 1 ? (bigTreeCounter = 2) : (bigTreeCounter = 1);
    } else if (object.name === 'field') {
      buildingName = buildingName + '-' + fieldCounter;
      fieldCounter === 1 ? (fieldCounter = 2) : (fieldCounter = 1);
    }

    let cardMarkupPre =
      `<div id="${id}" class="card ${object.locked ? 'locked ' : ''} ${object.felled ? 'felled ' : ''} ${object.dead ? 'dead ' : ''} ${object.preview ? 'preview ' : ''} ${object.group}" style="left: ${spawnLeft}px; top: ${spawnTop}px; transform: scale(0.4);" data-at-source="true">` +
      `<div class="inner">`;

    let cardMarkupBuilding =
      `<div class="status"><div class="status-locked"></div><div class="status-zombies"></div><div class="status-looted"></div><div class="status-infested ${buildingName === 'beehive' ? 'bees' : ''}"></div></div>` +
      `<h2>${object.title}</h2>` +
      `<p class="activity glow is--hidden"></p>` +
      `<img class="motive" src="${this.getBuildingImageSource(buildingName, object.ready)}" ${buildingName === 'hammock' ? 'style="width: 110%; left: -10%; top: 86px;"' : ''}>` +
      `<div class="banner"><img src="./img/icons/buildings/${object.type}.png"></div>` +
      `<div class="dead"><img src="./img/ui/preview.png"></div>` +
      `<div class="felled"><img src="./img/ui/felled.png"></div>`;

    let cardMarkupZombie =
      `<div class="attack">${object.attack}</div><div class="health">${object.defense}</div>` +
      `<p class="activity glow is--hidden"></p>` +
      `<img class="motive" src="./img/zombies/${object.name}.png">` +
      `<div class="dead"><img src="./img/zombies/${object.name === 'rat' || object.name === 'bee' ? 'dead' : 'undead'}.png"></div>`;

    let cardMarkupWeapon =
      `<div class="attack">${object.attack}</div><div class="shield">${object.defense}</div>` +
      `<p class="activity glow is--hidden"></p>` +
      `<img class="motive" src="./img/weapons/${object.name}.png">` +
      `<div class="banner"><img src="./img/icons/weapons/${object.group}.png"></div>`;

    let cardMarkupAnimal =
      `<p class="activity glow is--hidden"></p>` +
      `<img class="motive" src="./img/animals/${object.name === 'fish' ? object.name + '-' + Math.floor(Math.random() * 3 + 1) : object.name}.png">` +
      `<div class="banner"><img src="./img/icons/animals/animal.png"></div>` +
      `<div class="dead"><img src="./img/zombies/dead.png"></div>`;

    let cardMarkupNpc =
      `<h2>${object.title}</h2>` +
      `<p class="activity glow is--hidden"></p>` +
      `<img class="motive" src="./img/characters/${object.name}.png">`;

    let cardMarkupEvent = `<h2>${object.title}</h2>` + `<p class="text">${object.text}</p>`;

    let cardMarkupPost =
      `</div>` +
      `<span class="distance">${object.distance > 1 ? Math.round(object.distance * 4.4) + ' min' : 'Here'}</span>` +
      `</div>`;

    if (object.name === 'fireplace') {
      cardMarkupExtension = '<ul class="cooking">';
      const cookingRecipes = RecipeDefinitions.cookingRecipes;
      for (const recipe in cookingRecipes) {
        const firstIngredient = cookingRecipes[recipe][0];
        const secondIngredient = cookingRecipes[recipe][1];
        cardMarkupExtension += `<li data-recipe="${recipe}">
          <div class="slot unknown item-${firstIngredient}" data-item="${firstIngredient}">
            <img src="./img/items/${firstIngredient}.PNG" class="bg">
            <span class="unknown">?</span>
            <span class="amount"></span>
          </div>
          <div class="slot operator"><span class="sign">+</span></div>
          <div class="slot unknown item-${secondIngredient}" data-item="${secondIngredient}">
            <img src="./img/items/${secondIngredient}.PNG" class="bg">
            <span class="unknown">?</span>
            <span class="amount"></span>
          </div>
          <div class="slot operator"><span class="sign">=</span></div>
          <div class="slot action unknown item-${recipe}" data-item="${recipe}">
            <img src="./img/items/${recipe}.PNG" class="bg">
            <span class="unknown">?</span>
            <span class="amount">${cookingRecipes[recipe][2]}</span>
            <span class="action">${cookingRecipes[recipe][3]}</span>
          </div>
        </li>`;
      }
      cardMarkupExtension += `</ul>`;
      cardMarkupExtension += `<div class="cooking-action">
        <div class="action-button" data-action="close-cooking">
          <span class="text">Back</span>
        </div>
      </div>`;
    }

    // generate action markup
    let actionList = '';
    object.actions?.forEach(action => {
      let additionInfo = '';
      let label = action.label;
      if (action.time || action.energy) {
        additionInfo = '<span class="additional">';
        if (action.time) {
          additionInfo += action.time + ' min';
        }
        if (action.energy) {
          additionInfo += ' | ' + (action.energy > 0 ? '+' : '') + action.energy;
          if (action.id === 'rest') {
            additionInfo += '<span class="at-night">(+5)</span>';
          } else if (action.id === 'sleep') {
            additionInfo += '<span class="at-night">(+20)</span>';
          }
          additionInfo += '<span class="material-symbols-outlined energy">flash_on</span>';
        }
        if (action.id === 'lure') {
          additionInfo += '<br>60% success';
        } else if (action.id === 'read' || action.id === 'make-camp') {
          additionInfo += '<br>Create Checkpoint';
        }
        additionInfo += '</span>';
      }
      if (action.id === 'sail') {
        additionInfo = '<span class="additional">End of Demo</span>';
      }
      if (action.id === 'rest' || action.id === 'sleep') {
        label =
          '<span class="material-symbols-outlined nightmode at-night">dark_mode</span> ' + label;
      }
      actionList +=
        '<li class="' +
        action.id +
        '"><div data-action="' +
        action.id +
        '" class="action-button">' +
        '<span class="text">' +
        label +
        '</span>' +
        additionInfo +
        '<span class="additional-locked"></span></div></li>';
    });

    // generate item markup
    let itemMarkup = '';

    for (var i = 0; i < object.items.length; i += 1) {
      itemMarkup += this.generateItemMarkup(object.items[i].name, object.items[i].amount, i);
    }

    // compile card markup

    let cardMarkup = cardMarkupPre;

    switch (object.group) {
      case 'building':
        cardMarkup += cardMarkupBuilding;
        break;
      case 'zombie':
        cardMarkup += cardMarkupZombie;
        break;
      case 'event':
        cardMarkup += cardMarkupEvent;
        break;
      case 'weapon':
        cardMarkup += cardMarkupWeapon;
        break;
      case 'animal':
        cardMarkup += cardMarkupAnimal;
        break;
      case 'npc':
        cardMarkup += cardMarkupNpc;
        break;
    }

    if (object.actions.length) {
      cardMarkup = cardMarkup + '<ul class="actions">' + actionList + '</ul>';
    }

    // only cooking for now
    if (cardMarkupExtension) {
      cardMarkup += cardMarkupExtension;
    }

    if (object.items.length) {
      cardMarkup = cardMarkup + '<ul class="items is--hidden">' + itemMarkup + '</ul>';
    }

    cardMarkup += cardMarkupPost;

    cardsContainer.insertAdjacentHTML('beforeend', cardMarkup);
  },

  refreshItemMarkup: function (cardId) {
    const cardRef = document.getElementById(cardId);
    const object = Props.getObject(cardId);
    if (!cardRef || !object) return;

    cardRef.querySelector('ul.items')?.remove();
    cardRef
      .querySelector('div.inner')
      .insertAdjacentHTML('beforeend', '<ul class="items is--hidden"></ul>');

    const updatedItemList = cardRef.querySelector('ul.items');
    updatedItemList.innerHTML = '';
    for (var i = 0; i < object.items.length; i += 1) {
      updatedItemList.innerHTML += this.generateItemMarkup(
        object.items[i].name,
        object.items[i].amount,
        i
      );
    }
  },

  generateItemMarkup: function (name, amount, index) {
    /* a new building state "itemsReveald" is missing */
    /* after gathering + save + reload, items are hidden again */
    return (
      '<li class="preview"><span class="unknown">?</span><div class="searching is--hidden"><div></div><div></div></div></li>' +
      '<li class="item is--hidden" data-item="' +
      name +
      '" data-amount="' +
      amount +
      '" data-index="' +
      index +
      '">' +
      '<span class="img">' +
      (!Props.isWeapon(name)
        ? '<img src="./img/items/' + name + '.PNG">'
        : '<img class="weapon" src="./img/weapons/' + name + '.png">') +
      '</span><span class="amount">' +
      (amount > 1 ? amount : '') +
      '</span><span class="grab">Grab</span></li>'
    );
  },

  moveNewCardIntoPlace: async function (cardId, index, sharedDeckState) {
    const Z_INDEX_BASE = 200;
    const CARD_WIDTH = 380 * 0.7;
    const cardRef = document.getElementById(cardId);
    const object = Props.getObject(cardId);

    if (!cardRef) return;

    // card is already visible at it's source position
    // it just waits a little until it shifts into the deck
    await TimingUtils.wait(200 + 100 * index);

    if (object.active === false) {
      // if for some rare reason the object became inactive again, don't move it
      return;
    }

    sharedDeckState.activeCardIndex += 1;

    if (cardRef.dataset.atSource === 'true') {
      delete cardRef.dataset.atSource;
      cardRef.style.top = '';
      cardRef.style.transform = '';
      cardRef.style.opacity = 1;
      Audio.sfx('deal-card');
    }

    if (!cardRef.classList.contains('fight')) {
      if (cardRef.style.left !== sharedDeckState.cardLeftPosition + 'px') {
        cardRef.style.transform = '';
        cardRef.style.opacity = 1;
        cardRef.style.left = sharedDeckState.cardLeftPosition + 'px';
      }
      if (!cardRef.matches(':hover')) {
        cardRef.style.zIndex = Z_INDEX_BASE - sharedDeckState.activeCardIndex;
        delete cardRef.dataset.oldZindex;
      }
    }

    if (sharedDeckState.activeCardIndex <= CARD_DECK_LIMIT) {
      cardRef.classList.remove('out-of-queue');

      if (sharedDeckState.activeCardDeckSize < 8 || sharedDeckState.filteredCardDeckSize < 8) {
        sharedDeckState.cardLeftPosition += Math.floor(CARD_WIDTH);
      } else if (
        sharedDeckState.activeCardDeckSize === 8 ||
        sharedDeckState.filteredCardDeckSize === 8
      ) {
        sharedDeckState.cardLeftPosition += Math.floor(
          CARD_WIDTH - sharedDeckState.activeCardIndex * 5
        );
      } else if (
        sharedDeckState.activeCardDeckSize === 9 ||
        sharedDeckState.filteredCardDeckSize === 9
      ) {
        sharedDeckState.cardLeftPosition += Math.floor(
          CARD_WIDTH - sharedDeckState.activeCardIndex * 11.5
        );
      } else if (
        sharedDeckState.activeCardDeckSize >= 10 ||
        sharedDeckState.filteredCardDeckSize >= 10
      ) {
        sharedDeckState.cardLeftPosition += Math.floor(
          CARD_WIDTH - sharedDeckState.activeCardIndex * 15
        );
      }
    } else if (!cardRef.classList.contains('fight')) {
      cardRef.classList.add('out-of-queue');
    }
  },

  handleCardStates: function (cardId) {
    const object = Props.getObject(cardId);
    const cardRef = document.getElementById(cardId);

    if (object.locked) {
      cardRef.classList.add('locked');
    } else {
      cardRef.classList.remove('locked');
    }

    // need object prop for 'lootable', can also be used in props.js for action combos that make no sense
    if (
      object.looted &&
      !(
        object.name.startsWith('signpost') ||
        object.name === 'fireplace' ||
        object.name === 'barricades' ||
        object.name === 'bee' ||
        object.name === 'key' ||
        object.name === 'car-keys' ||
        object.name === 'plant-pot' ||
        object.name === 'water-barrel'
      )
    ) {
      // mega bug: when bees contains no item from the beginning (amount=0), ul.item will be removed and cut/gather/search won't work
      // maybe next line can be removed? or is--hidden can be added?
      cardRef.querySelector('ul.items')?.remove();
      cardRef.querySelector('div.banner')?.classList.remove('is--hidden');
      cardRef.classList.add('looted');
    } else {
      cardRef.classList.remove('looted');
    }

    cardRef.classList.toggle('infested', object.infested);
    cardRef.classList.toggle('zombieshere', object.zednearby);

    if (object.distance > 1) {
      cardRef.querySelector('.distance').textContent = Math.round(object.distance * 4.4) + ' min';
      if (!object.inreach) Cooking.end(cardRef);
    } else {
      cardRef.querySelector('.distance').textContent = 'Here';
    }
  },

  deactivateCard: async function (cardId) {
    await TimingUtils.wait(300);

    const object = Props.getObject(cardId);
    const cardRef = document.getElementById(cardId);
    if (!cardRef) return;

    if (object.active) {
      // if for some rare reason the object became active again, return
      return;
    }

    const { left: sourceLeft, top: sourceTop } = this.getSourcePosition(cardId);
    cardRef.style.left = sourceLeft + 'px';
    cardRef.style.top = sourceTop + 'px';
    cardRef.style.transform = 'scale(0.4)';
    cardRef.style.opacity = 0;
    cardRef.dataset.atSource = 'true';

    await TimingUtils.wait(300);

    if (object.active) {
      // if for some rare reason the object became active again, return
      return;
    }

    if (object.group === 'event') {
      object.removed = true;
    } else {
      cardRef.classList.add('is--hidden');
      cardRef.style.opacity = 1;
    }
  },

  updateCardActions: function (cardId) {
    const object = Props.getObject(cardId);
    const cardRef = document.getElementById(cardId);

    object.actions?.forEach(action => {
      let actionRef = cardRef.querySelector('ul.actions li.' + action.id);
      if (action.locked) {
        if (!object.inreach) {
          actionRef.querySelector('.additional-locked').textContent = 'Too far away';
        } else if (action.energy && PlayerManager.getProp('energy') + action.energy < 0) {
          actionRef.querySelector('.additional-locked').textContent =
            Math.abs(action.energy) + ' energy needed';
        } else if (object.zednearby) {
          actionRef.querySelector('.additional-locked').textContent = 'Hostiles nearby';
        } else if (object.infested && (action.id === 'rest' || action.id === 'sleep')) {
          actionRef.querySelector('.additional-locked').textContent = 'Infested';
        } else if (ActionsManager.getActionLabelIfLocked(action.id)) {
          actionRef.querySelector('.additional-locked').textContent =
            ActionsManager.getActionLabelIfLocked(action.id);
        } else if (action.id === 'equip') {
          if (WeaponsManager.getWeaponTotal() >= 2) {
            actionRef.querySelector('.additional-locked').textContent = 'No free space';
          } else {
            actionRef.querySelector('.additional-locked').textContent = 'Can carry only one';
          }
        } else if (object.ready === false) {
          /* ready can be explicitly set to false for some objects, so check for false instead of falsy */
          actionRef.querySelector('.additional-locked').textContent = 'Not ready yet';
        } else {
          actionRef.querySelector('.additional-locked').textContent = 'Locked';
        }
        actionRef.classList.add('locked');
      } else {
        actionRef.classList.remove('locked');
      }
      if (
        (action.id === 'search' || action.id === 'cut') &&
        (object.dead === false || object.locked === true)
      ) {
        actionRef.classList.add('is--hidden');
      } else {
        actionRef.classList.remove('is--hidden');
      }
      // doggy card spawns new when dead, so here is the safest place to remove the actions
      if (object.dead && object.name === 'doggy') {
        Cards.removeAction('pet', cardRef, object);
        Cards.removeAction('scare', cardRef, object);
      }
      if (action.critical) {
        actionRef.classList.add('critical');
        actionRef.querySelector('span.text').innerHTML =
          '<span class="material-symbols-outlined alert">release_alert</span> ' + action.label;
      } else {
        actionRef.classList.remove('critical');
        actionRef.querySelector('span.text .alert')?.remove();
      }
      if (action.id === 'attack') {
        const zedsNearby = ObjectState.findAllZedsNearObject(object.x, object.y);
        if (zedsNearby.length > 1) {
          let discovered = 0,
            undiscovered = 0;
          zedsNearby.forEach(zedId => {
            const object = Props.getObject(zedId);
            if (object.discovered) {
              discovered++;
            } else {
              undiscovered++;
            }
          });
          actionRef.classList.add('critical');
          actionRef.querySelector('span.text').innerHTML =
            '<span class="material-symbols-outlined alert">release_alert</span> ' +
            action.label +
            ' (' +
            discovered +
            (undiscovered > 0 ? '+?' : '') +
            ')';
        } else {
          actionRef.classList.remove('critical');
          actionRef.querySelector('span.text').innerHTML = action.label;
        }
      }
      if (action.id === 'cook') {
        const activeRecipes = RecipesManager.numberOfActiveCookingRecipes();
        if (activeRecipes > 0) {
          actionRef.querySelector('span.text').innerHTML =
            action.label + ' (' + activeRecipes + ')';
        } else {
          actionRef.querySelector('.additional-locked').textContent = 'Ingredients missing';
          actionRef.classList.add('locked');
        }
        if (activeRecipes !== action.amount) {
          action.amount = activeRecipes;
          this.cookingChangeFeedback(cardRef);
        }
      }
      if (action.id === 'talk') {
        const numberOfDialogs = NpcManager.getNpcDialogEventIds(
          object.name,
          MapManager.currentMapKey
        ).length;
        if (numberOfDialogs > 0) {
          actionRef.querySelector('span.text').innerHTML = action.label + ` (${numberOfDialogs})`;
        } else {
          actionRef.querySelector('span.text').textContent = action.label;
          actionRef.querySelector('.additional-locked').textContent = 'Nothing for now';
          actionRef.classList.add('locked');
        }
      }
    });
  },

  cookingChangeFeedback: async function (cardRef) {
    cardRef.classList.add('indicate-change');
    await TimingUtils.waitForTransition(cardRef);
    await TimingUtils.wait(100);
    cardRef.classList.remove('indicate-change');
  },

  removeCard: async function (cardId) {
    const cardRef = document.getElementById(cardId);
    if (!cardRef) return;

    Map.removeObjectIconById(cardId);

    cardRef.classList.add('remove');
    await TimingUtils.wait(300);
    cardRef.remove();
  },

  setCardDeckVerticalPosition: function () {
    const playerPosition = Player.getPlayerPosition();

    // decide position top or bottom
    if (playerPosition.y < 15) {
      cardsContainer.classList.add('cards-at-bottom');
      document.getElementById('character')?.classList.add('character-at-top');
    } else {
      cardsContainer.classList.remove('cards-at-bottom');
      document.getElementById('character')?.classList.remove('character-at-top');
    }
  },

  getActiveCardDeckSize: function (cardDeck) {
    let activeCardDeckSize = 0;

    for (const card of cardDeck || []) {
      const object = Props.getObject(card.id);
      if (!object.removed && object.active) {
        activeCardDeckSize += 1;
      }
    }

    return activeCardDeckSize;
  },

  isObjectMatchingFilter: function (object) {
    const filter = CardsManager.getCardDeckFilter();

    if (filter === 'all') {
      return true;
    } else if (filter === 'zombies' && object.group === 'zombie') {
      return true;
    } else if (
      filter === 'buildings' &&
      object.group === 'building' &&
      object.name !== 'small-tree' &&
      object.name !== 'big-tree' &&
      object.name !== 'field'
    ) {
      return true;
    } else if (filter === 'loot' && object.looted === false) {
      return true;
    } else if (
      filter === 'trees' &&
      object.group === 'building' &&
      (object.name === 'small-tree' || object.name === 'big-tree' || object.name === 'field')
    ) {
      return true;
    }

    return false;
  },

  getFilteredCardDeckSize: function (cardDeck) {
    if (!CardsManager.isCardDeckFilterActive()) {
      return this.getActiveCardDeckSize(cardDeck);
    }

    let filteredCardDeckSize = 0;

    for (const card of cardDeck || []) {
      const object = Props.getObject(card.id);
      if (!object.removed && object.active && this.isObjectMatchingFilter(object)) {
        filteredCardDeckSize += 1;
      }
    }

    return filteredCardDeckSize;
  },

  updateCardDeckMarkup: function () {
    const cardDeck = CardsManager.getCardDeck();
    if (!cardDeck || cardDeck.length === 0) return;

    const sharedDeckState = {
      activeCardDeckSize: this.getActiveCardDeckSize(cardDeck),
      filteredCardDeckSize: this.getFilteredCardDeckSize(cardDeck),
      activeCardIndex: 0,
      cardLeftPosition: 0,
    };

    this.setCardDeckVerticalPosition();

    let index = 0;

    cardDeck.forEach((card, i) => {
      const cardId = card.id;
      const object = Props.getObject(cardId);

      if (!object.removed) {
        if (object.active) {
          const cardRef = document.getElementById(cardId);
          cardRef.classList.remove('is--hidden');

          if (CardsManager.isCardDeckFilterActive() && !this.isObjectMatchingFilter(object)) {
            cardRef.classList.add('out-of-queue');
            const targetLeft = (parseInt(cardRef.style.left) || 0) - 100;
            cardRef.style.left = (targetLeft < 0 ? 0 : targetLeft) + 'px';
            return;
          }

          index += 1;

          // move new cards into place
          this.moveNewCardIntoPlace(cardId, index, sharedDeckState);
          // handle several card states like locked, looted, infested, distance
          this.handleCardStates(cardId);
        }

        // deactivate cards
        if (!object.active) {
          this.deactivateCard(cardId, i, sharedDeckState);
        }
      }

      // update actions
      this.updateCardActions(cardId);

      if (object.removed) {
        this.removeCard(cardId);
      }
    });

    const filteredOutCardsInfo = cardsContainer.querySelector('.cards-filter-out');
    if (this.getActiveCardDeckSize(cardDeck) > CARD_DECK_LIMIT) {
      CardsManager.setCardDeckFilterActive(true);
      cardsContainer.classList.add('filter-active');
      Cards.updateCardsFilterButtons();
    } else {
      CardsManager.setCardDeckFilterActive(false);
      CardsManager.setCardDeckFilter('all');
      cardsContainer.classList.remove('filter-active');
    }

    if (index > CARD_DECK_LIMIT) {
      filteredOutCardsInfo.classList.remove('out');
      filteredOutCardsInfo.textContent = `+${index - CARD_DECK_LIMIT}`;
    } else {
      filteredOutCardsInfo.textContent = '0';
      filteredOutCardsInfo.classList.add('out');
    }
  },

  showActionFeedback: function (cardId, actionLabel) {
    const cardRef = Cards.getCardById(cardId);
    if (cardRef) {
      /* hide actions and show feedback */
      cardRef.querySelector('div.banner')?.classList.add('is--hidden');
      cardRef.querySelector('ul.actions')?.classList.add('is--hidden');
      if (cardRef.querySelector('p.activity') !== null) {
        cardRef.querySelector('p.activity').textContent = actionLabel;
        cardRef.querySelector('p.activity')?.classList.remove('is--hidden');
        /* hide "dead" banner while activity is shown */
        cardRef.querySelector('div.dead')?.classList.add('is--hidden');
        cardRef.querySelector('div.felled')?.classList.add('is--hidden');
      }
    }
  },

  hideActionFeedback: function (cardRef) {
    if (cardRef) {
      if (cardRef.querySelector('p.activity')) {
        cardRef.querySelector('p.activity').textContent = '';
        cardRef.querySelector('p.activity').classList.add('is--hidden');
        /* show "dead" banner when activity has finished */
        cardRef.querySelector('div.dead')?.classList.remove('is--hidden');
        cardRef.querySelector('div.felled')?.classList.remove('is--hidden');
      }
      cardRef.querySelector('ul.actions')?.classList.remove('is--hidden');
      if (cardRef.querySelector('ul.items')?.classList.contains('is--hidden')) {
        cardRef.querySelector('div.banner')?.classList.remove('is--hidden');
      }
    }
  },
};
