// @ts-check

/**
 * @typedef {Object} SpecialEvent
 * @property {string} title
 * @property {string} text
 * @property {string} [highlightObjects]
 * @export
 */

/**
 * @typedef {Object} TutorialDefinition
 * @property {Record<string, SpecialEvent>} specialEvents
 * @export
 */

export default {
  specialEvents: {
    infestation: {
      title: 'Infestation',
      text: 'The building is infested by giant rats! Scout the place before searching to avoid an immediate confrontation.<br><img src="./img/card/status-infested.png">',
      highlightObjects: 'house',
    },
    'locked-car': {
      title: 'Locked Car',
      text: 'The owners of the car left it locked. You need to smash the windows with an axe or stone to get in.<br>You might also find the keys with some luck.<img src="./img/card/status-locked.png">',
      highlightObjects: 'car',
    },
    'hostiles-nearby': {
      title: 'Hostiles nearby',
      text: 'You won\'t be able to enter many place until you\'ve taken care of all hostiles nearby.<br><img src="./img/card/status-zombies.png">',
      highlightObjects: 'zombie',
    },
    crafting: {
      title: 'Crafting',
      text: 'You collected the right resources to craft an Improvised Axe. The Axe is an extremely versatile, useful tool and weapon.<br><br><img src="./img/actions/craft.png">',
    },
    corpse: {
      title: 'Blessing in disguise',
      text: 'Not all were rising back from the dead.<br>When chaos broke out, those few who were lucky enough not to have been infected before dying, just stayed dead.',
      highlightObjects: 'corpse',
    },
    'rat-fight': {
      title: 'Taking a bite',
      text: 'When a rat attacks, it will steal food from your inventory to improve its defense. When there is no food left, it will attack you instead.',
      highlightObjects: 'creature',
    },
    'dead-animal': {
      title: 'Bon Appétit',
      text: 'Dead animals give some good meal, when being cutted into pieces and roasted over a fireplace. Just get over the disgust.<br><img src="./img/items/meat.PNG">',
      highlightObjects: 'creature',
    },
    'low-energy': {
      title: 'Worn-out',
      text: 'Your energy is low.<br>Most actions consume a certain amount of Energy. Make sure to eat high-quality food and find a place to rest or sleep. Low energy gives penalties in battles.',
    },
    'meeting-again': {
      title: 'Captain',
      text: '"Nice to see you in one piece! Rough out there, but we made it. This rusty bucket is ready to sail us down the river. Just needs a bit of fuel and we can get out of here."',
    },
    'another-town': {
      title: 'Captain',
      text: '"There is a small town to the West, you just have to get off the boat and follow the road. Or we can set sails right away and leave this place, it\'s up to you my friend."',
    },
    signpost: {
      title: 'Signpost',
      text: 'Signposts point to the next places and towns. Reading them will also create a checkpoint which saves your progress (not in tutorial).<br><img src="./img/tutorial/signpost.png">',
      highlightObjects: 'signpost',
    },
    'check-the-beach': {
      title: 'Check the Coast',
      text: "The letter is from this morning... Maybe the Captain hasn't left yet and the ship is still anchored at the bay?",
    },
    'first-inventory': {
      title: 'Almanac',
      text: 'The Almanac provides details about all items.<br><img src="./img/almanac/almanac.png"><br>Just right-click item slots and crafting buttons.',
    },
  },
};
