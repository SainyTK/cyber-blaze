import { room } from '@/store';
import { allSeatsReady } from '../utils/seats';
import './AllReady.css';

export function AllReady() {
  if (!allSeatsReady(room.value)) {
    return null;
  }
  return <p class="all-ready cb-display">ALL READY</p>;
}
