import './SeatTag.css';

interface SeatTagProps {
  slot: number;
}

export function SeatTag({ slot }: SeatTagProps) {
  return <span class="seat-tag">P{slot + 1}</span>;
}
