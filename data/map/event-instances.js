// @ts-check

/**
 * @typedef {Object} MapEvent
 * @property {number} x
 * @property {number} y
 * @property {string} title
 * @property {string} text
 * @property {string} [highlightObjects]
 * @export
 */

/** @type {Record<string, MapEvent[]>} */
export default {
  start: [
    {
      x: 10,
      y: 44,
      /* TODO: Needs dynamic setup for all characters except furbuddy */
      title: 'A companion!',
      text: '<img src="./img/animals/doggy-portrait.png"><br>A small dog is bravely facing one of these monsters! He looks like he could be a little down.',
      highlightObjects: 'animal',
    },
    {
      x: 18,
      y: 29,
      title: 'The Horde!',
      text: 'You see a huge horde of Zombies slowly shambling across the street. At this speed it will take days before they are gone. You better turn around and search for an alternative route!',
      highlightObjects: 'zombie',
    },
    {
      x: 30,
      y: 8,
      title: 'Ahoi!',
      text: "After all the hardships you made it to the ship in time! You're standing on the dock and see your friend, the Captain, leaning over the railing waving at you.",
    },
  ],
  tutorial: [
    {
      x: 19,
      y: 37,
      title: 'Out Of Supplies',
      text: 'When news about the infection hit the town, panic spread quickly. You bugged out immediately and came here to your safe house. After two weeks you are now running out of supplies.',
    },
    {
      x: 19,
      y: 37,
      title: 'First Steps',
      text: 'Search your cabin. There should be some few tools and supplies left. Then check your <u>I</u>nventory and head towards the street.<br><img src="./img/icons/wasd.png">',
    },
    {
      x: 21,
      y: 37,
      title: 'Gather',
      text: 'There are some trees growing here. You should look around them for useful things and pick everything up. Watch your stats - hunger and thirst are a constant threat in this broken world.',
      highlightObjects: 'tree',
    },
    {
      x: 23,
      y: 37,
      title: 'Your Neighbor',
      text: "Opposite the street is your neighbor's house. He is an old Captain and you became friends over the years. You both barricaded the street when you arrived here. Go over to his house to check on him.",
    },
    {
      x: 23,
      y: 30,
      title: 'And So It Begins',
      text: "Beyond these barricades, the world has become a dangerous place. You have to survive and reach the Captain's ship in the North within 9 days.",
    },
    {
      x: 23,
      y: 32,
      title: 'Zombie 101',
      text: "You can try to lure a single Zed into a fight, but there's no guarantee it'll work. Attack to engage for sure – but all nearby Zeds will join the fight! When you walk into them, they  will attack you first.",
      highlightObjects: 'zombie',
    },
    {
      x: 23,
      y: 32,
      title: 'Be prepared',
      text: 'Any weapon is better than no weapon. Check your inventory. Sharp sticks, tools or stones are good – true weapons are better. Check item properties in the Almanac.',
      highlightObjects: 'weapon',
    },
    {
      x: 23,
      y: 40,
      title: 'Too late',
      text: 'No ship in sight. The Captain must have left already. Well, since you are here, might as well catch some fish and cook them.<br><img src="./img/tutorial/cooking.png" width="100%" height="auto">',
    },
    {
      x: 23,
      y: 40,
      title: 'Locked',
      text: 'The content of the shed should help you craft a fishing rod and campfire. An axe is needed to break the locked door. Or maybe you find the key?<br><img src="./img/card/status-locked.png">',
      highlightObjects: 'container',
    },
  ],
};
