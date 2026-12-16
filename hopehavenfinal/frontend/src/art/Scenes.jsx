import { Kid } from './Cutouts';

const cut = { filter: 'url(#cut)' };
const Ball = ({ x, y, r = 12 }) => <g transform={`translate(${x},${y})`} {...cut}><circle r={r} fill="#fff" /><path d={`M0,${-r * 0.45} L${r * 0.43},${-r * 0.14} L${r * 0.27},${r * 0.37} L${-r * 0.27},${r * 0.37} L${-r * 0.43},${-r * 0.14}Z`} fill="#4a1b4f" /><path d={`M0,${-r} V${-r * 0.45} M${r * 0.95},${-r * 0.3} L${r * 0.43},${-r * 0.14} M${r * 0.59},${r * 0.8} L${r * 0.27},${r * 0.37} M${-r * 0.59},${r * 0.8} L${-r * 0.27},${r * 0.37} M${-r * 0.95},${-r * 0.3} L${-r * 0.43},${-r * 0.14}`} stroke="#4a1b4f" strokeWidth="1.8" /></g>;
const Tree = ({ x, y, s = 1, c = '#1f8a6b', d = '#57b894' }) => <g transform={`translate(${x},${y}) scale(${s})`} {...cut}><path d="M-8,0 L-5,-60 L-26,-84 M5,-56 L24,-80 M8,0 L5,-60" stroke="#8a4a2c" strokeWidth="10" strokeLinecap="round" fill="none" /><circle cx="-30" cy="-98" r="32" fill={c} /><circle cx="30" cy="-94" r="30" fill={c} /><circle cx="0" cy="-122" r="36" fill={d} />{[[-34, -104], [26, -92], [6, -130], [-8, -104], [38, -110]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="5" fill="#ffb72b" />)}</g>;
const Home = ({ x, y, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`} {...cut}><rect x="-62" y="-70" width="124" height="70" fill="#fff" /><rect x="-62" y="-70" width="124" height="70" fill="#ffe2a0" /><path d="M-78,-68 L0,-122 L78,-68Z" fill="#e8467c" /><path d="M0,-92 c-7,-9 -19,-2 -14,8 c3,6 10,9 14,14 c4,-5 11,-8 14,-14 c5,-10 -7,-17 -14,-8Z" fill="#fff" transform="translate(0,-2) scale(.8)" /><rect x="-13" y="-40" width="26" height="40" rx="13" fill="#5b2a86" /><circle cx="6" cy="-18" r="2.4" fill="#ffb72b" /><rect x="-48" y="-50" width="24" height="22" rx="3" fill="#bfe9dc" /><rect x="24" y="-50" width="24" height="22" rx="3" fill="#bfe9dc" /><path d="M-36,-50 v22 M36,-50 v22" stroke="#fff" strokeWidth="3" /></g>;
const Sun = ({ x, y, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`} {...cut}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M-6,-44 L0,-64 L6,-44Z" fill="#ffb72b" transform={`rotate(${i * 30})`} />)}<circle r="38" fill="#ffb72b" /></g>;
const Cloud = ({ x, y, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`} {...cut}><path d="M-46,14 a18,18 0 0 1 8,-34 a26,26 0 0 1 48,-8 a22,22 0 0 1 34,42Z" fill="#fff" /></g>;
const Kite = ({ x, y, s = 1, r = 20 }) => <g transform={`translate(${x},${y}) scale(${s}) rotate(${r})`} {...cut}><path d="M0,-38 L26,0 L0,46 L-26,0Z" fill="#5b2a86" /><path d="M0,-38 L26,0 H0Z M0,46 L-26,0 H0Z" fill="#e8467c" /></g>;
const Book = ({ c = '#1f8a6b' }) => <g><path d="M0,4 L-19,-2 V-22 L0,-16 L19,-22 V-2Z" fill={c} /><path d="M0,-1 L-16,-6 V-20 L0,-15 L16,-20 V-6Z" fill="#fff" /><path d="M0,-15 V-1" stroke={c} strokeWidth="1.6" /></g>;
const Gift = ({ x = 0, y = 0, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`}><rect x="-22" y="-34" width="44" height="36" rx="3" fill="#ffb72b" /><rect x="-25" y="-40" width="50" height="12" rx="3" fill="#ffca5c" /><path d="M0,-40 V2" stroke="#e8467c" strokeWidth="7" /><path d="M0,-41 C-18,-60 -24,-40 0,-41 C18,-60 24,-40 0,-41Z" fill="none" stroke="#e8467c" strokeWidth="5" /></g>;
const Crate = () => <g><path d="M-30,-18 H30 L26,12 H-26Z" fill="#b8733f" /><path d="M-29,-9 H29 M-27,2 H27" stroke="#97592c" strokeWidth="2.5" /><rect x="-22" y="-36" width="12" height="19" fill="#5b2a86" /><rect x="-9" y="-32" width="10" height="15" fill="#1f8a6b" /><circle cx="13" cy="-24" r="9" fill="#e8467c" /></g>;
const Letter = ({ x = 0, y = 0, s = 1, r = 0 }) => <g transform={`translate(${x},${y}) scale(${s}) rotate(${r})`}><rect x="-22" y="-15" width="44" height="30" rx="3" fill="#fff" stroke="#e3c8d8" strokeWidth="1.5" /><path d="M-20,-13 L0,4 L20,-13" fill="none" stroke="#e8467c" strokeWidth="3" strokeLinejoin="round" /></g>;

/* sitting on the ground with a book */
const Reader = p => <Kid legL={[[-17, 5], [10, 12]]} legR={[[17, 5], [-10, 13]]} armL={[[-23, -20], [-9, -15]]} armR={[[23, -20], [9, -15]]} front={<g transform="translate(0,-8)"><Book c={p.book} /></g>} headTilt={4} {...p} />;
const Runner = p => <Kid tilt={7} legL={[[-15, 15], [-33, 10]]} legR={[[17, 13], [15, 36]]} armL={[[-27, -24], [-30, -42]]} armR={[[27, -26], [33, -44]]} mood="laugh" {...p} />;
const Jumper = p => <Kid legL={[[-13, 13], [-18, 30]]} legR={[[13, 13], [18, 30]]} armL={[[-27, -22], [-38, -32]]} armR={[[27, -22], [38, -32]]} mood="laugh" behind={<path d="M-38,-32 C-84,-146 84,-146 38,-32" fill="none" stroke="#ffb72b" strokeWidth="4" />} {...p} />;
const Cheer = p => <Kid armL={[[-27, -50], [-30, -74]]} armR={[[27, -50], [30, -74]]} mood="laugh" {...p} />;
const Wheels = p => <Kid armL={[[-27, -48], [-32, -72]]} armR={[[27, -48], [32, -72]]} legL={[[-9, 10], [-9, 26]]} legR={[[9, 10], [9, 26]]} mood="laugh"
  behind={<><rect x="-20" y="-32" width="40" height="36" rx="6" fill="#5b2a86" /><circle cx="-25" cy="12" r="21" fill="none" stroke="#4a1b4f" strokeWidth="5" /><circle cx="25" cy="12" r="21" fill="none" stroke="#4a1b4f" strokeWidth="5" /><circle cx="-25" cy="12" r="4" fill="#ffb72b" /><circle cx="25" cy="12" r="4" fill="#ffb72b" /></>} {...p} />;
const Carer = p => <Kid adult wear="dress" top="wax" skin="b" hair="wrap" wrap="check" mood="laugh" shoes="#e8467c" {...p} />;
const Teacher = p => <Kid adult wear="shirt" top="#1f8a6b" bottom="#4a1b4f" skin="c" hair="crop" glasses shoes="#fff" {...p} />;
const Nurse = p => <Kid adult wear="coat" top="#fff" bottom="#57b894" skin="d" hair="bob" shoes="#e8467c" front={<path d="M-8,-58 C-10,-30 6,-30 5,-44 M5,-44 C5,-24 14,-26 14,-20" fill="none" stroke="#e8467c" strokeWidth="3" />} {...p} />;

/** Small groups for the workspace, 420 x 210. Everyone stands on y = 210, the top edge of the card below. */
const SCENES = {
  children: () => <><Kid x={62} y={162} skin="c" hair="crop" top="stripe" armL={[[-27, -50], [-34, -72]]} armR={[[26, -22], [40, -10]]} mood="laugh" /><Kid x={141} y={162} wear="dress" top="dots" skin="a" hair="puffs" armL={[[-26, -22], [-39, -10]]} armR={[[26, -22], [40, -10]]} /><Wheels x={222} y={172} skin="b" hair="beads" top="check" /><Kid x={304} y={162} s={0.94} skin="d" hair="flat" top="wave" bottom="#1f8a6b" armL={[[-26, -22], [-39, -10]]} armR={[[26, -22], [40, -10]]} mood="laugh" /><Kid x={378} y={170} s={0.8} wear="dress" top="#ffb72b" skin="c" hair="afro" armL={[[-26, -22], [-42, -14]]} armR={[[27, -50], [34, -72]]} mood="laugh" /></>,
  welcome: () => <><Runner x={74} y={166} skin="c" hair="flat" top="check" bottom="#1f8a6b" /><Runner x={166} y={164} skin="a" hair="puffs" wear="dress" top="dots" /><Carer x={302} y={138} armL={[[-38, -52], [-62, -46]]} armR={[[36, -56], [56, -70]]} /><Kid x={386} y={168} s={0.84} skin="d" hair="crop" top="stripe" armL={[[-26, -34], [-32, -52]]} mood="laugh" /></>,
  health: () => <><Nurse x={146} y={138} armR={[[38, -40], [66, -24]]} armL={[[-32, -38], [-28, -14]]} mood="smile" /><g transform="translate(264,210)" {...cut}><rect x="-32" y="-44" width="64" height="12" rx="4" fill="#ffb72b" /><path d="M-22,-34 L-27,0 M22,-34 L27,0" stroke="#8a4a2c" strokeWidth="7" strokeLinecap="round" /></g><Kid x={264} y={160} skin="a" hair="afro" wear="dress" top="wave" legL={[[-12, 10], [-12, 28]]} legR={[[12, 10], [12, 28]]} armL={[[-24, -24], [-38, -16]]} armR={[[25, -22], [14, -4]]} /><g transform="translate(358,92) rotate(10)" {...cut}><path d="M0,40 C-52,4 -34,-34 0,-12 C34,-34 52,4 0,40Z" fill="#e8467c" /><path d="M-26,6 h14 l6,-12 l9,22 l6,-10 h14" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" /></g></>,
  education: () => <><g transform="translate(126,210)" {...cut}><path d="M-60,0 L-46,-60 M60,0 L46,-60" stroke="#8a4a2c" strokeWidth="7" strokeLinecap="round" /><rect x="-72" y="-142" width="144" height="92" rx="5" fill="#8a4a2c" /><rect x="-65" y="-135" width="130" height="78" fill="#17634f" /><text x="-52" y="-100" fill="#fff" fontFamily="Grandstander Variable, sans-serif" fontSize="24" fontWeight="600">a e i o u</text><path d="M-50,-78 h22 m10,0 h30 m10,0 h16" stroke="#ffe2a0" strokeWidth="4" strokeLinecap="round" /></g><Teacher x={242} y={138} armL={[[-36, -46], [-60, -66]]} armR={[[30, -38], [28, -14]]} turn={2} /><Reader x={326} y={194} skin="a" hair="beads" top="#4f8fd0" book="#e8467c" /><Reader x={392} y={197} s={0.85} skin="c" hair="crop" top="#d9b97a" book="#5b2a86" /></>,
  alerts: () => <><g transform="translate(112,210)" {...cut}><circle cx="0" cy="-72" r="52" fill="#fff" stroke="#e8467c" strokeWidth="11" /><path d="M0,-104 V-72 L22,-58" fill="none" stroke="#4a1b4f" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><path d="M-38,-118 q-14,-18 4,-24 M38,-118 q14,-18 -4,-24" stroke="#ffb72b" strokeWidth="12" strokeLinecap="round" fill="none" /><path d="M-28,-18 l-10,16 M28,-18 l10,16" stroke="#4a1b4f" strokeWidth="9" strokeLinecap="round" /></g><Carer x={250} y={138} mood="ooh" armL={[[-36, -44], [-56, -62]]} armR={[[32, -34], [12, -22]]} /><Kid x={346} y={162} skin="c" hair="flat" top="stripe" armL={[[-26, -44], [-40, -62]]} mood="smile" /></>,
  staff: () => <><Nurse x={78} y={138} mood="laugh" /><Teacher x={170} y={138} mood="laugh" armR={[[34, -78], [38, -106]]} /><Carer x={268} y={138} armL={[[-33, -38], [-14, -22]]} armR={[[33, -38], [14, -22]]} /><Kid x={358} y={138} adult wear="tee" top="check" bottom="#5b2a86" skin="a" hair="grey" mood="smile" shoes="#4a1b4f" /></>,
  donations: () => <><Kid x={112} y={138} adult wear="tee" top="dots" bottom="#4a1b4f" skin="a" hair="afro" mood="laugh" armL={[[-30, -34], [-16, -18]]} armR={[[30, -34], [16, -18]]} front={<g transform="translate(0,-26)"><Crate /></g>} /><Cheer x={222} y={164} skin="c" hair="crop" top="wave" bottom="#1f8a6b" /><g transform="translate(316,207)" {...cut}><g transform="translate(-26,0)"><Crate /></g><g transform="translate(34,0)"><Gift /></g><g transform="translate(6,-50) scale(.9)"><Gift /></g></g></>,
  sponsors: () => <><Teacher x={92} y={138} armR={[[38, -44], [58, -38]]} holdR={<g transform="translate(4,2) scale(.8)"><Gift /></g>} mood="laugh" /><Kid x={204} y={162} skin="a" hair="puffs" wear="dress" top="check" armL={[[-25, -38], [-38, -44]]} armR={[[25, -38], [36, -50]]} mood="laugh" /><Tree x={320} y={208} s={0.95} c="#1f8a6b" /><Kid x={388} y={169} s={0.84} skin="c" hair="flat" top="stripe" armL={[[-24, -20], [-28, 0]]} /></>,
  family: () => <><Home x={104} y={206} s={1.15} /><Kid x={226} y={138} adult wear="shirt" top="#5b2a86" bottom="#8a4a2c" skin="c" hair="grey" armR={[[30, -36], [42, -14]]} mood="laugh" /><Kid x={293} y={164} skin="a" hair="beads" wear="dress" top="dots" armL={[[-22, -32], [-25, -18]]} armR={[[22, -32], [25, -18]]} mood="laugh" /><Carer x={362} y={138} top="wave" wrap="dots" armL={[[-32, -38], [-42, -14]]} /></>,
  reports: () => <><g transform="translate(34,208)" {...cut}>{[[0, 54, '#ffb72b'], [34, 88, '#57b894'], [68, 72, '#ffb72b'], [102, 120, '#57b894'], [136, 154, '#e8467c']].map(([bx, h, c]) => <rect key={bx} x={bx} y={-h} width="28" height={h} rx="3" fill={c} />)}</g><Teacher x={256} y={138} armL={[[-36, -62], [-54, -82]]} turn={-3} /><Reader x={348} y={194} skin="d" hair="puffs" top="wax" book="#e8467c" /></>,
  letters: () => <><g transform="translate(122,208)" {...cut}><rect x="-8" y="-50" width="16" height="50" fill="#8a4a2c" /><path d="M-42,-48 V-102 a30,30 0 0 1 30,-30 H42 V-48Z" fill="#e8467c" /><path d="M-42,-48 V-102 a22,30 0 0 1 44,0 V-48Z" fill="#c42a63" /><rect x="-32" y="-96" width="24" height="6" rx="3" fill="#4a1b4f" /><path d="M42,-112 h16 v-18 h-12" stroke="#ffb72b" strokeWidth="7" fill="none" strokeLinejoin="round" /></g><Kid x={40} y={163} flip={false} skin="c" hair="afro" wear="dress" top="check" armR={[[26, -46], [36, -60]]} holdR={<Letter s={0.75} r={-8} x={6} />} mood="laugh" /><Carer x={252} y={138} armL={[[-32, -38], [-14, -34]]} armR={[[32, -38], [14, -34]]} front={<g transform="translate(0,-32)"><Letter s={1.1} /></g>} /><g {...cut}><Letter x={348} y={72} s={1.3} r={12} /><Letter x={382} y={132} r={-14} /></g></>,
  door: () => <><g transform="translate(140,208)" {...cut}><rect x="-52" y="-164" width="104" height="164" fill="#5b2a86" /><rect x="-40" y="-152" width="80" height="152" fill="#ffe2a0" /><path d="M-40,-152 L8,-136 V14 L-40,0Z" fill="#e8467c" /><circle cx="0" cy="-64" r="4" fill="#ffb72b" /></g><Carer x={236} y={138} armL={[[-34, -50], [-56, -60]]} armR={[[33, -40], [40, -18]]} /><Kid x={326} y={162} skin="a" hair="crop" top="stripe" armR={[[26, -46], [36, -66]]} mood="laugh" /></>,
  rest: () => <><Tree x={118} y={206} s={1.25} /><Reader x={226} y={193} s={1.1} skin="a" hair="puffs" top="dots" book="#5b2a86" /><g transform="translate(318,206)" {...cut}><path d="M-34,0 q0,-26 26,-28 q4,-18 20,-12 q14,6 6,18 q20,4 18,22Z" fill="#f0a24a" /><path d="M-2,-38 l-2,-12 l10,7 M14,-40 l8,-9 l2,12" fill="#f0a24a" /><path d="M2,-26 q3,3 6,0 M14,-26 q3,3 6,0" stroke="#4a1b4f" strokeWidth="2" fill="none" /></g></>,
};

export default function Scene({ name, className = 'scene' }) {
  const Draw = SCENES[name];
  return Draw ? <svg className={className} viewBox="0 0 420 210" aria-hidden="true" focusable="false"><Draw /></svg> : null;
}
export const SCENE_NAMES = Object.keys(SCENES);

/** The playground on the home page. Touch a child and it hops. */
export function Playground() {
  return (
    <svg className="playground" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Paper cut-out picture: children play football, skip, read and fly a kite near their home, with two adults">
      <Cloud x={150} y={92} /><Cloud x={1000} y={62} s={1.2} /><Sun x={1106} y={150} s={0.95} />
      <path d="M0,300 C150,220 330,232 470,290 C640,212 860,214 1000,280 C1080,250 1150,252 1200,270 V520 H0Z" fill="#8fd6bd" {...cut} />
      <Home x={212} y={300} s={1.15} /><Tree x={76} y={322} s={1.05} /><Tree x={1010} y={308} s={1.15} /><Home x={868} y={286} s={0.6} />
      <path d="M0,370 C200,318 420,330 620,356 C820,318 1040,330 1200,364 V520 H0Z" fill="#57b894" {...cut} />
      <path d="M300,212 C340,300 366,330 402,352" stroke="#4a1b4f" strokeWidth="2" fill="none" /><Kite x={290} y={176} s={1.15} r={-22} />
      <Kid x={424} y={404} s={1.05} skin="c" hair="flat" top="check" bottom="#5b2a86" armL={[[-20, -52], [-22, -50]]} armR={[[26, -24], [28, -4]]} headTilt={-10} mood="laugh" />
      <Carer x={330} y={386} s={1.05} armL={[[-33, -38], [-36, -14]]} armR={[[34, -46], [52, -66]]} />
      <Teacher x={930} y={376} armL={[[-34, -40], [-30, -18]]} armR={[[32, -78], [36, -106]]} mood="laugh" />
      <Cheer x={840} y={402} skin="d" hair="afro" wear="dress" top="wave" />
      <path d="M0,456 C260,424 520,436 720,448 C900,432 1080,436 1200,452 V520 H0Z" fill="#1f8a6b" {...cut} />
      <Reader x={146} y={478} s={1.2} skin="a" hair="beads" top="#ffb72b" book="#e8467c" /><Reader x={226} y={484} s={1.05} skin="c" hair="crop" top="stripe" book="#5b2a86" />
      <Jumper x={566} y={434} s={1.25} skin="a" hair="puffs" wear="dress" top="dots" />
      <Wheels x={712} y={458} s={1.2} skin="b" hair="bob" top="check" />
      <Kid x={1000} y={450} s={1.2} skin="c" hair="crop" top="stripe" bottom="#4a1b4f" socks="#fff" shoes="#ffb72b" tilt={-6} legL={[[-9, 21], [-14, 42]]} legR={[[19, 8], [38, 20]]} armL={[[-28, -34], [-42, -42]]} armR={[[27, -24], [40, -14]]} mood="laugh" />
      <Ball x={1092} y={470} r={17} />
    </svg>
  );
}

/** Children who look over the edge of a coloured band. */
export function Peek() {
  return (
    <svg className="peek" viewBox="0 0 460 92" aria-hidden="true" focusable="false">
      {[[58, 'c', 'crop', 'stripe', 'smile'], [146, 'a', 'puffs', 'dots', 'laugh'], [236, 'd', 'flat', 'check', 'smile'], [324, 'b', 'beads', 'wave', 'laugh'], [408, 'a', 'afro', 'wax', 'smile']].map(([x, skin, hair, top, mood], i) => (
        <Kid key={x} x={x} y={i % 2 ? 112 : 120} skin={skin} hair={hair} top={top} mood={mood} armL={[[-27, -30], [-27, i % 2 ? -22 : -30]]} armR={[[27, -30], [27, i % 2 ? -22 : -30]]} />
      ))}
    </svg>
  );
}
