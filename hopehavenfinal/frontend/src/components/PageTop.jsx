import Scene from '../art/Scenes';

/** Title of a workspace page. The paper figures stand on the top edge of the card that follows. */
export default function PageTop({ title, text, scene, children }) {
  return (
    <div className="list-heading">
      <div><h1>{title}</h1>{text && <p>{text}</p>}{children && <div className="list-heading-actions">{children}</div>}</div>
      <Scene name={scene} />
    </div>
  );
}
