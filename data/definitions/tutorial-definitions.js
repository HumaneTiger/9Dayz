// @ts-check

/**
 * @typedef {Object} TutorialEvent
 * @property {string} title
 * @property {string} text
 * @property {boolean} [showAlways]
 * @property {string} [highlightObjects]
 * @export
 */

/**
 * @typedef {Object} SpecialEvent
 * @property {string} title
 * @property {string} text
 * @property {string} [highlightObjects]
 * @export
 */

/**
 * @typedef {Object} TutorialDefinition
 * @property {Record<string, TutorialEvent>} events
 * @property {Record<string, SpecialEvent>} specialEvents
 * @export
 */

/*
todo:
- end tutorial at the barricades (clear barricades with axe and remove it)
*/

export default {
  events: {
    '19-37-a': {
      title: 'Out Of Supplies',
      text: 'When news about the infection hit the town, panic spread quickly. You bugged out immediately and came here to your safe house. After two weeks you are now running out of supplies.',
    },
    '19-37-b': {
      title: 'First Steps',
      text: 'Search your cabin. There should be some few tools and supplies left. Then check your <u>I</u>nventory and head towards the street.<br><img src="./img/icons/wasd.png">',
    },
    '21-37': {
      title: 'Gather',
      text: 'There are some trees growing here. You should look around them for useful things and pick everything up. Watch your stats - hunger and thirst are a constant threat in this broken world.',
      highlightObjects: 'tree',
    },
    '23-37': {
      title: 'Your Neighbor',
      text: "Opposite the street is your neighbor's house. He is an old Captain and you became friends over the years. You both barricaded the street when you arrived here. Go over to his house to check on him.",
    },
    '20-37': {
      // '23-30'
      title: 'And So It Begins',
      text: "Beyond these barricades, the world has become a dangerous place. You have to survive and reach the Captain's ship in the North within 9 days.",
    },
    '23-32-a': {
      title: 'Zombie 101',
      text: 'Try to lure single Zeds towards you. An Attack will cause others in the area join the fight. When you walk right into them, they  will attack you first.',
      highlightObjects: 'zombie',
    },
    '23-32-b': {
      title: 'Be prepared',
      text: 'Any weapon is better than no weapon. Check your inventory. Sharp sticks, tools or stones are good – true weapons are better. Check item properties in the Almanac.',
      highlightObjects: 'weapon',
    },
    '23-40-a': {
      title: 'Too late',
      text: 'No ship in sight. The Captain must have left already. Well, since you are here, might as well catch some fish and cook them.<br><img src="./img/tutorial/cooking.png" width="100%" height="auto">',
    },
    '23-40-b': {
      title: 'Locked',
      text: 'The content of the shed should help you craft a fishing rod and campfire. An axe is needed to break the locked door. Or maybe you find the key?<br><img src="./img/card/status-locked.png">',
      highlightObjects: 'container',
    },
    /* won't work in tutorial mode any more */
    '10-44': {
      title: 'A companion!',
      text: '<img src="./img/animals/doggy-portrait.png"><br>A small dog is bravely facing one of these monsters! He looks like he could be a little down.',
      showAlways: true,
      highlightObjects: 'animal',
    },
    '18-29': {
      title: 'The Horde!',
      text: 'You see a huge horde of Zombies slowly shambling across the street. At this speed it will take days before they are gone. You better turn around and search for an alternative route!',
      showAlways: true,
      highlightObjects: 'zombie',
    },
    '30-8': {
      title: 'Ahoi!',
      text: "After all the hardships you made it to the ship in time! You're standing on the dock and see your friend, the Captain, leaning over the railing waving at you.",
      showAlways: true,
    },
  },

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
