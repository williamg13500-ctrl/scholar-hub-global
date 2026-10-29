import type { TopicKind } from "@/lib/topicArt";

/**
 * Lightweight, text-free SVG illustrations for discipline cards and page headers.
 * Decorative by default (aria-hidden); pass `label` to make one informative.
 * Colours come from theme tokens so they follow the brand palette.
 */
const P = "hsl(var(--primary))";
const A = "hsl(var(--accent))";
const F = "hsl(var(--foreground) / 0.85)";
const M = "hsl(var(--muted-foreground) / 0.55)";
const S = "hsl(var(--card))";
const B = "hsl(var(--border))";

const Laptop = () => (
  <g>
    <rect x="70" y="40" width="180" height="112" rx="8" fill={S} stroke={B} strokeWidth="2" />
    <rect x="80" y="50" width="160" height="92" rx="4" fill="hsl(var(--background))" />
    <path d="M52 152h216l-14 14H66z" fill={B} />
  </g>
);

const scenes: Record<TopicKind, JSX.Element> = {
  code: (
    <g>
      <Laptop />
      <path d="M100 82l-12 14 12 14M220 82l12 14-12 14" stroke={P} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="118" y="70" width="56" height="6" rx="3" fill={P} />
      <rect x="128" y="84" width="72" height="6" rx="3" fill={A} />
      <rect x="128" y="98" width="44" height="6" rx="3" fill={M} />
      <rect x="118" y="112" width="64" height="6" rx="3" fill={F} opacity=".6" />
      <rect x="128" y="126" width="30" height="6" rx="3" fill={P} opacity=".7" />
    </g>
  ),
  data: (
    <g>
      <rect x="60" y="34" width="200" height="132" rx="12" fill={S} stroke={B} strokeWidth="2" />
      <path d="M80 146h160M80 146V52" stroke={M} strokeWidth="2" />
      {[30, 52, 40, 74, 62, 88].map((h, i) => (
        <rect key={i} x={92 + i * 24} y={146 - h} width="14" height={h} rx="3" fill={i % 2 ? A : P} opacity={0.6 + i * 0.06} />
      ))}
      <path d="M96 110 L122 96 L146 104 L170 76 L194 84 L218 60" stroke={F} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {[[96, 110], [122, 96], [146, 104], [170, 76], [194, 84], [218, 60]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill={F} />)}
    </g>
  ),
  ai: (
    <g>
      {[60, 100, 140].map((y) => [100, 220].map((x) => <line key={`${x}${y}`} x1={x} y1={y} x2="160" y2="70" stroke={M} strokeWidth="1.5" />))}
      {[60, 100, 140].map((y) => [60, 100, 140].map((y2) => <line key={`${y}-${y2}`} x1="100" y1={y} x2="220" y2={y2} stroke={B} strokeWidth="1.2" />))}
      {[60, 100, 140].map((y) => <line key={`c${y}`} x1="160" y1="130" x2="100" y2={y} stroke={M} strokeWidth="1.5" />)}
      {[60, 100, 140].map((y) => <circle key={`l${y}`} cx="100" cy={y} r="11" fill={P} />)}
      <circle cx="160" cy="70" r="11" fill={A} />
      <circle cx="160" cy="130" r="11" fill={A} />
      {[60, 100, 140].map((y) => <circle key={`r${y}`} cx="220" cy={y} r="11" fill={F} opacity=".8" />)}
    </g>
  ),
  security: (
    <g>
      <path d="M160 30l66 24v40c0 40-28 64-66 78-38-14-66-38-66-78V54z" fill={S} stroke={P} strokeWidth="3" />
      <rect x="136" y="92" width="48" height="38" rx="6" fill={P} />
      <path d="M144 92v-10a16 16 0 0132 0v10" stroke={F} strokeWidth="5" fill="none" />
      <circle cx="160" cy="108" r="5" fill={S} />
      <rect x="157" y="110" width="6" height="12" rx="2" fill={S} />
      {[[60, 60], [256, 70], [70, 140], [250, 140]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill={A} opacity=".7" />)}
    </g>
  ),
  web: (
    <g>
      <rect x="54" y="36" width="212" height="128" rx="10" fill={S} stroke={B} strokeWidth="2" />
      <path d="M54 58h212" stroke={B} strokeWidth="2" />
      {[68, 80, 92].map((x, i) => <circle key={x} cx={x} cy="47" r="4" fill={[P, A, M][i]} />)}
      <rect x="70" y="72" width="88" height="56" rx="6" fill={P} opacity=".85" />
      <rect x="170" y="72" width="80" height="10" rx="4" fill={F} opacity=".7" />
      <rect x="170" y="90" width="64" height="8" rx="4" fill={M} />
      <rect x="170" y="104" width="72" height="8" rx="4" fill={M} />
      <rect x="170" y="120" width="40" height="14" rx="7" fill={A} />
      <rect x="70" y="140" width="180" height="8" rx="4" fill={B} />
      <rect x="224" y="110" width="34" height="58" rx="6" fill="hsl(var(--background))" stroke={P} strokeWidth="2" />
    </g>
  ),
  hardware: (
    <g>
      <rect x="110" y="50" width="100" height="100" rx="10" fill={S} stroke={P} strokeWidth="3" />
      <rect x="135" y="75" width="50" height="50" rx="6" fill={P} />
      <rect x="148" y="88" width="24" height="24" rx="3" fill={A} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} stroke={M} strokeWidth="3" strokeLinecap="round">
          <line x1={122 + i * 19} y1="50" x2={122 + i * 19} y2="34" />
          <line x1={122 + i * 19} y1="150" x2={122 + i * 19} y2="166" />
          <line x1="110" y1={62 + i * 19} x2="94" y2={62 + i * 19} />
          <line x1="210" y1={62 + i * 19} x2="226" y2={62 + i * 19} />
        </g>
      ))}
      <path d="M60 60h34M60 60v60M226 140h34v-50" stroke={B} strokeWidth="2" fill="none" />
      <circle cx="60" cy="120" r="5" fill={A} />
      <circle cx="260" cy="90" r="5" fill={A} />
    </g>
  ),
  collaboration: (
    <g>
      <rect x="60" y="110" width="200" height="12" rx="6" fill={B} />
      {[[100, P], [160, A], [220, F]].map(([x, c]) => (
        <g key={x as number}>
          <circle cx={x as number} cy="62" r="16" fill={c as string} opacity=".9" />
          <path d={`M${(x as number) - 24} 108c0-20 10-30 24-30s24 10 24 30z`} fill={c as string} opacity=".75" />
        </g>
      ))}
      <rect x="128" y="126" width="64" height="38" rx="5" fill={S} stroke={B} strokeWidth="2" />
      <path d="M140 140h40M140 150h26" stroke={P} strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  lab: (
    <g>
      <path d="M132 40h28M140 40v40l-34 64a10 10 0 009 14h62a10 10 0 009-14l-34-64V40" fill={S} stroke={P} strokeWidth="3" strokeLinejoin="round" />
      <path d="M116 126h60l12 22a6 6 0 01-5 8h-74a6 6 0 01-5-8z" fill={P} opacity=".7" />
      <circle cx="138" cy="138" r="4" fill={S} />
      <circle cx="156" cy="130" r="3" fill={S} />
      <rect x="198" y="70" width="70" height="86" rx="8" fill={S} stroke={B} strokeWidth="2" />
      <path d="M210 90h46M210 104h34M210 118h40" stroke={A} strokeWidth="3" strokeLinecap="round" />
      <path d="M210 138l10-8 10 6 14-12 12 4" stroke={F} strokeWidth="2.5" fill="none" />
      <circle cx="74" cy="80" r="16" fill="none" stroke={A} strokeWidth="3" />
      <path d="M86 92l16 16" stroke={A} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  math: (
    <g>
      <rect x="60" y="34" width="200" height="132" rx="12" fill={S} stroke={B} strokeWidth="2" />
      <path d="M80 100h160M160 46v108" stroke={M} strokeWidth="2" />
      <path d="M86 150 Q160 -10 234 150" stroke={P} strokeWidth="3.5" fill="none" />
      <path d="M86 130 L234 62" stroke={A} strokeWidth="3" strokeDasharray="6 6" />
      <circle cx="122" cy="113" r="5" fill={F} />
      <circle cx="199" cy="78" r="5" fill={F} />
    </g>
  ),
  science: (
    <g>
      <ellipse cx="160" cy="100" rx="78" ry="28" fill="none" stroke={P} strokeWidth="2.5" />
      <ellipse cx="160" cy="100" rx="78" ry="28" fill="none" stroke={A} strokeWidth="2.5" transform="rotate(60 160 100)" />
      <ellipse cx="160" cy="100" rx="78" ry="28" fill="none" stroke={M} strokeWidth="2.5" transform="rotate(-60 160 100)" />
      <circle cx="160" cy="100" r="14" fill={P} />
      <circle cx="238" cy="100" r="6" fill={A} />
      <circle cx="121" cy="34" r="6" fill={F} />
    </g>
  ),
  business: (
    <g>
      <rect x="64" y="40" width="192" height="122" rx="12" fill={S} stroke={B} strokeWidth="2" />
      <circle cx="122" cy="101" r="38" fill={B} />
      <path d="M122 101V63a38 38 0 0136 26z" fill={P} />
      <path d="M122 101l36-12a38 38 0 01-14 43z" fill={A} />
      {[0, 1, 2].map((i) => <rect key={i} x="182" y={70 + i * 24} width={56 - i * 12} height="10" rx="5" fill={[P, A, M][i]} />)}
    </g>
  ),
};

interface Props {
  kind: TopicKind;
  className?: string;
  /** Provide only when the illustration conveys information not in nearby text. */
  label?: string;
}

const TopicArt = ({ kind, className = "", label }: Props) => (
  <svg
    viewBox="0 0 320 200"
    className={`block h-auto w-full ${className}`}
    role={label ? "img" : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    focusable="false"
    preserveAspectRatio="xMidYMid meet"
  >
    <defs>
      <radialGradient id={`ta-glow-${kind}`} cx="50%" cy="45%" r="65%">
        <stop offset="0%" stopColor="hsl(var(--primary) / 0.18)" />
        <stop offset="100%" stopColor="hsl(var(--primary) / 0)" />
      </radialGradient>
    </defs>
    <rect width="320" height="200" fill={`url(#ta-glow-${kind})`} />
    {scenes[kind]}
  </svg>
);

export default TopicArt;
