import Player from '../player.js';
import Cards from '../cards.js';
import Audio from '../audio.js';
import Map from '../map.js';
import Battle from '../battle.js';
import ActionsOrchestration from '../actions-orchestration.js';

export default function chomping(cardId, time, energy) {
  Player.lockMovement(true);
  Cards.disableActions();
  Audio.sfx('bark');

  Map.showScoutMarkerForPlayer(Player.getPlayerPosition());

  ActionsOrchestration.fastForward(
    function (cardId) {
      ActionsOrchestration.endAction(cardId);
      Map.hideScoutMarker();
      Battle.startCompanionBattle(cardId);
    },
    cardId,
    time,
    400,
    energy
  );
}
