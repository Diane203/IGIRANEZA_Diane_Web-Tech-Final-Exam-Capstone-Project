import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, BookOpen, Heart, HeartHandshake, MapPin,
  MessageCircle, ShieldCheck, UsersRound, X, UserRound
} from 'lucide-react';
import Scene, { Peek, Playground } from '../art/Scenes';
import Photo from './Photo';

const photos = {
  learning: 'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=900&q=85',
  community: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=85',
  family: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=900&q=85',
  team: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=900&q=85',
};

function SectionHeading({ title, copy }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {copy && <p className="section-copy">{copy}</p>}
    </div>
  );
}

function StoryCard({ image, scene, tag, title, copy, onRead }) {
  return (
    <article className="story-card">
      {image ? <Photo src={image} scene={scene} /> : <span className="photo photo-drawn"><Scene name={scene} /></span>}
      <div className="story-card-body">
        <span className="story-tag">{tag}</span>
        <h3>{title}</h3>
        <p>{copy}</p>
        <button className="text-link" onClick={onRead}>Read the story <ArrowRight size={16} /></button>
      </div>
    </article>
  );
}

export function HomePage({ onNavigate }) {
  return (
    <>
      <section className="home-hero">
        <div className="home-hero-copy">
          <h1>Every child. Every chance.</h1>
          <p>Helping care teams in Kigali connect the small, steady moments that make children feel safe, supported, and ready to grow.</p>
          <div className="hero-actions">
            <button className="button-primary" onClick={() => onNavigate('gallery')}>Explore our stories</button>
            <button className="button-secondary" onClick={() => onNavigate('sponsor')}><Heart size={19} /> Walk alongside us</button>
          </div>
        </div>
        <Playground />
      </section>

      <section className="promise-strip" aria-label="Our commitments">
        <div><HeartHandshake /><span><strong>Care that listens</strong><small>Every child has a story worth hearing.</small></span></div>
        <div><BookOpen /><span><strong>Room to learn</strong><small>Education and wellbeing go hand in hand.</small></span></div>
        <div><UsersRound /><span><strong>Support that stays</strong><small>Families and communities are part of the journey.</small></span></div>
      </section>

      <section className="story-intro" id="our-approach">
        <div className="story-intro-image"><Photo src={photos.family} alt="A group of children laughing together" scene="children" /></div>
        <div className="story-intro-copy">
          <h2>Care is built in the moments between appointments.</h2>
          <p>A school note, a check-in after a clinic visit, a trusted adult who remembers what matters. Hope Haven brings those pieces into one thoughtful workspace, so care teams can spend less time searching and more time showing up.</p>
          <button className="text-link" onClick={() => onNavigate('about')}>Meet Hope Haven <ArrowRight size={16} /></button>
        </div>
      </section>

      <section className="home-gallery">
        <SectionHeading title="What care can look like." copy="Stories of learning, wellbeing, and the people who make support feel possible." />
        <div className="story-grid">
          <StoryCard scene="education" tag="Learning" title="A classroom for every learner" copy="When school and care teams share the next step, children get more room to thrive." onRead={() => onNavigate('gallery')} />
          <StoryCard scene="welcome" tag="Community" title="A familiar face, a safer day" copy="Steady relationships help children feel known, not like another file to manage." onRead={() => onNavigate('gallery')} />
          <StoryCard scene="family" tag="Family care" title="Support that follows through" copy="Thoughtful transitions include preparation, listening, and follow-up for everyone." onRead={() => onNavigate('gallery')} />
        </div>
        <div className="center-action"><button className="button-secondary" onClick={() => onNavigate('gallery')}>See the gallery</button></div>
      </section>

      <section className="home-cta"><Peek />
        <div><h2>There is a place for your care here.</h2><p>Share a question, explore a partnership, or tell us how you would like to take part.</p></div>
        <button className="button-primary" onClick={() => onNavigate('contact')}>Start a conversation</button>
      </section>
    </>
  );
}

export function AboutPage({ onNavigate }) {
  return (
    <div className="public-page">
      <section className="page-hero page-hero-about">
        <div><h1>Care should feel connected.</h1><p>We imagine a child-welfare community where every important detail helps someone take a kinder, clearer next step.</p></div>
        <Photo src={photos.learning} alt="Children writing in their notebooks" scene="education" />
      </section>
      <section className="about-story">
        <div className="about-quote"><p>A child is never just a record. The record should help us remember the child.</p><small>The Hope Haven approach</small></div>
        <div><h2>One child. Many people showing up.</h2><p>Children are supported by caregivers, educators, health professionals, and community partners. Hope Haven is designed to help those trusted adults keep a clearer picture of wellbeing, learning, and the next follow-up, without losing sight of dignity and privacy.</p><p>This project is a child-welfare management system concept. Public stories and photos on this site are illustrative; they are not profiles or case histories of children in care.</p><button className="text-link" onClick={() => onNavigate('contact')}>Talk with our team <ArrowRight size={16} /></button></div>
      </section>
      <section className="mission-vision-section" aria-label="Hope Haven mission and vision">
        <article className="mission-vision-card mission-card"><h3>Our mission</h3><h2>Make coordinated, compassionate care easier.</h2><p>Help care teams bring health, learning, and family support together so each child can receive thoughtful follow-up while their dignity and privacy stay central.</p></article>
        <article className="mission-vision-card vision-card"><h3>Our vision</h3><h2>A future where every child can belong and thrive.</h2><p>We imagine communities where children are listened to, supported by trusted adults, and given room to learn, grow, and shape their own hopes.</p></article>
      </section>
      <section className="home-cta"><Peek /><div><h2>Every thoughtful step counts.</h2></div><button className="button-primary" onClick={() => onNavigate('sponsor')}>Explore ways to support</button></section>
    </div>
  );
}

export function GalleryPage({ onNavigate }) {
  const [activeStory, setActiveStory] = useState(null);
  const dialogRef = useRef(null);
  const stories = [
    {
      image: photos.learning,
      scene: 'education',
      tag: 'Learning & growth',
      title: 'A classroom for every learner',
      copy: 'School becomes easier to reach when care teams notice what is getting in the way and work together on the next step.',
      story: 'A good school day is built from many small things: a welcoming classroom, the right supplies, and an adult who notices when something feels difficult. When a care team and school share the next step, learning can feel possible again.',
    },
    {
      image: photos.team,
      scene: 'staff',
      tag: 'Everyday wellbeing',
      title: 'A trusted adult who remembers',
      copy: 'A familiar check-in can turn a difficult day into one where a child feels heard, safe, and supported.',
      story: 'Sometimes support begins with a simple question and the time to listen. A familiar, trusted adult can help a child feel seen, then connect the right people to make the next day a little steadier.',
    },
    {
      image: photos.family,
      scene: 'family',
      tag: 'Family care',
      title: 'Staying supported after a move',
      copy: 'Transitions are more than dates on a form. Good preparation and follow-up help care remain connected.',
      story: 'A transition is not just a change of address. It takes preparation, respectful conversations, and follow-up so that the people and routines a child relies on remain part of the plan.',
    },
    {
      image: photos.community,
      scene: 'children',
      tag: 'Community',
      title: 'Many hands, one thoughtful plan',
      copy: 'Teachers, caregivers, and care teams each bring a different strength to a child’s circle of support.',
      story: 'Care grows stronger when the people around a child can work together. Teachers, caregivers, health workers, and community partners each bring knowledge that can help shape a thoughtful, joined-up plan.',
    },
  ];
  useEffect(() => {
    if (activeStory && dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }, [activeStory]);

  function closeStory() {
    if (dialogRef.current?.open) dialogRef.current.close();
  }

  return (
    <div className="public-page">
      <section className="page-title-block"><h1>What care looks like.</h1><p>Small moments of learning, encouragement, and belonging, told with respect.</p><span className="illustrative-note"><ShieldCheck size={16} /> Illustrative stock photography, not photos or records of children in care.</span></section>
      <section className="gallery-grid">
        {stories.map(story => (
          <StoryCard key={story.title} {...story} onRead={() => setActiveStory(story)} />
        ))}
      </section>
      <section className="home-cta"><Peek /><div><h2>Help care travel further.</h2><p>Start a conversation about sponsorship or partnership.</p></div><button className="button-primary" onClick={() => onNavigate('sponsor')}>Explore sponsorship</button></section>
      <dialog
        ref={dialogRef}
        className="story-dialog"
        aria-labelledby="story-dialog-title"
        aria-describedby="story-dialog-copy"
        onClose={() => setActiveStory(null)}
        onClick={event => {
          if (event.target === dialogRef.current) closeStory();
        }}
      >
        {activeStory && (
          <article className="story-dialog-content">
            <button className="story-dialog-close" type="button" onClick={closeStory} aria-label="Close story"><X size={20} /></button>
            <Photo src={activeStory.image} scene={activeStory.scene} />
            <div className="story-dialog-copy">
              <span className="story-tag">{activeStory.tag}</span>
              <h2 id="story-dialog-title">{activeStory.title}</h2>
              <p id="story-dialog-copy">{activeStory.story}</p>
              <p className="story-dialog-note"><ShieldCheck size={15} /> An illustrative story, not a real child’s case history.</p>
            </div>
          </article>
        )}
      </dialog>
    </div>
  );
}

export function SponsorPage({ onNavigate, onDemoSupport }) {
  const [values, setValues] = useState({
    donorName: '',
    phoneNumber: '',
    amount: '5000',
    supportArea: 'Education',
    frequency: 'ONE_TIME',
    paymentMethod: 'MTN_MOMO',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  function update(event) {
    setValues(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitDemoSupport(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setReceipt(null);
    try {
      const result = await onDemoSupport({
        ...values,
        amount: Number(values.amount),
        phoneNumber: values.paymentMethod === 'MTN_MOMO' ? values.phoneNumber.trim() : null,
      });
      setReceipt(result);
    } catch (submitError) {
      setError(submitError.message || 'Could not save this demo support record.');
    } finally {
      setBusy(false);
    }
  }

  function openDemoCheckout() {
    document.getElementById('demo-support-form')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="public-page">
      <section className="sponsor-hero">
        <div><h1>Support that follows through.</h1><p>Practical support can help create room for learning, health visits, assistive tools, and everyday care. We welcome conversations about what is useful and sustainable.</p><button className="button-primary" onClick={openDemoCheckout}>Support now</button></div>
        <Scene name="sponsors" />
      </section>
      <section className="sponsor-areas">
        <SectionHeading title="Support shaped around real needs." copy="We do not publish children's personal stories or offer a child as a sponsorship profile. Support is coordinated through the care team." />
        <div className="value-grid">
          <article><BookOpen /><h3>Learning materials</h3><p>School supplies, reading support, and practical help for participation.</p></article>
          <article><Heart /><h3>Wellbeing</h3><p>Contribute to care planning, clinic access, and follow-up support.</p></article>
          <article><HeartHandshake /><h3>Family support</h3><p>Help strengthen safe transitions and community-based care.</p></article>
        </div>
      </section>
      <section className="demo-payment-section" aria-labelledby="demo-support-title">
        <div className="demo-payment-intro">
          <h2 id="demo-support-title">Choose how you would like to support.</h2>
          <p>Choose a one-time contribution or monthly sponsorship to support learning, wellbeing, or family care.</p>
          <p className="demo-payment-warning"><ShieldCheck size={17} /> Presentation checkout: this records sample support only. No external payment is processed.</p>
        </div>
        <form className="demo-payment-form" id="demo-support-form" onSubmit={submitDemoSupport}>
          <fieldset className="support-options">
            <legend>Support type</legend>
            <div className="support-choice-grid">
              <label className={values.frequency === 'ONE_TIME' ? 'support-choice support-choice-active' : 'support-choice'}>
                <input type="radio" name="frequency" value="ONE_TIME" checked={values.frequency === 'ONE_TIME'} onChange={update} />
                <span>One-time support</span>
                <small>Record a single contribution.</small>
              </label>
              <label className={values.frequency === 'MONTHLY' ? 'support-choice support-choice-active' : 'support-choice'}>
                <input type="radio" name="frequency" value="MONTHLY" checked={values.frequency === 'MONTHLY'} onChange={update} />
                <span>Monthly sponsorship</span>
                <small>Record a monthly commitment.</small>
              </label>
            </div>
          </fieldset>
          <fieldset className="support-options">
            <legend>Payment method</legend>
            <div className="support-choice-grid">
              <label className={values.paymentMethod === 'MTN_MOMO' ? 'support-choice support-choice-active' : 'support-choice'}>
                <input type="radio" name="paymentMethod" value="MTN_MOMO" checked={values.paymentMethod === 'MTN_MOMO'} onChange={update} />
                <span>MTN MoMo</span>
                <small>Mobile money</small>
              </label>
              <label className={values.paymentMethod === 'BANK_CARD_DEMO' ? 'support-choice support-choice-active' : 'support-choice'}>
                <input type="radio" name="paymentMethod" value="BANK_CARD_DEMO" checked={values.paymentMethod === 'BANK_CARD_DEMO'} onChange={update} />
                <span>BK / Equity card</span>
                <small>Bank card</small>
              </label>
            </div>
          </fieldset>
          <label className="demo-form-field">Your name
            <input name="donorName" value={values.donorName} onChange={update} required maxLength={140} autoComplete="name" placeholder="e.g. Aline Uwase" />
          </label>
          <label className="demo-form-field amount-field">Amount (RWF)
            <span className="amount-picks">{[5000, 10000, 25000, 50000].map(amount => <button type="button" key={amount} className={Number(values.amount) === amount ? 'amount-active' : ''} onClick={() => setValues(current => ({ ...current, amount: String(amount) }))}>{amount.toLocaleString('en')}</button>)}</span>
            <input name="amount" type="number" value={values.amount} onChange={update} min="100" max="10000000" step="100" required />
          </label>
          <label className="demo-form-field">Support area
            <select name="supportArea" value={values.supportArea} onChange={update} required>
              <option>Education</option><option>Wellbeing</option><option>Family support</option><option>General support</option>
            </select>
          </label>
          {values.paymentMethod === 'MTN_MOMO' ? (
            <label className="demo-form-field">MTN mobile number
              <input name="phoneNumber" type="tel" value={values.phoneNumber} onChange={update} required maxLength={20} autoComplete="tel" pattern={"(?:\\+?250 ?)?0?7[0-9] ?[0-9]{3} ?[0-9]{4}"} placeholder="078 123 4567" />
              <small>Only the last four digits are saved with the support record.</small>
            </label>
          ) : <p className="demo-card-note">Card details are not requested by this presentation checkout.</p>}
          {error && <p className="form-message form-error" role="alert">{error}</p>}
          {receipt && <div className="demo-payment-receipt" role="status"><Scene name="donations" /><strong>{receipt.message}</strong><small>Reference: {receipt.reference}{receipt.maskedPhone ? `, mobile ${receipt.maskedPhone}` : ''}</small></div>}
          <button className="button-primary demo-payment-submit" type="submit" disabled={busy}>{busy ? 'Saving support…' : 'Confirm support'}</button>
        </form>
      </section>
      <section className="home-cta"><Peek /><div><h2>Want to discuss a partnership?</h2></div><button className="button-primary" onClick={() => onNavigate('contact', 'Sponsorship')}>Write to Hope Haven</button></section>
    </div>
  );
}

export function ContactPage({ onSubmit, busy, error, success, initialTopic = 'General inquiry' }) {
  const [values, setValues] = useState({ name: '', email: '', topic: initialTopic, message: '' });
  function update(event) {
    setValues(current => ({ ...current, [event.target.name]: event.target.value }));
  }
  async function submit(event) {
    event.preventDefault();
    const sent = await onSubmit(values);
    if (sent) setValues({ name: '', email: '', topic: initialTopic, message: '' });
  }
  return (
    <div className="public-page">
      <section className="page-title-block with-scene"><div><h1>Let’s talk.</h1><p>Have a question about partnership, volunteering, or the Hope Haven workspace? Send us a note and we’ll keep the conversation thoughtful.</p></div><Scene name="letters" /></section>
      <section className="contact-grid">
        <article className="location-card">
          <MapPin size={24} /><h2>Kigali, Rwanda</h2><p>Hope Haven is rooted in Kigali. The map shows the city area only; a visitor address and hours have not been provided.</p>
          <a className="map-panel" href="https://maps.google.com/?q=Kigali%2C+Rwanda" target="_blank" rel="noreferrer" aria-label="Open Kigali, Rwanda in maps"><span className="map-road road-one" /><span className="map-road road-two" /><span className="map-pin"><MapPin size={23} fill="currentColor" /></span><strong>Kigali</strong><small>Open city map <ArrowRight size={13} /></small></a>
          <div className="contact-note"><MessageCircle size={17} /><span><strong>Prefer a conversation?</strong><small>Use the form and choose the topic that fits best.</small></span></div>
        </article>
        <form className="contact-form" onSubmit={submit}>
          <h2>Write a message</h2><p>Your note is saved for the Hope Haven team. Please do not include sensitive child or case details.</p>
          <label>Your name<input name="name" value={values.name} onChange={update} required maxLength={100} placeholder="e.g. Aline Uwase" /></label>
          <label>Email address<input name="email" type="email" value={values.email} onChange={update} required maxLength={160} placeholder="you@example.com" /></label>
          <label>Topic<select name="topic" value={values.topic} onChange={update}><option>General inquiry</option><option>Sponsorship</option><option>Partnership</option><option>Volunteer interest</option><option>Staff access request</option></select></label>
          <label>Message<textarea name="message" value={values.message} onChange={update} required maxLength={2000} rows={5} placeholder="How would you like to connect?" /></label>
          {error && <p className="form-message form-error" role="alert">{error}</p>}
          {success && <p className="form-message form-success" role="status">{success}</p>}
          <button className="button-primary" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
        </form>
      </section>
    </div>
  );
}

export function SignInPage({
  onSubmit, busy, error, notice, initialEmail = '', initialRole = 'STAFF', onNavigate
}) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(initialRole);
  return (
    <div className="auth-page">
      <div className="auth-story"><h1>Better care starts here.</h1><p>Connect child profiles, health records, learning progress, and the follow-ups that help care teams work together.</p><Scene name="door" /></div>
      <form className="auth-card" onSubmit={event => { event.preventDefault(); onSubmit({ email, password, expectedRole: role }); }}><h2>Sign in to Hope Haven</h2><p className="auth-help">Choose your account type, then enter your credentials.</p>
        <div className="role-picker" role="group" aria-label="Account type">
          <button type="button" className={role === 'ADMIN' ? 'role-option role-option-active' : 'role-option'} onClick={() => setRole('ADMIN')}><ShieldCheck size={17} /><span><strong>Administrator</strong><small>Full access</small></span></button>
          <button type="button" className={role === 'STAFF' ? 'role-option role-option-active' : 'role-option'} onClick={() => setRole('STAFF')}><UserRound size={17} /><span><strong>Staff</strong><small>Care workspace</small></span></button>
        </div>
        <label>Email address<input type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="username" /></label>
        <label>Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} required autoComplete="current-password" /></label>
        {notice && <p className="form-message form-success" role="status">{notice}</p>}
        {error && <p className="form-message form-error" role="alert">{error}</p>}
        <button className="button-primary auth-submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="auth-footnote">New to the team? <button type="button" className="text-link" onClick={() => onNavigate('register')}>Create a staff account</button></p>
      </form>
    </div>
  );
}

export function RegisterPage({ onStaffRegister, onContact, busy, error, success, onNavigate }) {
  const [kind, setKind] = useState('staff');
  const [values, setValues] = useState({ fullName: '', email: '', password: '', message: '' });
  function update(event) { setValues(current => ({ ...current, [event.target.name]: event.target.value })); }
  async function submit(event) {
    event.preventDefault();
    if (kind === 'staff') {
      await onStaffRegister({ fullName: values.fullName, email: values.email, password: values.password });
      return;
    }
    await onContact({
      name: values.fullName,
      email: values.email,
      topic: kind === 'volunteer' ? 'Volunteer interest' : 'Partnership',
      message: values.message || `I am interested in ${kind === 'volunteer' ? 'volunteering' : 'partnering'} with Hope Haven.`,
    });
  }
  return (
    <div className="auth-page">
      <div className="auth-story auth-story-register"><h1>There is room to take part.</h1><p>Tell us how you would like to engage with the Hope Haven community. Staff access is reviewed before an account is activated.</p><Scene name="children" /></div>
      <form className="auth-card" onSubmit={submit}><h2>Register for Hope Haven</h2>
        <label>Account type<select value={kind} onChange={event => setKind(event.target.value)}><option value="staff">Staff account</option><option value="volunteer">Volunteer interest</option><option value="partnership">Partnership interest</option></select></label>
        <label>Your name<input name="fullName" value={values.fullName} onChange={update} required maxLength={100} /></label>
        <label>Email address<input name="email" type="email" value={values.email} onChange={update} required maxLength={160} /></label>
        {kind === 'staff' ? <label>Create a password<input name="password" type="password" value={values.password} onChange={update} required minLength={10} maxLength={72} autoComplete="new-password" /></label> : <label>How would you like to help?<textarea name="message" value={values.message} onChange={update} rows={3} maxLength={2000} placeholder="Share a little about your interest." /></label>}
        {error && <p className="form-message form-error" role="alert">{error}</p>}
        {success && <p className="form-message form-success" role="status">{success}</p>}
        <button className="button-primary auth-submit" disabled={busy}>{busy ? 'Sending…' : kind === 'staff' ? 'Create staff account' : 'Send interest'}</button>
        {kind === 'staff' && <p className="auth-footnote">Staff accounts require administrator approval before accessing child records. Administrator accounts are created privately.</p>}
        <p className="auth-footnote">Already registered? <button type="button" className="text-link" onClick={() => onNavigate('signin')}>Back to sign in</button></p>
      </form>
    </div>
  );
}
