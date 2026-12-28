import Audio from '../audio.js';
import Props from '../props.js';
import { InventoryManager } from '../core/index.js';
import simulateGathering from './simulate-gathering.js';
import RngUtils from '../utils/rng-utils.js';
import Cards from '../cards.js';
import CardsMarkup from '../cards-markup.js';

export default async function simulateCuttingDown(cardId, time, energy) {
  Audio.sfx('chop-wood');
  Audio.sfx('chop-wood', 800);
  Audio.sfx('chop-wood', 1600);

  const cardRef = Cards.getCardById(cardId);

  const object = Props.getObject(cardId);
  object.items = [
    { name: 'stump', amount: 1 },
    { name: 'branch', amount: 2 + Math.round(RngUtils.cuttingTreeRNG.random() - 0.25) },
    { name: 'straw-wheet', amount: Math.round(RngUtils.cuttingTreeRNG.random() - 0.25) },
  ];
  object.looted = false;

  CardsMarkup.refreshItemMarkup(cardId);

  if (InventoryManager.inventoryContains('improvised-axe')) {
    Props.addWeaponToInventory('improvised-axe', 0, { durability: -1 });
  } else if (InventoryManager.inventoryContains('axe')) {
    Props.addWeaponToInventory('axe', 0, { durability: -1 });
  }

  await simulateGathering(cardId, time, energy);

  object.felled = true;
  cardRef.classList.add('felled');
  /* other actions are obsolete when the tree has been felled */
  Cards.removeAction('gather', cardRef);
}
