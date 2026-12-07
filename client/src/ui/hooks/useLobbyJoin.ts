import { MAX_PLAYERS } from '@shared/constants';
import { useEffect } from 'preact/hooks';
import { input } from '@/input';
import { actions, localClientId, room } from '@/store';
import { guardDevice } from '../navigation';
import { localSeatsOf } from '../utils/seats';

function localIndexesInRoom(): number[] {
  return localSeatsOf(room.value, localClientId.value).map((seat) => seat.localIndex);
}

function releaseStaleAssignments(): void {
  const localIndexes = localIndexesInRoom();
  input.assignments.value.forEach((device, localIndex) => {
    if (device && localIndex > 0 && !localIndexes.includes(localIndex)) {
      input.assign(localIndex, null);
    }
  });
}

export function useLobbyJoin(): void {
  useEffect(() => {
    releaseStaleAssignments();
    return input.onUnassignedPress((device) => {
      const currentRoom = room.value;
      if (!currentRoom) {
        return;
      }
      const assignments = input.assignments.value;
      const localIndexes = localIndexesInRoom();
      const unclaimed = localIndexes.find((localIndex) => !assignments[localIndex]);
      guardDevice(device);
      if (unclaimed !== undefined) {
        input.assign(unclaimed, device);
        return;
      }
      const seatFree = currentRoom.seats.some((seat) => !seat.occupied);
      let nextIndex = 0;
      while (localIndexes.includes(nextIndex) || assignments[nextIndex]) {
        nextIndex += 1;
      }
      if (!seatFree || nextIndex >= MAX_PLAYERS) {
        actions.playUiSound('denied');
        return;
      }
      actions.addLocalPlayer();
      input.assign(nextIndex, device);
      actions.playUiSound('select');
    });
  }, []);
}
