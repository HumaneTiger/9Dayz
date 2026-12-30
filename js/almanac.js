import Props from './props.js';
import { ItemUtils, RecipeDefinitions } from '../data/index.js';
import {
  EventManager,
  EVENTS,
  CharacterManager,
  AlmanacManager,
  WeaponsManager,
} from './core/index.js';

const almanacContainer = document.getElementById('almanac');
const markupSection = almanacContainer.querySelector('div.markup');
const contentParagraph = almanacContainer.querySelector('p.content');
const statsParagraph = almanacContainer.querySelector('p.stats');
const cookingParagraph = almanacContainer.querySelector('p.cooking');
const craftingParagraph = almanacContainer.querySelector('p.crafting');
const battlesParagraph = almanacContainer.querySelector('p.battles');
const weaponUpgradeParagraph = almanacContainer.querySelector('p.weapon-upgrades');
const craftingRecipes = RecipeDefinitions.craftingRecipes;
const cookingRecipes = RecipeDefinitions.cookingRecipes;

let almanacHistory = [];

let almDragMode = false;
let almDragEl = null;
let almStartPosX = 0;
let almStartPosY = 0;

export default {
  init: function () {
    almanacContainer.addEventListener('mousedown', this.handleAlmanacAction.bind(this));
    document.body.addEventListener('mousedown', this.handleAlmanacOpenPage.bind(this));
    almanacContainer.addEventListener('pointerdown', this.handleAlmanacDragStart.bind(this));
    document.body.addEventListener('pointermove', this.handleAlmanacDragMove.bind(this));
    document.body.addEventListener('pointerup', this.handleAlmanacDragEnd.bind(this));
    // EVENT: React to first item of a kind being added to inventory to make it known in almanac
    EventManager.on(EVENTS.FIRST_ITEM_ADDED, ({ item }) => {
      AlmanacManager.makeContentKnown(item);
      this.updatePage();
    });
  },

  addIndexItem: function (content, pagesContainer) {
    const listItem = document.createElement('li');
    const linkItem = document.createElement('span');
    linkItem.href = '#';
    linkItem.textContent = ItemUtils.extractItemName(content);
    linkItem.classList.add('keyword');
    linkItem.dataset.content = content;
    listItem.appendChild(linkItem);
    pagesContainer.appendChild(listItem);
  },

  fillIndexPage: function () {
    const knownPagesContainer = almanacContainer.querySelector('.known-pages');
    const unknownPagesContainer = almanacContainer.querySelector('.unknown-pages');
    knownPagesContainer.innerHTML = '';
    unknownPagesContainer.innerHTML = '';
    AlmanacManager.getAllAlmanacPageNames().forEach(pageName => {
      if (pageName === 'index') {
        return;
      }
      if (AlmanacManager.isContentKnown(pageName)) {
        this.addIndexItem(pageName, knownPagesContainer);
      } else {
        this.addIndexItem(pageName, unknownPagesContainer);
      }
    });
  },

  open: function (refElement, parentElement) {
    this.showPage('index', refElement, parentElement);
  },

  close: function (force) {
    if (force || !almanacContainer.classList.contains('repos')) {
      almanacContainer.classList.remove('repos');
      almanacContainer.classList.add('out');
      almanacContainer.dataset.item = '';
      almanacContainer.removeAttribute('style');
    }
  },

  isOpen: function () {
    return (
      !almanacContainer.classList.contains('out') || almanacContainer.classList.contains('repos')
    );
  },

  /* handles all triggers which open almanac pages via right-click */
  handleAlmanacOpenPage: function (ev) {
    const target = ev.target;
    const rightMouseButton = ev.button === 2;

    if (!rightMouseButton) {
      return;
    }

    // click on item inventory slots
    const inventoryContainer = target.closest('#inventory');
    const inventoryItemSlot = target.closest('.slot');
    if (inventoryContainer && inventoryItemSlot) {
      if (
        inventoryItemSlot.classList.contains('active') ||
        inventoryItemSlot.classList.contains('inactive')
      ) {
        const item = inventoryItemSlot.dataset.item;
        this.showPage(item, inventoryItemSlot, inventoryContainer);
      }
      return;
    }

    // ui property pages
    const clickProperty = target.closest('#properties');
    if (clickProperty) {
      const property = target.closest('li');
      if (property?.classList.contains('health')) {
        this.showPage('health', property, document.getElementById('properties'));
      } else if (property?.classList.contains('food')) {
        this.showPage('food', property, document.getElementById('properties'));
      } else if (property?.classList.contains('thirst')) {
        this.showPage('thirst', property, document.getElementById('properties'));
      } else if (property?.classList.contains('energy')) {
        this.showPage('energy', property, document.getElementById('properties'));
      }
      return;
    }

    // character pages
    // equipped weapon pages
    const characterContainer = target.closest('#character');
    const characterSlotContainer = target.closest('.card');
    if (characterContainer && characterSlotContainer) {
      if (characterSlotContainer.dataset.item) {
        this.showPage(
          characterSlotContainer.dataset.item,
          characterSlotContainer,
          characterContainer
        );
      } else if (characterSlotContainer.classList.contains('slot-hero')) {
        this.showPage(Props.getGameProp('character'), characterSlotContainer, characterContainer);
      }
      return;
    }

    // card loot item slot pages
    const cardContainer = target.closest('.card');
    const itemContainer = target.closest('li.item:not(.is--hidden)');
    if (cardContainer && itemContainer) {
      const itemName = itemContainer.dataset.item;
      AlmanacManager.makeContentKnown(itemName);
      this.showPage(itemName, itemContainer.closest('ul.items'), cardContainer);
      return;
    }

    // cooking ingredient slot pages
    const cookingContainer = target.closest('.card.cooking-mode');
    const cookingItemSlot = target.closest('.slot');
    if (cookingContainer && cookingItemSlot) {
      if (
        cookingItemSlot.classList.contains('active') ||
        cookingItemSlot.classList.contains('inactive')
      ) {
        const item = cookingItemSlot.dataset?.item;
        if (item !== undefined) {
          AlmanacManager.makeContentKnown(item);
          this.showPage(item, cookingItemSlot, cookingContainer);
        }
      }
      return;
    }

    // crafting action button pages
    const craftContainer = target.closest('#craft');
    const craftingActionButton = target.closest('.button-craft');
    if (craftContainer && craftingActionButton) {
      const item = craftingActionButton.dataset.item;
      this.showPage(item, craftingActionButton, craftContainer);
    }
  },

  handleAlmanacDragStart: function (ev) {
    const target = ev.target;
    const leftMouseButton = ev.button === 0;
    if (!leftMouseButton) {
      return;
    }
    if (!almDragMode && target.classList.contains('title')) {
      almDragMode = true;
      almDragEl = almanacContainer;
      almDragEl.classList.add('grabbed');
      almStartPosX = ev.clientX;
      almStartPosY = ev.clientY;
    }
  },

  handleAlmanacDragMove: function (ev) {
    ev.stopPropagation();
    if (!almDragMode) {
      return;
    }
    if (almDragEl) {
      const scale = Props.getGameProp('scaleFactor');
      const deltaX = (almStartPosX - ev.clientX) / scale;
      const deltaY = (almStartPosY - ev.clientY) / scale;
      almStartPosX = ev.clientX;
      almStartPosY = ev.clientY;
      almDragEl.style.left = almDragEl.offsetLeft - deltaX + 'px';
      almDragEl.style.top = almDragEl.offsetTop - deltaY + 'px';
    }
  },

  handleAlmanacDragEnd: function () {
    if (!almDragMode) {
      return;
    }
    almDragEl.classList.remove('grabbed');
    almDragEl.classList.add('repos');
    almDragMode = false;
    almDragEl = null;
  },

  /* handles all action button clicks inside the almanac */
  handleAlmanacAction: function (ev) {
    const target = ev.target;
    const leftMouseButton = ev.button === 0;

    if (!(leftMouseButton && target.closest(`#${almanacContainer.id}`))) {
      return;
    }

    const itemReference = target.closest('span.keyword');
    const backButton = target.closest('.back-button');
    const closeButton = target.closest('.close-button');

    if (closeButton) {
      this.close(true);
    }

    if (backButton) {
      if (almanacHistory.length > 1) {
        almanacHistory.pop(); // last element is current item
        const prevPage = almanacHistory.pop();
        this.showPage(prevPage[0]);
      }
      this.updateNavigation();
    }

    if (itemReference) {
      if (itemReference.dataset?.item) {
        this.showPage(itemReference.dataset?.item, 'item');
      } else if (itemReference.dataset?.content) {
        this.showPage(itemReference.dataset?.content, 'content');
      }
    }
  },

  renderItemPageContent: function (item) {
    const itemProps = Props.isWeapon(item)
      ? WeaponsManager.getWeaponProps(item)
      : Props.calcItemProps(item);
    // update motive image for both types
    const imgSubPath = !Props.isWeapon(item) ? 'items' : 'weapons';
    const imgExtension = !Props.isWeapon(item) ? 'PNG' : 'png';
    almanacContainer
      .querySelector('img.motive')
      .setAttribute('src', `./img/${imgSubPath}/${item}.${imgExtension}`);

    if (AlmanacManager.isContentKnown(item)) {
      // stats
      if (itemProps) {
        if (itemProps.food || itemProps.drink || itemProps.energy) {
          let itemMods = CharacterManager.getItemModifier(Props.getGameProp('character'), item);
          let itemFood = itemProps.food,
            itemDrink = itemProps.drink,
            itemEnergy = itemProps.energy || 0;
          if (itemMods !== undefined && itemMods[0] !== 0) {
            itemFood +=
              '<small>(' + (itemMods[0] > 0 ? '+' + itemMods[0] : itemMods[0]) + ')</small>';
          }
          if (itemMods !== undefined && itemMods[1] !== 0) {
            itemDrink +=
              '<small>(' + (itemMods[1] > 0 ? '+' + itemMods[1] : itemMods[1]) + ')</small>';
          }
          if (itemMods !== undefined && itemMods[2] !== 0) {
            itemEnergy +=
              '<small>(' + (itemMods[2] > 0 ? '+' + itemMods[2] : itemMods[2]) + ')</small>';
          }
          let propsText =
            'This item satisfies <span class="keyword" data-content="food">' +
            itemFood +
            ' Hunger</span> and <span class="keyword" data-content="thirst">' +
            itemDrink +
            ' Thirst</span>.';
          if (itemProps.energy) {
            propsText =
              propsText +
              ' It provides <span class="keyword" data-content="energy">' +
              itemEnergy +
              ' Energy</span>.';
          }
          statsParagraph.innerHTML = propsText;
          statsParagraph.classList.remove('is--hidden');
        }
        if (
          (itemProps.damage !== undefined || itemProps.attack !== undefined) &&
          (itemProps.protection !== undefined || itemProps.defense !== undefined)
        ) {
          let battleText = `In Battles 
            <span class="keyword" data-item="${item}">${ItemUtils.extractItemName(item)}</span>
            deals
            <span class="keyword" data-content="battle">${itemProps.damage ?? itemProps.attack} Damage</span>
            and offers
            <span class="keyword" data-content="battle">${itemProps.protection ?? itemProps.defense} Protection</span>.`;
          battlesParagraph.innerHTML = battleText;
          battlesParagraph.classList.remove('is--hidden');
        }
      }
      // check if cooking recipe
      const cookingTexts = [];
      for (const recipe in cookingRecipes) {
        const ingredients = cookingRecipes[recipe].slice(0, 2);
        if (
          recipe === item ||
          ingredients.some(
            ingredient =>
              ingredient === item ||
              RecipeDefinitions.ingredientVariants[ingredient]?.includes(item)
          )
        ) {
          const ingredientText = ingredient => {
            if (RecipeDefinitions.ingredientVariants[ingredient]) {
              return ItemUtils.extractItemName(ingredient);
            }
            return `<span class="keyword" data-item="${ingredient}">${ItemUtils.extractItemName(ingredient)}</span>`;
          };
          cookingTexts.push(
            `<span class="keyword" data-item="${recipe}">${ItemUtils.extractItemName(recipe)}</span> can be ${cookingRecipes[recipe][3]}ed over <span class="keyword" data-content="fireplace">fire</span> with ` +
              `${ingredientText(ingredients[0])} and ${ingredientText(ingredients[1])}.`
          );
        }
      }
      if (cookingTexts.length) {
        cookingParagraph.innerHTML = cookingTexts.join(' ');
        cookingParagraph.classList.remove('is--hidden');
      }
      // check if crafting recipe
      for (const recipe in craftingRecipes) {
        if (recipe === item || craftingRecipes[recipe].items.flat().includes(item)) {
          let craftingText = `<span class="keyword" data-item="${recipe}">${ItemUtils.extractItemName(recipe)}</span> can be crafted from `;
          for (const [i, recipeItem] of craftingRecipes[recipe].items.entries()) {
            craftingText =
              craftingText +
              `<span class="keyword" data-item="${recipeItem[0]}">${ItemUtils.extractItemName(recipeItem[0])}</span>`;
            if (recipeItem[1] !== undefined) {
              craftingText =
                craftingText +
                ` or <span class="keyword" data-item="${recipeItem[1]}">${ItemUtils.extractItemName(recipeItem[1])}</span>`;
            }
            if (i < craftingRecipes[recipe].items.length - 1) {
              craftingText += ' and ';
            } else {
              craftingText += '.';
            }
          }
          if (craftingRecipes[recipe].exclusive) {
            craftingText += ` You can only hold one of these at a time.`;
          }
          craftingParagraph.innerHTML = craftingText;
          craftingParagraph.classList.remove('is--hidden');
        }
      }
      // check if weapon upgrade
      const weaponPropsUpgrades = Props.getWeaponPropsUpgrades();
      let weaponUpgradeText;
      for (const weaponUpgrade in weaponPropsUpgrades) {
        if (
          weaponPropsUpgrades[weaponUpgrade].attack?.item === item ||
          weaponPropsUpgrades[weaponUpgrade].defense?.item === item ||
          weaponPropsUpgrades[weaponUpgrade].durability?.item === item
        ) {
          if (!weaponUpgradeText) weaponUpgradeText = `Can be used to improve`;
          weaponUpgradeText += ` <span class="keyword" data-item="${weaponUpgrade}">${ItemUtils.extractItemName(weaponUpgrade)}</span>,`;
        }
      }
      if (weaponUpgradeText) {
        weaponUpgradeParagraph.innerHTML = weaponUpgradeText.replace(/.$/, '.');
        weaponUpgradeParagraph.classList.remove('is--hidden');
      }
    } else {
      almanacContainer.querySelector('img.motive').classList.add('unknown');
      contentParagraph.innerHTML = "You haven't discovered this item yet.";
      contentParagraph.classList.remove('is--hidden');
    }
  },

  renderContentPageContent: function (item) {
    if (AlmanacManager.isContentKnown(item)) {
      almanacContainer
        .querySelector('img.motive')
        .setAttribute('src', AlmanacManager.getAlmanacContentPage(item).motive);
      markupSection.innerHTML = AlmanacManager.getAlmanacContentPage(item).markup;
      markupSection.classList.remove('is--hidden');
    } else {
      almanacContainer
        .querySelector('img.motive')
        .setAttribute('src', AlmanacManager.getAlmanacContentPage(item).motive);
      almanacContainer.querySelector('img.motive').classList.add('unknown');
      contentParagraph.innerHTML = "You haven't discovered this item yet.";
      contentParagraph.classList.remove('is--hidden');
    }
  },

  positionAlmanacContainer: function (refElem, parentElem) {
    if (!(refElem instanceof Element) || !(parentElem instanceof Element)) {
      return;
    }
    if (almanacContainer.classList.contains('repos')) {
      return;
    }
    const scale = Props.getGameProp('scaleFactor');
    const viewportRect = document.getElementById('viewport').getBoundingClientRect();
    const refRect = refElem.getBoundingClientRect();
    const almWidth = almanacContainer.offsetWidth;
    const almHeight = almanacContainer.offsetHeight;

    // center horizontally on the reference element
    const refGameCenterX = (refRect.left + refRect.width / 2 - viewportRect.left) / scale;
    const maxLeft = (window.innerWidth - viewportRect.left) / scale - almWidth;
    const left = Math.max(0, Math.min(refGameCenterX - almWidth / 2, maxLeft));

    // place below if ref element is in the top half of the screen, otherwise above
    const refMidY = refRect.top + refRect.height / 2;
    const placeBelow = refMidY < window.innerHeight / 2;
    const refGameBottom = (refRect.bottom - viewportRect.top) / scale;
    const refGameTop = (refRect.top - viewportRect.top) / scale;
    const top = placeBelow ? refGameBottom + 5 : refGameTop - almHeight - 5;

    almanacContainer.style.left = left + 'px';
    almanacContainer.style.top = Math.max(0, top) + 'px';
  },

  resetAlmanacPageContent: function () {
    almanacContainer.querySelector('img.motive').classList.remove('unknown');
    markupSection.classList.add('is--hidden');
    contentParagraph.classList.add('is--hidden');
    statsParagraph.classList.add('is--hidden');
    almanacContainer.classList.remove('out');
    cookingParagraph.classList.add('is--hidden');
    craftingParagraph.classList.add('is--hidden');
    battlesParagraph.classList.add('is--hidden');
    weaponUpgradeParagraph.classList.add('is--hidden');
  },

  showPage: function (item, refElem, parentElem) {
    if (almanacContainer.dataset?.item !== item) {
      almanacContainer.dataset.item = item;

      this.updatePage();
      this.positionAlmanacContainer(refElem, parentElem);

      if (item === 'index') {
        this.fillIndexPage();
      }

      if (!almanacHistory.length || almanacHistory.at(-1)[0] !== item) {
        almanacHistory.push([item]);
        this.updateNavigation();
      }
    }
  },

  updatePage: function () {
    const item = almanacContainer.dataset.item;
    if (!item) {
      return;
    }
    // set title text
    almanacContainer.querySelector('h3').textContent = ItemUtils.extractItemName(item);
    this.resetAlmanacPageContent();
    if (AlmanacManager.getAlmanacContentPage(item) === undefined) {
      this.renderItemPageContent(item);
    } else {
      this.renderContentPageContent(item);
    }
  },

  updateNavigation: function () {
    if (almanacHistory.length > 1) {
      almanacContainer.querySelector('.back-button').classList.remove('is--hidden');
    } else {
      almanacContainer.querySelector('.back-button').classList.add('is--hidden');
    }
  },
};
