import type { ReactNode } from "react";

interface ArsenalVisualProps {
  domainId: string;
  index: string;
  variant?: string;
  className?: string;
}

const MONO = "JetBrains Mono, ui-monospace, monospace";

function WebVisual() {
  return (
    <g>
      <circle cx="304" cy="236" r="118" fill="none" stroke="#f5f5f5" strokeOpacity="0.55" strokeWidth="1.2" />
      <ellipse cx="304" cy="236" rx="118" ry="46" fill="none" stroke="#f5f5f5" strokeOpacity="0.32" strokeWidth="1" />
      <ellipse cx="304" cy="236" rx="54" ry="118" fill="none" stroke="#f5f5f5" strokeOpacity="0.32" strokeWidth="1" />
      <ellipse cx="304" cy="236" rx="106" ry="118" fill="none" stroke="#f5f5f5" strokeOpacity="0.2" strokeWidth="1" transform="rotate(24 304 236)" />
      <line x1="186" y1="236" x2="422" y2="236" stroke="#f5f5f5" strokeOpacity="0.26" strokeWidth="1" />
      <line x1="304" y1="118" x2="304" y2="354" stroke="#f5f5f5" strokeOpacity="0.26" strokeWidth="1" />
      <path d="M 218 178 A 118 118 0 0 1 360 124" fill="none" stroke="#ff1414" strokeWidth="2.2" />
      <circle cx="218" cy="178" r="5" fill="#ff1414" />
      <circle cx="360" cy="124" r="4" fill="#f5f5f5" />
      <circle cx="352" cy="294" r="5" fill="#ff1414" />
      <circle cx="352" cy="294" r="14" fill="none" stroke="#ff1414" strokeOpacity="0.45" strokeWidth="1" />
      <g>
        <rect x="46" y="58" width="168" height="102" fill="#080505" stroke="#4a3030" strokeWidth="1.2" />
        <line x1="46" y1="82" x2="214" y2="82" stroke="#3a2020" strokeWidth="1" />
        <circle cx="60" cy="70" r="2.6" fill="#ff1414" />
        <circle cx="70" cy="70" r="2.6" fill="#7a5a5a" />
        <circle cx="80" cy="70" r="2.6" fill="#7a5a5a" />
        <text x="60" y="106" fill="#f5f5f5" fillOpacity="0.86" fontFamily={MONO} fontSize="10" letterSpacing="0.08em">
          GET /account
        </text>
        <text x="60" y="126" fill="#ff5a5a" fontFamily={MONO} fontSize="10" letterSpacing="0.08em">
          200 OK
        </text>
        <line x1="60" y1="140" x2="150" y2="140" stroke="#f5f5f5" strokeOpacity="0.22" strokeWidth="3" />
      </g>
      <path d="M 214 120 C 262 122 284 146 296 164" fill="none" stroke="#ff1414" strokeOpacity="0.65" strokeWidth="1.2" strokeDasharray="4 5" />
      <g transform="translate(456 74)">
        <rect x="0" y="14" width="42" height="34" fill="none" stroke="#f5f5f5" strokeOpacity="0.55" strokeWidth="1.3" />
        <path d="M 8 14 V 5 A 13 13 0 0 1 34 5 V 14" fill="none" stroke="#f5f5f5" strokeOpacity="0.55" strokeWidth="1.3" />
        <circle cx="21" cy="30" r="5" fill="#ff1414" />
        <line x1="21" y1="33" x2="21" y2="40" stroke="#ff1414" strokeWidth="2" />
      </g>
      <g transform="translate(112 366)">
        <path d="M 0 0 L 22 38 L 8 32 L 14 54 L 4 56 L -2 34 L -12 42 Z" fill="#ff1414" stroke="#ff6a6a" strokeWidth="1" transform="rotate(18 6 26)" />
      </g>
    </g>
  );
}

function CryptoVisual() {
  return (
    <g>
      <circle cx="184" cy="224" r="88" fill="none" stroke="#ff1414" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 8" />
      <circle cx="184" cy="224" r="66" fill="#0a0505" stroke="#ff1414" strokeOpacity="0.85" strokeWidth="2.2" />
      <circle cx="184" cy="224" r="34" fill="none" stroke="#f5f5f5" strokeOpacity="0.75" strokeWidth="1.8" />
      <circle cx="184" cy="224" r="10" fill="#ff1414" />
      <path d="M 250 212 H 488 V 236 H 458 V 264 H 430 V 236 H 406 V 256 H 378 V 236 H 348 V 270 H 320 V 236 H 250 Z" fill="#0c0606" stroke="#ff1414" strokeWidth="2" strokeLinejoin="round" />
      <line x1="270" y1="222" x2="472" y2="222" stroke="#f5f5f5" strokeOpacity="0.28" strokeWidth="1" />
      <g fontFamily={MONO} fontSize="9.5" letterSpacing="0.1em" fill="#f5f5f5" fillOpacity="0.62">
        <text x="66" y="78">p = 61</text>
        <text x="66" y="96">q = 53</text>
        <text x="150" y="78" fill="#ff5a5a" fillOpacity="1">
          e = 17
        </text>
        <text x="70" y="368">n = 3233</text>
        <text x="70" y="386">d = 2753</text>
      </g>
      <g fontFamily={MONO} fontSize="11" fill="#f5f5f5" fillOpacity="0.32">
        <text x="442" y="72">0110</text>
        <text x="430" y="90">1001</text>
        <text x="454" y="108">1101</text>
        <text x="452" y="388">1010</text>
        <text x="430" y="406">0111</text>
      </g>
      <path d="M 184 138 V 108 H 258 V 86" fill="none" stroke="#f5f5f5" strokeOpacity="0.35" strokeWidth="1" />
      <circle cx="258" cy="86" r="4" fill="#ff1414" />
      <path d="M 184 310 V 342 H 124 V 368" fill="none" stroke="#f5f5f5" strokeOpacity="0.35" strokeWidth="1" />
      <circle cx="124" cy="368" r="4" fill="#f5f5f5" fillOpacity="0.8" />
      <rect x="388" y="320" width="112" height="58" fill="#080505" stroke="#3d2626" strokeWidth="1" />
      <text x="400" y="342" fill="#f5f5f5" fillOpacity="0.7" fontFamily={MONO} fontSize="9" letterSpacing="0.1em">
        ROTATE / XOR
      </text>
      <text x="400" y="362" fill="#ff5a5a" fontFamily={MONO} fontSize="9" letterSpacing="0.1em">
        0x9F 0x2C
      </text>
    </g>
  );
}

function ReverseVisual() {
  const blocks = [
    { y: 88, label: "push rbp", muted: false },
    { y: 126, label: "mov rbp, rsp", muted: false },
    { y: 164, label: "cmp [rbp-4], 0x2a", muted: true },
    { y: 202, label: "jne 0x4011c0", muted: false },
  ];
  return (
    <g>
      {blocks.map((block) => (
        <g key={block.label}>
          <rect x="44" y={block.y} width="178" height="28" fill={block.muted ? "#120808" : "#070505"} stroke={block.muted ? "#ff1414" : "#352222"} strokeOpacity={block.muted ? 0.8 : 1} strokeWidth="1" />
          <text x="56" y={block.y + 18} fill={block.muted ? "#ff7a7a" : "#f5f5f5"} fillOpacity={block.muted ? 1 : 0.72} fontFamily={MONO} fontSize="9.5" letterSpacing="0.05em">
            {block.label}
          </text>
        </g>
      ))}
      <path d="M 222 178 H 262 V 214 H 296" fill="none" stroke="#ff1414" strokeOpacity="0.75" strokeWidth="1.3" />
      <path d="M 288 207 L 298 214 L 288 221" fill="none" stroke="#ff1414" strokeWidth="1.3" />
      <rect x="272" y="152" width="126" height="126" fill="#0b0606" stroke="#f5f5f5" strokeOpacity="0.55" strokeWidth="1.5" />
      <rect x="300" y="180" width="70" height="70" fill="none" stroke="#ff1414" strokeWidth="1.5" />
      <text x="335" y="221" textAnchor="middle" fill="#ff5a5a" fontFamily={MONO} fontSize="11" letterSpacing="0.08em">
        0x2A
      </text>
      {[0, 1, 2, 3, 4].map((pin) => (
        <g key={pin}>
          <line x1={288 + pin * 20} y1="152" x2={288 + pin * 20} y2="126" stroke="#f5f5f5" strokeOpacity="0.4" strokeWidth="1.4" />
          <line x1={288 + pin * 20} y1="278" x2={288 + pin * 20} y2="304" stroke="#f5f5f5" strokeOpacity="0.4" strokeWidth="1.4" />
          <line x1="272" y1={168 + pin * 20} x2="244" y2={168 + pin * 20} stroke="#f5f5f5" strokeOpacity="0.4" strokeWidth="1.4" />
          <line x1="398" y1={168 + pin * 20} x2="426" y2={168 + pin * 20} stroke="#f5f5f5" strokeOpacity="0.4" strokeWidth="1.4" />
        </g>
      ))}
      <path d="M 398 214 H 470 M 460 204 L 470 214 L 460 224" fill="none" stroke="#ff1414" strokeWidth="1.4" />
      <circle cx="486" cy="214" r="16" fill="#0d0707" stroke="#f5f5f5" strokeOpacity="0.6" strokeWidth="1.2" />
      <path d="M 480 208 L 486 202 L 492 208 M 480 220 L 486 226 L 492 220" fill="none" stroke="#ff5a5a" strokeWidth="1.4" />
      <circle cx="148" cy="306" r="64" fill="#070404" fillOpacity="0.4" stroke="#ff1414" strokeOpacity="0.75" strokeWidth="1.8" />
      <line x1="194" y1="352" x2="236" y2="394" stroke="#ff1414" strokeWidth="4" strokeLinecap="square" />
      <text x="108" y="294" fill="#f5f5f5" fillOpacity="0.62" fontFamily={MONO} fontSize="9">
        0x401168
      </text>
      <text x="112" y="312" fill="#ff5a5a" fontFamily={MONO} fontSize="9">
        cmp / jne
      </text>
      <text x="424" y="356" fill="#f5f5f5" fillOpacity="0.45" fontFamily={MONO} fontSize="9" letterSpacing="0.08em">
        STR / XREF
      </text>
      <text x="424" y="372" fill="#f5f5f5" fillOpacity="0.3" fontFamily={MONO} fontSize="9" letterSpacing="0.08em">
        .text / .rodata
      </text>
    </g>
  );
}

function PwnVisual() {
  const frames = [
    { label: "char buffer[64]", offset: "rbp-0x50", y: 118, w: 190 },
    { label: "saved rbp", offset: "rbp", y: 168, w: 132 },
    { label: "return address", offset: "rbp+0x8", y: 218, w: 158, highlight: true },
    { label: "stack canary", offset: "fs:0x28", y: 268, w: 142 },
    { label: "libc frame", offset: "rsp", y: 318, w: 214 },
  ];
  return (
    <g>
      <text x="244" y="86" fill="#f5f5f5" fillOpacity="0.42" fontFamily={MONO} fontSize="9" letterSpacing="0.16em">
        HIGH ADDRESS
      </text>
      {frames.map((frame) => (
        <g key={frame.label}>
          <rect
            x="200"
            y={frame.y}
            width={frame.w}
            height="36"
            fill={frame.highlight ? "#190808" : "#070505"}
            stroke={frame.highlight ? "#ff1414" : "#f5f5f5"}
            strokeOpacity={frame.highlight ? 1 : 0.32}
            strokeWidth={frame.highlight ? 1.7 : 1.1}
          />
          <text x="212" y={frame.y + 22} fill={frame.highlight ? "#ff6a6a" : "#f5f5f5"} fillOpacity={frame.highlight ? 1 : 0.76} fontFamily={MONO} fontSize="9.5" letterSpacing="0.04em">
            {frame.label}
          </text>
          <text x="186" y={frame.y + 22} textAnchor="end" fill="#f5f5f5" fillOpacity="0.36" fontFamily={MONO} fontSize="8.5">
            {frame.offset}
          </text>
        </g>
      ))}
      <rect x="200" y="118" width="298" height="15" fill="#ff1414" fillOpacity="0.82" />
      <rect x="200" y="140" width="298" height="7" fill="#ff1414" fillOpacity="0.38" />
      <text x="386" y="130" fill="#080202" fontFamily={MONO} fontSize="8.5" fontWeight="700" letterSpacing="0.08em">
        0x4141414141414141
      </text>
      <path d="M 420 150 C 452 172 452 205 388 226" fill="none" stroke="#ff5a5a" strokeWidth="1.4" strokeDasharray="4 4" />
      <path d="M 398 216 L 386 226 L 400 232" fill="none" stroke="#ff5a5a" strokeWidth="1.4" />
      <g transform="translate(470 114)">
        <rect x="0" y="0" width="48" height="24" fill="#0a0606" stroke="#f5f5f5" strokeOpacity="0.4" />
        <text x="24" y="16" textAnchor="middle" fill="#ff5a5a" fontFamily={MONO} fontSize="9">
          RIP
        </text>
      </g>
      <path d="M 470 126 H 458 V 236 H 358" fill="none" stroke="#ff1414" strokeOpacity="0.6" strokeWidth="1.2" />
      <path d="M 366 230 L 356 236 L 366 242" fill="none" stroke="#ff1414" strokeOpacity="0.8" strokeWidth="1.2" />
      <line x1="252" y1="360" x2="252" y2="386" stroke="#ff1414" strokeWidth="1.4" />
      <path d="M 244 378 L 252 388 L 260 378" fill="none" stroke="#ff1414" strokeWidth="1.4" />
      <text x="264" y="384" fill="#f5f5f5" fillOpacity="0.46" fontFamily={MONO} fontSize="9" letterSpacing="0.14em">
        GROWTH DIRECTION
      </text>
    </g>
  );
}

function ForensicsVisual() {
  const ridges = [
    "M 282 146 C 238 146 206 184 206 232 C 206 278 228 318 258 350",
    "M 282 160 C 246 160 220 192 220 234 C 220 278 240 312 266 342",
    "M 282 174 C 254 174 234 200 234 236 C 234 274 252 306 274 334",
    "M 282 188 C 262 188 248 208 248 238 C 248 270 262 296 282 322",
    "M 282 202 C 270 202 262 216 262 240 C 262 264 272 286 288 304",
    "M 282 218 C 278 218 276 226 276 242 C 276 254 280 266 284 274",
    "M 294 146 C 334 150 362 186 362 232 C 362 260 352 290 334 316",
    "M 294 160 C 326 164 348 194 348 234 C 348 260 338 286 324 308",
    "M 296 174 C 318 178 334 202 334 238 C 334 260 326 280 314 298",
    "M 298 190 C 312 194 320 212 320 240 C 320 258 314 274 306 286",
    "M 300 210 C 306 212 310 224 310 242 C 310 252 308 262 304 270",
  ];
  return (
    <g>
      <defs>
        <clipPath id="fp-clip">
          <circle cx="282" cy="240" r="118" />
        </clipPath>
      </defs>
      <circle cx="282" cy="240" r="132" fill="#080404" stroke="#2c1a1a" strokeWidth="1.2" />
      <circle cx="282" cy="240" r="118" fill="none" stroke="#ff1414" strokeOpacity="0.38" strokeWidth="1" strokeDasharray="3 9" />
      <g clipPath="url(#fp-clip)" fill="none" strokeLinecap="round">
        {ridges.map((d, index) => (
          <path
            key={d}
            d={d}
            stroke={index === 2 || index === 7 ? "#ff4a4a" : "#f5f5f5"}
            strokeOpacity={index === 2 || index === 7 ? 0.88 : 0.5}
            strokeWidth={index === 2 || index === 7 ? 2 : 1.6}
          />
        ))}
      </g>
      <circle cx="282" cy="240" r="118" fill="none" stroke="#f5f5f5" strokeOpacity="0.35" strokeWidth="1.2" />
      <line x1="150" y1="240" x2="414" y2="240" stroke="#ff1414" strokeOpacity="0.55" strokeWidth="1.2" />
      <rect x="150" y="233" width="264" height="14" fill="#ff1414" fillOpacity="0.1" />
      <g fontFamily={MONO} fontSize="9" letterSpacing="0.1em">
        <rect x="60" y="86" width="112" height="34" fill="#080505" stroke="#3b2626" />
        <text x="72" y="107" fill="#f5f5f5" fillOpacity="0.72">
          EXIF / GEO
        </text>
        <rect x="426" y="92" width="80" height="34" fill="#080505" stroke="#3b2626" />
        <text x="438" y="113" fill="#ff5a5a">
          PCAP
        </text>
        <rect x="62" y="356" width="96" height="34" fill="#080505" stroke="#3b2626" />
        <text x="74" y="377" fill="#f5f5f5" fillOpacity="0.72">
          MEMORY
        </text>
        <rect x="426" y="348" width="86" height="34" fill="#080505" stroke="#3b2626" />
        <text x="438" y="369" fill="#ff5a5a">
          IMAGE
        </text>
      </g>
      <path d="M 172 104 H 198 L 224 146" fill="none" stroke="#f5f5f5" strokeOpacity="0.28" strokeDasharray="3 4" />
      <path d="M 426 112 H 398 L 370 170" fill="none" stroke="#ff1414" strokeOpacity="0.45" strokeDasharray="3 4" />
      <path d="M 158 366 H 190 L 214 326" fill="none" stroke="#f5f5f5" strokeOpacity="0.28" strokeDasharray="3 4" />
      <path d="M 426 364 H 398 L 372 310" fill="none" stroke="#ff1414" strokeOpacity="0.45" strokeDasharray="3 4" />
    </g>
  );
}

function OsintVisual() {
  return (
    <g>
      <circle cx="278" cy="240" r="148" fill="none" stroke="#f5f5f5" strokeOpacity="0.22" strokeWidth="1" />
      <circle cx="278" cy="240" r="104" fill="none" stroke="#f5f5f5" strokeOpacity="0.3" strokeWidth="1" />
      <circle cx="278" cy="240" r="60" fill="none" stroke="#f5f5f5" strokeOpacity="0.38" strokeWidth="1" />
      <circle cx="278" cy="240" r="18" fill="none" stroke="#ff1414" strokeOpacity="0.8" strokeWidth="1.2" />
      <line x1="278" y1="82" x2="278" y2="398" stroke="#f5f5f5" strokeOpacity="0.2" strokeWidth="1" />
      <line x1="120" y1="240" x2="436" y2="240" stroke="#f5f5f5" strokeOpacity="0.2" strokeWidth="1" />
      <path d="M 278 240 L 278 92 A 148 148 0 0 1 414 176 Z" fill="#ff1414" fillOpacity="0.1" />
      <path d="M 278 92 A 148 148 0 0 1 414 176" fill="none" stroke="#ff1414" strokeWidth="2" />
      <circle cx="278" cy="240" r="4" fill="#ff1414" />
      <g>
        <circle cx="358" cy="176" r="5" fill="#ff1414" />
        <circle cx="358" cy="176" r="16" fill="none" stroke="#ff1414" strokeOpacity="0.55" strokeWidth="1" />
        <circle cx="358" cy="176" r="28" fill="none" stroke="#ff1414" strokeOpacity="0.25" strokeWidth="1" />
        <circle cx="204" cy="286" r="4.5" fill="#f5f5f5" />
        <circle cx="318" cy="324" r="4" fill="#ff1414" fillOpacity="0.8" />
        <circle cx="226" cy="172" r="3.5" fill="#f5f5f5" fillOpacity="0.65" />
      </g>
      <path d="M 358 176 L 438 112 H 492" fill="none" stroke="#ff1414" strokeOpacity="0.6" strokeWidth="1" strokeDasharray="4 4" />
      <path d="M 204 286 L 118 330 H 64" fill="none" stroke="#f5f5f5" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="4 4" />
      <rect x="434" y="88" width="76" height="30" fill="#0a0606" stroke="#ff1414" strokeOpacity="0.55" />
      <text x="444" y="107" fill="#ff6a6a" fontFamily={MONO} fontSize="8.5" letterSpacing="0.1em">
        48.9 / 2.3
      </text>
      <rect x="42" y="318" width="104" height="30" fill="#080505" stroke="#3a2828" />
      <text x="52" y="337" fill="#f5f5f5" fillOpacity="0.7" fontFamily={MONO} fontSize="8.5" letterSpacing="0.1em">
        OPEN SOURCE
      </text>
      <path d="M 278 240 L 336 224" fill="none" stroke="#ff1414" strokeOpacity="0.35" strokeWidth="1" />
      <text x="278" y="416" textAnchor="middle" fill="#f5f5f5" fillOpacity="0.36" fontFamily={MONO} fontSize="8.5" letterSpacing="0.2em">
        VERIFY / CORROBORATE / RECORD
      </text>
    </g>
  );
}

function isoCube(cx: number, cy: number, size: number, accent: boolean) {
  const h = size * 0.866;
  const top = `${cx},${cy - size} ${cx + h},${cy - size / 2} ${cx},${cy} ${cx - h},${cy - size / 2}`;
  const left = `${cx - h},${cy - size / 2} ${cx},${cy} ${cx},${cy + size} ${cx - h},${cy + size / 2}`;
  const right = `${cx + h},${cy - size / 2} ${cx},${cy} ${cx},${cy + size} ${cx + h},${cy + size / 2}`;
  const stroke = accent ? "#ff1414" : "#f5f5f5";
  const opacity = accent ? 0.95 : 0.42;
  return (
    <g key={`${cx}-${cy}`}>
      <polygon points={top} fill={accent ? "#2a0808" : "#0a0707"} stroke={stroke} strokeOpacity={opacity} strokeWidth="1.5" />
      <polygon points={left} fill="#070404" stroke={stroke} strokeOpacity={opacity} strokeWidth="1.5" />
      <polygon points={right} fill={accent ? "#180606" : "#0d0808"} stroke={stroke} strokeOpacity={opacity} strokeWidth="1.5" />
      <line x1={cx} y1={cy} x2={cx} y2={cy + size} stroke={stroke} strokeOpacity={opacity * 0.6} strokeWidth="1" />
    </g>
  );
}

function BlockchainVisual() {
  return (
    <g>
      {isoCube(134, 186, 46, false)}
      {isoCube(278, 238, 54, true)}
      {isoCube(428, 196, 46, false)}
      <path d="M 186 210 L 220 226" fill="none" stroke="#f5f5f5" strokeOpacity="0.4" strokeWidth="1.4" strokeDasharray="4 4" />
      <path d="M 338 240 L 376 222" fill="none" stroke="#ff1414" strokeOpacity="0.7" strokeWidth="1.4" strokeDasharray="4 4" />
      <path d="M 216 220 L 224 229 L 213 231" fill="none" stroke="#f5f5f5" strokeOpacity="0.5" strokeWidth="1.2" />
      <path d="M 374 228 L 382 220 L 385 231" fill="none" stroke="#ff1414" strokeOpacity="0.8" strokeWidth="1.2" />
      <g fontFamily={MONO} fontSize="8.5" letterSpacing="0.08em">
        <text x="76" y="272" fill="#f5f5f5" fillOpacity="0.48">
          0x8f...a2c1
        </text>
        <text x="216" y="334" fill="#ff6a6a">
          0x41...9be0
        </text>
        <text x="378" y="282" fill="#f5f5f5" fillOpacity="0.48">
          0x7d...03fa
        </text>
      </g>
      <g transform="translate(72 330)">
        <rect x="0" y="0" width="132" height="48" fill="#080505" stroke="#3c2828" />
        <text x="14" y="19" fill="#f5f5f5" fillOpacity="0.55" fontFamily={MONO} fontSize="8" letterSpacing="0.12em">
          CALL DATA
        </text>
        <text x="14" y="36" fill="#ff5a5a" fontFamily={MONO} fontSize="9" letterSpacing="0.04em">
          transfer(addr, amt)
        </text>
      </g>
      <path d="M 204 354 H 252 V 296" fill="none" stroke="#ff1414" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 4" />
      <circle cx="252" cy="294" r="4" fill="#ff1414" />
      <g transform="translate(444 316)" fontFamily={MONO} fontSize="9" letterSpacing="0.1em">
        <rect x="0" y="0" width="66" height="52" fill="#080505" stroke="#3c2828" />
        <text x="12" y="20" fill="#f5f5f5" fillOpacity="0.55">
          BLOCK
        </text>
        <text x="12" y="38" fill="#ff5a5a">
          #0001
        </text>
      </g>
    </g>
  );
}

function MiscVisual() {
  return (
    <g>
      <g transform="translate(262 204)">
        <polygon points="0,-86 78,-42 78,42 0,86 -78,42 -78,-42" fill="#080505" stroke="#f5f5f5" strokeOpacity="0.58" strokeWidth="1.4" />
        <polygon points="0,-86 0,0 78,42" fill="none" stroke="#f5f5f5" strokeOpacity="0.34" strokeWidth="1.1" />
        <polygon points="0,0 -78,42 0,86" fill="none" stroke="#f5f5f5" strokeOpacity="0.34" strokeWidth="1.1" />
        <line x1="-78" y1="-42" x2="0" y2="0" stroke="#ff1414" strokeOpacity="0.8" strokeWidth="1.4" />
        <line x1="0" y1="0" x2="78" y2="-42" stroke="#ff1414" strokeOpacity="0.8" strokeWidth="1.4" />
        <line x1="0" y1="-86" x2="0" y2="86" stroke="#ff1414" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="4 5" />
        <circle cx="0" cy="0" r="5" fill="#ff1414" />
      </g>
      <circle cx="128" cy="118" r="34" fill="none" stroke="#f5f5f5" strokeOpacity="0.4" strokeWidth="1.2" />
      <rect x="112" y="102" width="52" height="52" fill="none" stroke="#ff1414" strokeOpacity="0.75" strokeWidth="1.2" />
      <polygon points="422,84 458,146 386,146" fill="none" stroke="#f5f5f5" strokeOpacity="0.45" strokeWidth="1.2" />
      <circle cx="422" cy="330" r="36" fill="none" stroke="#ff1414" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="4 5" />
      <g fontFamily={MONO} fill="#f5f5f5">
        <text x="74" y="226" fillOpacity="0.42" fontSize="12">
          {"{ }"}
        </text>
        <text x="442" y="252" fillOpacity="0.42" fontSize="12">
          0x7F
        </text>
        <text x="92" y="300" fill="#ff5a5a" fontSize="11">
          &lt;?=&gt;
        </text>
        <text x="430" y="122" fillOpacity="0.35" fontSize="9" letterSpacing="0.1em">
          XOR / B64
        </text>
      </g>
      <path d="M 42 396 C 76 396 84 368 108 368 C 132 368 138 418 162 418 C 186 418 194 372 218 372 C 242 372 248 408 272 408 C 296 408 304 360 328 360 C 352 360 360 404 384 404 C 408 404 416 378 440 378 C 462 378 470 396 490 392" fill="none" stroke="#ff1414" strokeOpacity="0.7" strokeWidth="1.5" />
      <circle cx="328" cy="360" r="4" fill="#ff1414" />
    </g>
  );
}

function renderVisual(domainId: string): ReactNode {
  switch (domainId) {
    case "web-security":
      return <WebVisual />;
    case "cryptography":
      return <CryptoVisual />;
    case "reverse-engineering":
      return <ReverseVisual />;
    case "binary-exploitation":
      return <PwnVisual />;
    case "digital-forensics":
      return <ForensicsVisual />;
    case "osint":
      return <OsintVisual />;
    case "blockchain-security":
      return <BlockchainVisual />;
    default:
      return <MiscVisual />;
  }
}

export function ArsenalVisual({ domainId, index, variant = "main", className }: ArsenalVisualProps) {
  const prefix = `ars-${domainId}-${variant}`;
  return (
    <div className={className}>
      <svg
        viewBox="0 0 560 460"
        role="img"
        aria-label={`Abstract diagram illustrating the ${domainId.replaceAll("-", " ")} domain`}
        className="block h-auto w-full"
      >
        <defs>
          <radialGradient id={`${prefix}-glow`} cx="54%" cy="48%" r="55%">
            <stop offset="0%" stopColor="#cc0000" stopOpacity="0.24" />
            <stop offset="60%" stopColor="#750000" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <pattern id={`${prefix}-grid`} width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 H 0 V 40" fill="none" stroke="#f5f5f5" strokeOpacity="0.045" strokeWidth="1" />
          </pattern>
        </defs>

        <rect width="560" height="460" fill="#060303" />
        <rect width="560" height="460" fill={`url(#${prefix}-grid)`} />
        <rect width="560" height="460" fill={`url(#${prefix}-glow)`} />

        <text x="40" y="388" fontFamily="Bebas Neue, sans-serif" fontSize="210" fill="#f5f5f5" fillOpacity="0.035" letterSpacing="0.02em">
          {index}
        </text>

        <g>{renderVisual(domainId)}</g>

        <g fill="none" stroke="#f5f5f5" strokeOpacity="0.34" strokeWidth="1.2">
          <path d="M 22 42 V 22 H 42" />
          <path d="M 518 22 H 538 V 42" />
          <path d="M 22 418 V 438 H 42" />
          <path d="M 518 438 H 538 V 418" />
        </g>
        <text x="44" y="44" fontFamily={MONO} fontSize="8.5" fill="#f5f5f5" fillOpacity="0.46" letterSpacing="0.18em">
          FIELD / {index}
        </text>
        <text x="516" y="44" textAnchor="end" fontFamily={MONO} fontSize="8.5" fill="#ff5a5a" fillOpacity="0.82" letterSpacing="0.18em">
          BL0ODM0ON
        </text>
        <line x1="44" y1="54" x2="516" y2="54" stroke="#f5f5f5" strokeOpacity="0.1" strokeWidth="1" />
      </svg>
    </div>
  );
}
