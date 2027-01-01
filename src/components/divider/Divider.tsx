import type { Motif } from '../../app/themes.ts'
import { RoomIcon } from '../room-icon/RoomIcon.tsx'
import './Divider.css'

export function Divider({ motif }: { motif: Motif }) {
  return (
    <div className="card__divider" aria-hidden="true">
      <RoomIcon motif={motif} className="card__divider-icon" />
      <RoomIcon motif={motif} className="card__divider-icon card__divider-icon--big" />
      <RoomIcon motif={motif} className="card__divider-icon" />
    </div>
  )
}
