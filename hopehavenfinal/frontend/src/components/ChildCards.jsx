import { CalendarDays, GraduationCap, HeartHandshake, X } from 'lucide-react';
import ChildFace from './ChildFace';
import { ageOf, displayDate } from '../dates';

/** The child directory: one paper card for each child. */
export default function ChildCards({ children, onOpen, onRemove }) {
  return (
    <div className="child-grid">
      {children.map(child => (
        <article className="child-card" key={child.id}>
          <button className="child-card-face" onClick={() => onOpen(child)} aria-label={`Open ${child.fullName}`}><ChildFace child={child} wide /></button>
          <div className="child-card-body">
            <h2>{child.fullName}</h2>
            <p>{child.dateOfBirth ? `${ageOf(child.dateOfBirth)} years, born ${displayDate(child.dateOfBirth)}` : 'Date of birth not recorded'}</p>
            <ul>
              <li><GraduationCap size={18} aria-label="School" /><span>{child.school || 'No school recorded'}{child.educationLevel ? `, ${child.educationLevel}` : ''}</span></li>
              {child.disability && <li><HeartHandshake size={18} aria-label="Support needs" /><span>{child.disability}</span></li>}
              <li><CalendarDays size={18} aria-label="Next review" /><span>{child.nextReview ? `Next review ${displayDate(child.nextReview)}` : 'No review planned'}</span></li>
            </ul>
            <div className="child-card-foot">
              <span className={`status-pill status-${String(child.status).toLowerCase()}`}>{String(child.status).toLowerCase()}</span>
              <span className="row-actions"><button className="open-record-button" onClick={() => onOpen(child)}>Open</button><button title="Remove profile" aria-label={`Remove ${child.fullName}`} onClick={() => onRemove(child)}><X size={18} /></button></span>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
