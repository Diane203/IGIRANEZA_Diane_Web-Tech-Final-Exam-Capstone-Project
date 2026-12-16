import { useState } from 'react';
import Scene from '../art/Scenes';

/** A photo as a paper print. Without internet, or if the photo site does not answer, a drawing takes its place. */
export default function Photo({ src, alt = '', scene = 'children', className = '' }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={`photo ${className}`}>
      {failed ? <Scene name={scene} /> : <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />}
    </span>
  );
}
