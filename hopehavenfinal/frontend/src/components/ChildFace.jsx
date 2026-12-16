import { useState } from 'react';
import { Portrait } from '../art/Cutouts';
import { resolveImageUrl } from './ImageUpload';

/** The child's own photo when the team has added one, otherwise a drawn portrait. */
export default function ChildFace({ child, className = '', title, wide }) {
  const [failed, setFailed] = useState('');
  const photo = child.photoUrl && failed !== child.photoUrl;
  return (
    <span className={`child-face ${className}`} title={title}>
      {photo
        ? <img src={resolveImageUrl(child.photoUrl)} alt="" crossOrigin="use-credentials" onError={() => setFailed(child.photoUrl)} />
        : <Portrait gender={child.gender} dateOfBirth={child.dateOfBirth} seed={child.id} wide={wide} />}
    </span>
  );
}
