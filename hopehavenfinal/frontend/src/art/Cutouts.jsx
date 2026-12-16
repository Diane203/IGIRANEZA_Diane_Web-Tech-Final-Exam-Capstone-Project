/**
 * Paper cut-out children and adults, drawn as SVG in the application itself. They work without internet and they never
 * show a real child. A figure is described by its joints: (0,0) is the middle of the hips, up is negative y.
 */
const SKIN = { a: ['#8f5a3a', '#744428'], b: ['#6e4028', '#56301c'], c: ['#543020', '#3f2215'], d: ['#a87048', '#8c5935'] };
const HAIR = '#21151a';
const INK = '#21121a';

export function CutoutDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        {/* white paper edge and a small shadow, as if cut out with scissors and laid on the page */}
        <filter id="cut" x="-15%" y="-15%" width="130%" height="135%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="fat" /><feGaussianBlur in="fat" stdDeviation=".7" result="soft" />
          <feComponentTransfer in="soft" result="edge"><feFuncA type="linear" slope="6" intercept="-2" /></feComponentTransfer>
          <feFlood floodColor="#fff" /><feComposite in2="edge" operator="in" result="paper" />
          <feOffset in="edge" dx="1.5" dy="3" result="low" /><feFlood floodColor="#4a1b4f" floodOpacity=".24" /><feComposite in2="low" operator="in" result="shade" />
          <feMerge><feMergeNode in="shade" /><feMergeNode in="paper" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <pattern id="p-dots" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#e8467c" /><circle cx="3" cy="3" r="2" fill="#fff" /><circle cx="9" cy="9" r="2" fill="#fff" /></pattern>
        <pattern id="p-stripe" width="10" height="12" patternUnits="userSpaceOnUse"><rect width="10" height="12" fill="#fff" /><rect width="10" height="6" fill="#1f8a6b" /></pattern>
        <pattern id="p-check" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#fff3cf" /><rect width="7" height="14" fill="#ffb72b" opacity=".75" /><rect width="14" height="7" fill="#f08a1d" opacity=".55" /></pattern>
        <pattern id="p-wax" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#5b2a86" /><path d="M10,2 L18,10 L10,18 L2,10Z" fill="#ffb72b" /><circle cx="10" cy="10" r="3.4" fill="#e8467c" /><circle cx="0" cy="0" r="2.4" fill="#bfe9dc" /><circle cx="20" cy="0" r="2.4" fill="#bfe9dc" /><circle cx="0" cy="20" r="2.4" fill="#bfe9dc" /><circle cx="20" cy="20" r="2.4" fill="#bfe9dc" /></pattern>
        <pattern id="p-wave" width="18" height="10" patternUnits="userSpaceOnUse"><rect width="18" height="10" fill="#bfe9dc" /><path d="M0,5 Q4.5,0 9,5 T18,5" fill="none" stroke="#1f8a6b" strokeWidth="2.4" /></pattern>
      </defs>
    </svg>
  );
}

const CLOTH = { dots: 'url(#p-dots)', stripe: 'url(#p-stripe)', check: 'url(#p-check)', wax: 'url(#p-wax)', wave: 'url(#p-wave)' };
const paint = value => CLOTH[value] || value;

/** A round paper head. hair: crop, puffs, beads, afro, flat, bob, wrap, grey, bald */
export function Face({ skin = 'a', hair = 'crop', mood = 'smile', wrap = 'wax', glasses, aid, turn = 0 }) {
  const [base, dark] = SKIN[skin];
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {hair === 'puffs' && <g fill={HAIR}><circle cx="-19" cy="-19" r="12" /><circle cx="19" cy="-19" r="12" /></g>}
      {hair === 'afro' && <circle cx="0" cy="-9" r="31" fill={HAIR} />}
      {hair === 'bob' && <path d="M-27,14 C-34,-34 34,-34 27,14 Q22,20 16,14 L16,-6 H-16 L-16,14 Q-22,20 -27,14Z" fill={HAIR} />}
      {hair === 'beads' && [-25, -19, 19, 25].map(x => <g key={x}><path d={`M${x * 0.86},-8 L${x},17`} stroke={HAIR} strokeWidth="6" /><circle cx={x} cy="20" r="3.6" fill={Math.abs(x) > 20 ? '#ffb72b' : '#e8467c'} /></g>)}
      <circle cx="-23" cy="3" r="5.5" fill={dark} /><circle cx="23" cy="3" r="5.5" fill={dark} />
      {aid && <path d="M22,-3 q7,2 4,10" stroke="#e8467c" strokeWidth="3.6" fill="none" />}
      <circle cx="0" cy="0" r="23.5" fill={base} />
      {['crop', 'grey', 'puffs', 'beads', 'afro', 'bob'].includes(hair) && <path d="M-23.5,-2 C-26,-34 26,-34 23.5,-2 C18,-13 9,-14.5 0,-14.5 C-9,-14.5 -18,-13 -23.5,-2Z" fill={hair === 'grey' ? '#d9d2d6' : HAIR} />}
      {hair === 'puffs' && <path d="M0,-24 V-15" stroke={dark} strokeWidth="1.6" />}
      {hair === 'beads' && <path d="M-9,-22 L-7,-15 M0,-24 V-15 M9,-22 L7,-15" stroke={dark} strokeWidth="1.6" />}
      {hair === 'flat' && <path d="M-23,-5 L-21,-30 Q0,-36 21,-30 L23,-5 Q18,-14 0,-14 Q-18,-14 -23,-5Z" fill={HAIR} />}
      {hair === 'wrap' && <><path d="M-25,-2 C-31,-40 31,-40 25,-2 C14,-14 -14,-14 -25,-2Z" fill={paint(wrap)} /><path d="M10,-30 C4,-50 24,-54 25,-40 C38,-46 42,-28 27,-25 C20,-21 12,-23 10,-30Z" fill={paint(wrap)} /><path d="M-24,-5 C-12,-18 12,-18 24,-5 M13,-30 Q20,-35 27,-29" fill="none" stroke="#000" strokeOpacity=".18" strokeWidth="2.5" /></>}
      <g transform={`translate(${turn},0)`}>
        {mood === 'laugh'
          ? <path d="M-13,2 q4,-5 8,0 M5,2 q4,-5 8,0" stroke={INK} strokeWidth="2.6" fill="none" />
          : mood === 'rest' ? <path d="M-13,1 q4,4 8,0 M5,1 q4,4 8,0" stroke={INK} strokeWidth="2.6" fill="none" />
            : <><circle cx="-9" cy="1" r="2.9" fill={INK} /><circle cx="9" cy="1" r="2.9" fill={INK} /></>}
        <path d="M-1.5,5.5 h3" stroke={dark} strokeWidth="3" />
        {mood === 'laugh' ? <path d="M-8,9 H8 Q6,19 0,19 Q-6,19 -8,9Z" fill="#fff" stroke={INK} strokeWidth="1.6" />
          : mood === 'ooh' ? <circle cx="0" cy="13" r="3.4" fill={INK} /> : <path d="M-6,11 Q0,17 6,11" stroke={INK} strokeWidth="2.6" fill="none" />}
        <circle cx="-15" cy="9" r="3.6" fill="#ff7b6b" opacity=".45" /><circle cx="15" cy="9" r="3.6" fill="#ff7b6b" opacity=".45" />
        {glasses && <g fill="none" stroke="#ffb72b" strokeWidth="2.4"><circle cx="-9" cy="1" r="7" /><circle cx="9" cy="1" r="7" /><path d="M-2,1 h4" /></g>}
      </g>
    </g>
  );
}

const line = points => `M${points.map(p => p.join(',')).join(' L')}`;

/**
 * One figure. arms and legs are [joint, end] for the left and the right side of the picture.
 * wear: tee, dress, shirt, coat; adult makes the body longer and the head smaller.
 */
export function Kid({
  x = 0, y = 0, s = 1, flip, tilt = 0, adult, skin = 'a', top = 'dots', bottom = '#4a1b4f', wear = 'tee', shoes = '#fff', socks,
  armL, armR, legL, legR, holdL, holdR, behind, front, plain, hop = true, headTilt = 0, ...face
}) {
  const [base] = SKIN[skin];
  const t = adult ? 62 : 42;            // length of the body
  const w = adult ? 21 : 16;            // half the shoulder width
  const arm = adult ? 10 : 9;
  const aL = armL || [[-w - 9, -t + 24], [-w - 7, -t + 46]];
  const aR = armR || [[w + 9, -t + 24], [w + 7, -t + 46]];
  const kL = legL || (adult ? [[-9, 34], [-9, 68]] : [[-8, 20], [-8, 42]]);
  const kR = legR || (adult ? [[9, 34], [9, 68]] : [[8, 20], [8, 42]]);
  const limb = (from, [joint, end], sleeve, hold) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={line([from, joint, end])} stroke={base} strokeWidth={arm} /><circle cx={end[0]} cy={end[1]} r={arm * 0.62} fill={base} />
      {sleeve && <path d={line([from, wear === 'coat' || wear === 'shirt' ? joint : [from[0] + (joint[0] - from[0]) * 0.65, from[1] + (joint[1] - from[1]) * 0.65]])} stroke={paint(sleeve)} strokeWidth={arm + 5} />}
      {hold && <g transform={`translate(${end})`}>{hold}</g>}
    </g>
  );
  const leg = (from, [joint, end]) => {
    const toe = end[0] + (end[0] >= from[0] ? 6 : -6);
    return (
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={line([from, joint, end])} stroke={adult && wear !== 'dress' ? paint(bottom) : base} strokeWidth={adult ? 14 : 10.5} />
        {!adult && wear !== 'dress' && <path d={line([from, [from[0] + (joint[0] - from[0]) * 0.8, from[1] + (joint[1] - from[1]) * 0.8]])} stroke={paint(bottom)} strokeWidth="16" />}
        {socks && <path d={line([[end[0] + (joint[0] - end[0]) * 0.35, end[1] + (joint[1] - end[1]) * 0.35], end])} stroke={socks} strokeWidth="11" />}
        <path d={`M${end[0] - (toe > end[0] ? 2 : -2)},${end[1] + 3} L${toe},${end[1] + 3}`} stroke={shoes} strokeWidth="10" />
      </g>
    );
  };
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) rotate(${tilt})`}>
      <g className={hop ? 'hops' : undefined} filter={plain ? undefined : 'url(#cut)'}>
        {behind}
        {leg([-7, -2], kL)}{leg([7, -2], kR)}
        {limb([-w + 3, -t + 6], aL, top, holdL)}
        <path d={`M-7,${-t - 8} h14 v14 h-14Z`} fill={SKIN[skin][1]} />
        {wear === 'dress'
          ? <path d={`M${-w},${-t + 6} Q${-w},${-t - 2} -8,${-t - 2} Q0,${-t + 7} 8,${-t - 2} Q${w},${-t - 2} ${w},${-t + 6} L${w - 2},${-t * 0.5} L${w + (adult ? 12 : 13)},${adult ? 34 : 14} Q0,${adult ? 42 : 21} ${-w - (adult ? 12 : 13)},${adult ? 34 : 14} L${-w + 2},${-t * 0.5}Z`} fill={paint(top)} />
          : <path d={`M${-w},${-t + 6} Q${-w},${-t - 2} -8,${-t - 2} Q0,${-t + 7} 8,${-t - 2} Q${w},${-t - 2} ${w},${-t + 6} L${w},${wear === 'coat' ? 22 : 4} H${-w}Z`} fill={paint(top)} />}
        {wear === 'shirt' && <path d={`M-8,${-t - 3} L0,${-t + 10} L8,${-t - 3} L13,${-t + 3} L4,${-t + 14} L0,${-t + 10} L-4,${-t + 14} L-13,${-t + 3}Z`} fill="#fff" />}
        {wear === 'coat' && <path d={`M0,${-t + 10} V20 M-8,${-t - 1} L0,${-t + 14} L8,${-t - 1}`} stroke="#b9cfd8" strokeWidth="2.5" fill="none" />}
        {front}
        {limb([w - 3, -t + 6], aR, top, holdR)}
        <g transform={`translate(0,${-t - (adult ? 25 : 24)}) rotate(${headTilt}) scale(${adult ? 0.95 : 1})`}><Face skin={skin} {...face} /></g>
      </g>
    </g>
  );
}

const pick = (list, n) => list[Math.abs(n) % list.length];

/** Portrait for a child without a photo. It follows gender and age on the profile; it is not a likeness. */
export function Portrait({ gender, dateOfBirth, seed = 0, className = 'portrait', wide }) {
  const n = Number(seed) || 0;
  const age = dateOfBirth ? (Date.now() - new Date(dateOfBirth)) / 31557600000 : 9;
  const hair = gender === 'GIRL' ? pick(['puffs', 'beads', 'afro', 'bob'], n) : gender === 'BOY' ? pick(['crop', 'flat'], n) : pick(['afro', 'crop', 'bob'], n);
  const ground = pick(['#ffd3df', '#ffe2a0', '#bfe9dc', '#dfcdf5'], n);
  return (
    <svg className={className} viewBox={wide ? '-38 -14 176 114' : '0 0 100 100'} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect x="-100" y="-50" width="300" height="200" fill={ground} />
      <path d="M-100,70 Q-40,54 0,74 Q24,60 50,72 T100,66 T200,70 V100 H-100Z" fill="#fff" opacity=".5" />
      <g transform={`translate(50,${age > 12 ? 94 : 100}) scale(1.16)`}><Kid plain hop={false} skin={pick(['a', 'b', 'c', 'd'], n + 1)} hair={hair} top={pick(['stripe', 'wax', 'check', 'dots', 'wave'], n)} mood={pick(['smile', 'laugh', 'smile'], n)} y={18} /></g>
    </svg>
  );
}
