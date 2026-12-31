import Player from '../player.js';
import Props from '../props.js';
import Cards from '../cards.js';
import Start from '../start.js';
import ActionsOrchestration from '../actions-orchestration.js';

export default function gotIt(cardId) {
  const object = Props.getObject(cardId);
  if (object && object.title === 'And So It Begins') {
    Start.endTutorial();
  }
  ActionsOrchestration.endAction(cardId);
  Cards.removeCard(cardId);
  Player.lockMovement(false);
  Player.updatePlayer(true);
  Cards.renderCardDeck();
}
