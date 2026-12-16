import Scene from '../art/Scenes';

export default function Empty({ title, children }) {
  return <div className="empty"><Scene name="rest" /><strong>{title}</strong><p>{children}</p></div>;
}
