import { HeartIcon } from '../heart-icon/HeartIcon.tsx'
import './Divider.css'

export function Divider() {
  return (
    <div className="card__divider" aria-hidden="true">
      <HeartIcon className="card__divider-heart" />
      <HeartIcon className="card__divider-heart card__divider-heart--big" />
      <HeartIcon className="card__divider-heart" />
    </div>
  )
}
