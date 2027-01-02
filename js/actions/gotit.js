import Player from '../player.js';
import Props from '../props.js';
import Cards from '../cards.js';
import Start from '../start.js';
import ActionsOrchestration from '../actions-orchestration.js';

export default async function gotIt(cardId) {
  const object = Props.getObject(cardId);
  const isTutorialCompletionCard = object && object.title === 'And So It Begins';
  ActionsOrchestration.endAction(cardId);
  Cards.removeCard(cardId);
  Player.lockMovement(false);
  Player.updatePlayer(true);
  Cards.renderCardDeck();
  if (isTutorialCompletionCard) {
    await Start.endTutorial();
  }
}
