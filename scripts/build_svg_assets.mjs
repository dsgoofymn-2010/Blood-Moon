/**
 * Builds the original illustrated assets used across the site:
 * eight member portraits and one ink landscape plate.
 *
 * The SVG sources are deterministic (seeded) and written to scripts/source-art
 * for reference. WebP renders go to public/.
 *
 * Usage: node scripts/build_svg_assets.mjs
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SOURCE_DIR = path.join(ROOT, "scripts", "source-art");
const AVATAR_DIR = path.join(ROOT, "public", "avatars");
const IMAGE_DIR = path.join(ROOT, "public", "images");
fs.mkdirSync(SOURCE_DIR, { recursive: true });
fs.mkdirSync(AVATAR_DIR, { recursive: true });
fs.mkdirSync(IMAGE_DIR, { recursive: true });

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wrapDiamonds(x, y, length, width, step = 22) {
  let out = "";
  for (let d = step * 0.65; d < length - step * 0.35; d += step) {
    out += `<path d="M ${-width / 2 + 2} ${d - step * 0.32} L 0 ${d} L ${width / 2 - 2} ${d - step * 0.32} L 0 ${d - step * 0.64} Z" fill="#8c0d0d" opacity=".9"/>`;
    out += `<path d="M ${-width / 2 + 5} ${d - step * 0.3} L 0 ${d - 3} L ${width / 2 - 5} ${d - step * 0.3}" fill="none" stroke="#e01a12" stroke-opacity=".35" stroke-width="1"/>`;
  }
  return out;
}

function tsuka({ x, y, length = 170, width = 28, angle = 0 }) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <rect x="${-width / 2}" y="0" width="${width}" height="${length}" rx="4" fill="#0b0b0b" stroke="#333" stroke-width="1.5"/>
    <rect x="${-width / 2 + 1}" y="3" width="${width - 2}" height="${length - 6}" fill="#151515"/>
    ${wrapDiamonds(0, 6, length - 8, width, 21)}
    <rect x="${-width / 2 - 3}" y="-7" width="${width + 6}" height="14" rx="3" fill="#2b2b2b" stroke="#555" stroke-width="1"/>
    <line x1="${-width / 2 + 4}" y1="0" x2="${-width / 2 + 4}" y2="${length}" stroke="#5b5b5b" stroke-opacity=".45" stroke-width="1.5"/>
    <rect x="${-width / 2 - 2}" y="${length - 9}" width="${width + 4}" height="14" rx="2" fill="#222" stroke="#565656" stroke-width="1"/>
  </g>`;
}

function tsuba({ x, y, angle = 0, rx = 57, ry = 11, collarsOnly = false }) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <rect x="-17" y="-16" width="34" height="30" rx="2" fill="url(#steelG)" stroke="#555" stroke-width="1"/>
    ${collarsOnly ? "" : `<ellipse cx="0" cy="8" rx="${rx}" ry="${ry}" fill="#171717" stroke="#5d5d5d" stroke-width="2.5"/>
    <ellipse cx="0" cy="6" rx="${rx - 9}" ry="${ry - 4}" fill="#090909" stroke="#2c2c2c" stroke-width="1.5"/>
    <ellipse cx="${-rx * 0.55}" cy="6" rx="${rx * 0.12}" ry="${ry * 0.35}" fill="#040404" stroke="#4a4a4a" stroke-width="1"/>
    <ellipse cx="${rx * 0.55}" cy="6" rx="${rx * 0.12}" ry="${ry * 0.35}" fill="#040404" stroke="#4a4a4a" stroke-width="1"/>`}
  </g>`;
}

function fullSword({ x, y, angle = 0, handleLength = 175, bladeLength = 660, bladeWidth = 19, guard = 60 }) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    ${tsuka({ x: 0, y: 0, length: handleLength, width: 27, angle: 0 })}
    ${tsuba({ x: 0, y: handleLength + 12, angle: 0, rx: guard, ry: 10 })}
    <rect x="-17" y="${handleLength + 22}" width="34" height="34" fill="url(#steelG)" stroke="#6a6a6a" stroke-width="1"/>
    <path d="M ${-bladeWidth / 2} ${handleLength + 56} L ${bladeWidth / 2} ${handleLength + 56} L ${bladeWidth / 2 - 3} ${handleLength + bladeLength - 55} L 0 ${handleLength + bladeLength} L ${-bladeWidth / 2 + 3} ${handleLength + bladeLength - 55} Z" fill="url(#bladeG)" stroke="#444" stroke-width="1"/>
    <path d="M ${bladeWidth / 2 - 2.5} ${handleLength + 62} L ${bladeWidth / 2 - 5} ${handleLength + bladeLength - 62} L 0 ${handleLength + bladeLength - 4}" fill="none" stroke="#f0f0f0" stroke-opacity=".8" stroke-width="2"/>
    <path d="M ${-bladeWidth / 2 + 4} ${handleLength + 70} Q ${-1} ${handleLength + 180} ${-bladeWidth / 2 + 5} ${handleLength + 300} T ${-bladeWidth / 2 + 6} ${handleLength + 520}" fill="none" stroke="#8f8f8f" stroke-opacity=".4" stroke-width="1.4"/>
    <line x1="${-bladeWidth / 2 - 1.5}" y1="${handleLength + 62}" x2="${-bladeWidth / 2 - 0.5}" y2="${handleLength + bladeLength - 70}" stroke="#c91414" stroke-opacity=".65" stroke-width="1.4"/>
  </g>`;
}

const SHARED_DEFS = `
  <radialGradient id="bgWash" cx="56%" cy="30%" r="82%">
    <stop offset="0" stop-color="#260505"/>
    <stop offset=".42" stop-color="#0c0303"/>
    <stop offset=".8" stop-color="#030303"/>
    <stop offset="1" stop-color="#000"/>
  </radialGradient>
  <radialGradient id="moonG" cx="40%" cy="34%" r="72%">
    <stop offset="0" stop-color="#ff4030"/>
    <stop offset=".28" stop-color="#e31010"/>
    <stop offset=".62" stop-color="#9c0202"/>
    <stop offset=".88" stop-color="#560000"/>
    <stop offset="1" stop-color="#2e0000"/>
  </radialGradient>
  <radialGradient id="moonShade" cx="44%" cy="38%" r="66%">
    <stop offset=".55" stop-color="#000" stop-opacity="0"/>
    <stop offset=".86" stop-color="#100000" stop-opacity=".42"/>
    <stop offset="1" stop-color="#050000" stop-opacity=".72"/>
  </radialGradient>
  <radialGradient id="glowG" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#ff2a1f" stop-opacity=".34"/>
    <stop offset=".55" stop-color="#a60000" stop-opacity=".12"/>
    <stop offset="1" stop-color="#780000" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="cloakG" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#2a2a2a"/>
    <stop offset=".35" stop-color="#111"/>
    <stop offset=".78" stop-color="#060606"/>
    <stop offset="1" stop-color="#000"/>
  </linearGradient>
  <linearGradient id="charcoalG" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#363636"/>
    <stop offset=".5" stop-color="#171717"/>
    <stop offset="1" stop-color="#050505"/>
  </linearGradient>
  <linearGradient id="armorG" x1="0" y1="0" x2="1" y2=".7">
    <stop offset="0" stop-color="#3f3f3f"/>
    <stop offset=".35" stop-color="#1b1b1b"/>
    <stop offset=".72" stop-color="#0c0c0c"/>
    <stop offset="1" stop-color="#020202"/>
  </linearGradient>
  <linearGradient id="steelG" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#0b0b0b"/>
    <stop offset=".3" stop-color="#3e3e3e"/>
    <stop offset=".55" stop-color="#bdbdbd"/>
    <stop offset=".7" stop-color="#4c4c4c"/>
    <stop offset="1" stop-color="#090909"/>
  </linearGradient>
  <linearGradient id="bladeG" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#0b0b0b"/>
    <stop offset=".3" stop-color="#3b3b3b"/>
    <stop offset=".56" stop-color="#555"/>
    <stop offset=".82" stop-color="#d6d6d6"/>
    <stop offset=".9" stop-color="#f4f4f4"/>
    <stop offset="1" stop-color="#6b6b6b"/>
  </linearGradient>
  <linearGradient id="strawG" x1="0" y1="0" x2="1" y2=".8">
    <stop offset="0" stop-color="#3d3933"/>
    <stop offset=".35" stop-color="#1d1b18"/>
    <stop offset=".75" stop-color="#0d0c0b"/>
    <stop offset="1" stop-color="#050505"/>
  </linearGradient>
  <linearGradient id="redRimG" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ff2a1f" stop-opacity="0"/>
    <stop offset=".65" stop-color="#e0170f" stop-opacity=".5"/>
    <stop offset="1" stop-color="#ff3024" stop-opacity=".95"/>
  </linearGradient>
  <linearGradient id="bottomFade" x1="0" y1="0" x2="0" y2="1">
    <stop offset=".55" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".86"/>
  </linearGradient>
  <radialGradient id="vignetteG" cx="50%" cy="44%" r="76%">
    <stop offset=".58" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".8"/>
  </radialGradient>
  <filter id="blurBig" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="38"/>
  </filter>
  <filter id="blurMid" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="14"/>
  </filter>
  <filter id="blurSoft" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="5"/>
  </filter>
  <filter id="inkEdge" x="-12%" y="-12%" width="124%" height="124%">
    <feTurbulence type="fractalNoise" baseFrequency="0.012 0.028" numOctaves="3" seed="7" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="20" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="inkEdgeSoft" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.02 0.04" numOctaves="2" seed="19" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="moonDark" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.016 0.022" numOctaves="5" seed="SEED_DARK" result="t"/>
    <feColorMatrix in="t" type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.01  0 0 0 0 0  1.25 0 0 0 -0.42"/>
  </filter>
  <filter id="moonLight" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.03 0.04" numOctaves="4" seed="SEED_LIGHT" result="t"/>
    <feColorMatrix in="t" type="matrix" values="0 0 0 0 1  0 0 0 0 0.22  0 0 0 0 0.12  0 1.5 0 0 -0.66"/>
  </filter>
`;

function portraitBackground({ seed = 3, moonX = 540, moonY = 285, moonR = 248, horizon = 760 }) {
  const rand = mulberry32(seed * 977 + 13);
  let craters = "";
  for (let i = 0; i < 18; i += 1) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * moonR * 0.78;
    const cx = moonX + Math.cos(a) * d;
    const cy = moonY + Math.sin(a) * d;
    const rx = 12 + rand() * 40;
    const ry = rx * (0.55 + rand() * 0.45);
    const rot = rand() * 180;
    craters += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${rot.toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="#2a0000" opacity="${(0.25 + rand() * 0.35).toFixed(2)}" filter="url(#inkEdgeSoft)"/>`;
  }

  const ridgeOne = `M -30 ${horizon + 24} L 70 ${horizon - 24} L 130 ${horizon - 4} L 215 ${horizon - 62} L 292 ${horizon - 12} L 380 ${horizon - 52} L 472 ${horizon - 8} L 568 ${horizon - 58} L 668 ${horizon - 12} L 760 ${horizon - 48} L 850 ${horizon - 10} L 850 1050 L -30 1050 Z`;
  const ridgeTwo = `M -30 ${horizon + 80} L 90 ${horizon + 24} L 190 ${horizon + 66} L 310 ${horizon + 10} L 440 ${horizon + 58} L 560 ${horizon + 4} L 690 ${horizon + 52} L 790 ${horizon + 16} L 850 ${horizon + 44} L 850 1050 L -30 1050 Z`;

  return `
    <rect width="800" height="1000" fill="#030303"/>
    <rect width="800" height="1000" fill="url(#bgWash)"/>
    <circle cx="${moonX}" cy="${moonY}" r="${moonR + 88}" fill="#b00000" opacity=".22" filter="url(#blurBig)"/>
    <g>
      <circle cx="${moonX}" cy="${moonY}" r="${moonR}" fill="url(#moonG)"/>
      <clipPath id="moonClip"><circle cx="${moonX}" cy="${moonY}" r="${moonR}"/></clipPath>
      <g clip-path="url(#moonClip)">
        <rect x="${moonX - moonR}" y="${moonY - moonR}" width="${moonR * 2}" height="${moonR * 2}" filter="url(#moonDark)" opacity=".92"/>
        <rect x="${moonX - moonR}" y="${moonY - moonR}" width="${moonR * 2}" height="${moonR * 2}" filter="url(#moonLight)" opacity=".48"/>
        ${craters}
        <circle cx="${moonX}" cy="${moonY}" r="${moonR}" fill="url(#moonShade)"/>
      </g>
      <circle cx="${moonX}" cy="${moonY}" r="${moonR}" fill="none" stroke="#ff281c" stroke-opacity=".42" stroke-width="2"/>
    </g>
    <g filter="url(#inkEdge)" opacity=".92">
      <path d="M -80 ${moonY + 40} C 80 ${moonY + 8} 230 ${moonY + 72} 380 ${moonY + 34} S 640 ${moonY + 78} 880 ${moonY + 20}" fill="none" stroke="#050505" stroke-width="26" stroke-linecap="round"/>
      <path d="M -60 ${moonY + 120} C 140 ${moonY + 82} 300 ${moonY + 150} 500 ${moonY + 112} S 720 ${moonY + 150} 870 ${moonY + 104}" fill="none" stroke="#060404" stroke-width="17" stroke-linecap="round" opacity=".9"/>
    </g>
    <path d="${ridgeOne}" fill="#0b0808" filter="url(#inkEdge)"/>
    <path d="${ridgeOne}" fill="none" stroke="#9a0808" stroke-opacity=".5" stroke-width="2" filter="url(#inkEdge)"/>
    <path d="${ridgeTwo}" fill="#040303" filter="url(#inkEdge)"/>
    <path d="${ridgeTwo}" fill="none" stroke="#7d0606" stroke-opacity=".42" stroke-width="1.6" filter="url(#inkEdge)"/>
  `;
}

function frameAvatar({ seed = 3, moonX = 540, moonY = 285, moonR = 248, horizon = 760, content = "", extraDefs = "" }) {
  const defs = SHARED_DEFS.replaceAll("SEED_DARK", String(seed + 11)).replaceAll("SEED_LIGHT", String(seed + 37)) + extraDefs;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
  <defs>${defs}</defs>
  ${portraitBackground({ seed, moonX, moonY, moonR, horizon })}
  ${content}
  <rect y="620" width="800" height="380" fill="url(#bottomFade)"/>
  <rect width="800" height="1000" fill="url(#vignetteG)"/>
</svg>`;
}

function strawLines(apexX, apexY, leftX, leftY, rightX, rightY, count = 18) {
  let out = "";
  for (let i = 0; i <= count; i += 1) {
    const t = i / count;
    const bx = leftX + (rightX - leftX) * t;
    const curveX = apexX + (bx - apexX) * 0.58;
    const bend = 26 * Math.sin(t * Math.PI);
    out += `<path d="M ${apexX} ${apexY} Q ${curveX.toFixed(1)} ${(apexY + (leftY - apexY) * 0.62 + bend).toFixed(1)} ${bx.toFixed(1)} ${leftY}" fill="none" stroke="${i % 3 === 0 ? "#5b5448" : "#2b2722"}" stroke-opacity="${i % 3 === 0 ? 0.42 : 0.7}" stroke-width="${i % 3 === 0 ? 1.5 : 2.2}"/>`;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* 01. OxROB1N: Ronin in a straw kasa                                  */
/* ------------------------------------------------------------------ */
function oxrob1n() {
  return frameAvatar({
    seed: 1,
    moonX: 552,
    moonY: 280,
    moonR: 246,
    horizon: 770,
    content: `
    <ellipse cx="405" cy="612" rx="310" ry="360" fill="url(#glowG)"/>
    ${tsuka({ x: 596, y: 494, length: 232, width: 30, angle: 25 })}
    ${tsuba({ x: 592, y: 492, angle: 25, rx: 50, ry: 9 })}
    <!-- back shoulder wrap / cloak -->
    <path d="M 58 1000 C 76 856 140 734 258 678 L 328 652 L 500 652 L 582 684 C 682 744 728 866 746 1000 Z" fill="url(#cloakG)"/>
    <path d="M 328 652 L 400 706 L 472 652 L 508 684 L 400 772 L 296 688 Z" fill="#090909"/>
    <path d="M 286 688 L 400 790 L 516 684" fill="none" stroke="#3a3a3a" stroke-opacity=".55" stroke-width="5"/>
    <path d="M 188 760 C 172 842 150 918 132 1000 L 252 1000 C 262 912 284 818 318 760 Z" fill="#171717" opacity=".7"/>
    <path d="M 582 684 C 682 744 728 866 746 1000" fill="none" stroke="#e01a12" stroke-opacity=".7" stroke-width="3.5"/>
    <path d="M 604 736 C 636 806 650 900 654 1000" fill="none" stroke="#9a0a0a" stroke-opacity=".5" stroke-width="2"/>
    <!-- neck and shadowed face -->
    <path d="M 336 516 L 326 672 L 400 724 L 478 668 L 462 516 Z" fill="#0b0b0b"/>
    <path d="M 294 420 C 302 488 328 548 388 574 C 446 560 490 504 504 420 Z" fill="#070707"/>
    <path d="M 342 452 C 350 520 376 556 398 568 C 426 558 450 534 466 498" fill="none" stroke="#3e3e3e" stroke-opacity=".55" stroke-width="3"/>
    <path d="M 398 568 C 444 556 482 516 495 462" fill="none" stroke="#e61c13" stroke-opacity=".82" stroke-width="3"/>
    <path d="M 356 558 C 380 588 430 590 456 558" fill="none" stroke="#313131" stroke-opacity=".7" stroke-width="2"/>
    <path d="M 306 520 C 318 606 356 652 398 668" fill="none" stroke="#555" stroke-opacity=".25" stroke-width="2"/>
    <!-- kasa hat -->
    <path d="M 386 176 L 92 456 C 244 504 526 504 676 456 Z" fill="url(#strawG)" stroke="#49433b" stroke-width="1.5"/>
    ${strawLines(386, 186, 92, 452, 676, 452, 24)}
    <path d="M 300 232 C 340 300 370 396 384 484" fill="none" stroke="#0a0908" stroke-opacity=".68" stroke-width="7"/>
    <path d="M 472 232 C 432 300 402 396 388 484" fill="none" stroke="#0a0908" stroke-opacity=".68" stroke-width="7"/>
    <path d="M 386 176 C 310 272 206 374 92 456" fill="none" stroke="#6b6357" stroke-opacity=".45" stroke-width="2.5"/>
    <path d="M 386 176 L 676 456" fill="none" stroke="#ee2419" stroke-opacity=".68" stroke-width="3"/>
    <path d="M 92 456 C 244 504 526 504 676 456 C 528 486 242 486 92 456 Z" fill="#050505"/>
    <path d="M 118 468 C 256 516 512 516 654 470" fill="none" stroke="#8c0b0b" stroke-opacity=".42" stroke-width="2"/>
    <!-- red cord knot at collar -->
    <path d="M 320 656 C 350 690 376 712 400 724 C 426 710 452 688 480 656" fill="none" stroke="#a10d0d" stroke-width="6"/>
    <circle cx="400" cy="722" r="10" fill="#c41313"/>
    <path d="M 400 730 C 390 770 382 800 376 828 M 402 730 C 414 768 424 792 436 814" fill="none" stroke="#8b0a0a" stroke-width="5" stroke-linecap="round"/>
    `
  });
}

/* ------------------------------------------------------------------ */
/* 02. .R4Y.: Samurai behind a menpo                                   */
/* ------------------------------------------------------------------ */
function r4y() {
  let lameRight = "";
  for (let i = 0; i < 6; i += 1) {
    const y = 452 + i * 26;
    lameRight += `<path d="M ${528 + i * 16} ${y} C ${580 + i * 12} ${y + 34} ${624 + i * 10} ${y + 72} ${642 + i * 7} ${y + 108}" fill="none" stroke="#e01a12" stroke-opacity=".58" stroke-width="2.5"/>`;
  }
  let lacingLines = "";
  for (let i = 0; i < 7; i += 1) {
    const y = 742 + i * 38;
    lacingLines += `<path d="M 58 ${y} C 140 ${y - 10} 220 ${y - 4} 286 ${y + 30}" fill="none" stroke="#c31414" stroke-opacity=".72" stroke-width="5"/>`;
    lacingLines += `<path d="M 742 ${y} C 660 ${y - 10} 580 ${y - 4} 514 ${y + 30}" fill="none" stroke="#c31414" stroke-opacity=".72" stroke-width="5"/>`;
    lacingLines += `<path d="M 48 ${y + 20} C 142 ${y + 10} 228 ${y + 18} 300 ${y + 54}" fill="none" stroke="#2f2f2f" stroke-width="2"/>`;
    lacingLines += `<path d="M 752 ${y + 20} C 658 ${y + 10} 572 ${y + 18} 500 ${y + 54}" fill="none" stroke="#444" stroke-width="2"/>`;
  }
  return frameAvatar({
    seed: 2,
    moonX: 560,
    moonY: 264,
    moonR: 252,
    horizon: 782,
    content: `
    <ellipse cx="400" cy="600" rx="330" ry="370" fill="url(#glowG)"/>
    <!-- shoulder armor base -->
    <path d="M 28 1000 C 50 868 96 760 176 710 L 300 660 L 500 660 L 630 706 C 712 752 754 862 774 1000 Z" fill="url(#armorG)"/>
    <path d="M 300 660 L 400 740 L 500 660 L 560 702 L 400 822 L 242 702 Z" fill="#080808" stroke="#3f3f3f" stroke-width="2"/>
    <!-- sode shoulder plates -->
    <path d="M 24 1000 C 42 866 88 766 164 712 L 286 716 C 252 800 230 896 224 1000 Z" fill="#111" stroke="#363636" stroke-width="2"/>
    <path d="M 776 1000 C 758 866 712 766 636 712 L 514 716 C 548 800 570 896 576 1000 Z" fill="#0d0d0d" stroke="#3b3b3b" stroke-width="2"/>
    ${lacingLines}
    <path d="M 712 762 C 748 836 764 912 772 1000" fill="none" stroke="#ea1d14" stroke-opacity=".72" stroke-width="3"/>
    <!-- shikoro neck guard -->
    <path d="M 262 372 C 212 462 168 548 132 636 L 240 654 C 282 562 314 482 334 420 Z" fill="#0e0e0e" stroke="#363636" stroke-width="2"/>
    <path d="M 538 372 C 588 462 632 548 668 636 L 560 654 C 518 562 486 482 466 420 Z" fill="#0a0a0a" stroke="#444" stroke-width="2"/>
    ${lameRight.replaceAll("642", "668").replaceAll("528", "538").replaceAll("580", "590").replaceAll("624", "628")}
    <path d="M 480 420 C 530 470 578 548 610 626" fill="none" stroke="#e01a12" stroke-opacity=".6" stroke-width="2.5"/>
    <!-- neck -->
    <path d="M 330 520 L 322 690 L 400 748 L 484 686 L 470 520 Z" fill="#090909"/>
    <!-- menpo mask -->
    <path d="M 286 398 L 514 398 L 520 512 L 462 596 L 400 622 L 338 596 L 280 512 Z" fill="url(#armorG)" stroke="#525252" stroke-width="2.5"/>
    <path d="M 298 416 C 352 386 448 386 502 416" fill="none" stroke="#6c6c6c" stroke-opacity=".6" stroke-width="4"/>
    <path d="M 400 420 L 400 520 M 356 468 C 376 456 424 456 444 468" fill="none" stroke="#777" stroke-opacity=".45" stroke-width="3"/>
    <path d="M 304 452 L 366 438 L 372 462 L 316 476 Z" fill="#050505" stroke="#5d5d5d" stroke-width="1.5"/>
    <path d="M 496 452 L 434 438 L 428 462 L 484 476 Z" fill="#050505" stroke="#5d5d5d" stroke-width="1.5"/>
    <path d="M 332 456 L 360 448 L 360 456 Z" fill="#ff2a1f"/>
    <path d="M 468 456 L 440 448 L 440 456 Z" fill="#ff2a1f"/>
    <path d="M 324 516 C 356 532 444 532 476 516 C 462 566 438 590 400 602 C 362 590 338 566 324 516 Z" fill="#050505" stroke="#4d4d4d" stroke-width="2"/>
    <path d="M 340 526 L 356 548 L 368 528 L 382 552 L 400 532 L 418 552 L 432 528 L 444 548 L 460 526" fill="none" stroke="#bfbfbf" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M 296 500 C 322 548 352 584 394 610" fill="none" stroke="#d91910" stroke-opacity=".6" stroke-width="2.5"/>
    <path d="M 504 500 C 478 548 448 584 406 610" fill="none" stroke="#ff2a1f" stroke-opacity=".8" stroke-width="2.5"/>
    <path d="M 312 560 C 292 598 276 628 262 664 M 488 560 C 510 598 526 628 540 664" fill="none" stroke="#a10c0c" stroke-width="6"/>
    <!-- kabuto bowl -->
    <path d="M 240 346 C 246 238 312 176 400 164 C 488 176 554 238 560 346 Z" fill="url(#armorG)" stroke="#5b5b5b" stroke-width="2.5"/>
    <path d="M 400 164 C 372 222 362 282 364 346 M 400 164 C 428 222 438 282 436 346" fill="none" stroke="#444" stroke-width="3"/>
    <path d="M 298 214 C 322 252 334 300 338 346 M 502 214 C 478 252 466 300 462 346" fill="none" stroke="#383838" stroke-width="3"/>
    <path d="M 444 186 C 500 214 540 272 550 344" fill="none" stroke="#ff2b1f" stroke-opacity=".65" stroke-width="3.5"/>
    <!-- mabizashi visor -->
    <path d="M 190 356 C 286 330 514 330 610 356 L 584 392 C 498 372 302 372 216 392 Z" fill="#151515" stroke="#5a5a5a" stroke-width="2.5"/>
    <path d="M 610 356 L 584 392" stroke="#ff2a1f" stroke-opacity=".85" stroke-width="3"/>
    <!-- crest -->
    <path d="M 400 174 C 342 92 252 102 256 206 C 276 140 336 138 400 196 Z" fill="#1a1a1a" stroke="#6a6a6a" stroke-width="2"/>
    <path d="M 400 174 C 458 92 548 102 544 206 C 524 140 464 138 400 196 Z" fill="#141414" stroke="#7a7a7a" stroke-width="2"/>
    <path d="M 544 206 C 540 152 486 122 438 148" fill="none" stroke="#ff2a1f" stroke-opacity=".78" stroke-width="3"/>
    <circle cx="400" cy="180" r="14" fill="#8f0b0b" stroke="#e01a12" stroke-width="2"/>
    `
  });
}

/* ------------------------------------------------------------------ */
/* 03. dh4r4n_07: Shadow warrior with a katana                         */
/* ------------------------------------------------------------------ */
function dh4r4n07() {
  return frameAvatar({
    seed: 3,
    moonX: 560,
    moonY: 292,
    moonR: 250,
    horizon: 792,
    content: `
    <ellipse cx="404" cy="600" rx="320" ry="370" fill="url(#glowG)"/>
    <!-- katana sweeping diagonally behind the warrior -->
    ${fullSword({ x: 78, y: 930, angle: -136, handleLength: 170, bladeLength: 710, bladeWidth: 22, guard: 62 })}
    <!-- flowing cloak -->
    <path d="M 30 1000 C 52 850 112 702 242 640 L 328 612 L 512 640 C 648 692 716 834 764 1000 Z" fill="url(#cloakG)"/>
    <path d="M 42 1000 C 82 860 142 768 230 722 C 212 818 194 914 188 1000 Z" fill="#1e1e1e" opacity=".52"/>
    <path d="M 600 672 C 682 742 720 854 748 1000" fill="none" stroke="#e11b12" stroke-opacity=".64" stroke-width="3.5"/>
    <path d="M 250 660 C 190 730 150 840 126 960" fill="none" stroke="#6b6b6b" stroke-opacity=".4" stroke-width="3"/>
    <!-- neck -->
    <path d="M 356 510 L 342 668 L 404 730 L 482 670 L 462 512 Z" fill="#0a0a0a"/>
    <!-- collar -->
    <path d="M 320 622 L 404 732 L 506 626 L 542 672 L 406 810 L 286 676 Z" fill="#080808" stroke="#363636" stroke-width="2.5"/>
    <!-- head, three-quarter profile facing right -->
    <path d="M 298 356 C 286 430 296 510 336 560 C 372 592 426 592 462 562 L 478 536 L 505 512 L 480 488 L 492 460 L 470 438 C 470 396 448 350 408 336 Z" fill="#161616" stroke="#3f3f3f" stroke-width="2"/>
    <path d="M 374 364 C 420 354 464 390 472 438 C 480 486 458 542 414 568 C 376 572 340 548 322 504 C 340 470 350 414 374 364 Z" fill="#262626"/>
    <path d="M 400 380 C 430 380 454 406 462 438" fill="none" stroke="#6d6d6d" stroke-opacity=".6" stroke-width="2.5"/>
    <!-- hair / topknot -->
    <path d="M 292 382 C 260 324 294 246 366 230 C 428 216 486 260 486 330 C 450 300 404 296 360 318 C 332 334 310 356 292 382 Z" fill="#090909" stroke="#383838" stroke-width="2"/>
    <path d="M 424 238 C 460 198 512 206 520 248 C 492 234 464 238 446 260 Z" fill="#0c0c0c" stroke="#4a4a4a" stroke-width="2"/>
    <path d="M 398 244 C 358 286 326 336 316 388" fill="none" stroke="#707070" stroke-opacity=".42" stroke-width="2.5"/>
    <path d="M 272 420 C 236 492 250 574 304 628 C 260 562 258 494 294 436 Z" fill="#0b0b0b"/>
    <!-- face details -->
    <path d="M 410 430 C 428 420 448 424 462 438" fill="none" stroke="#060606" stroke-width="5" stroke-linecap="round"/>
    <path d="M 426 446 C 438 442 450 444 458 452 C 446 456 436 456 426 452 Z" fill="#d8d8d8"/>
    <circle cx="446" cy="449" r="4.5" fill="#060606"/>
    <path d="M 470 438 C 478 450 484 468 482 484 L 502 512 L 478 520" fill="none" stroke="#e01a12" stroke-opacity=".7" stroke-width="2.5"/>
    <path d="M 418 530 C 440 528 458 520 472 506" fill="none" stroke="#060606" stroke-width="3.5"/>
    <path d="M 376 464 C 390 492 404 510 426 522" fill="none" stroke="#4c4c4c" stroke-opacity=".5" stroke-width="2"/>
    <path d="M 386 466 L 428 498" fill="none" stroke="#a10d0d" stroke-opacity=".85" stroke-width="2.5"/>
    <!-- subtle shoulder armor glimpse -->
    <path d="M 570 720 L 650 756 L 674 836 L 590 814 Z" fill="#111" stroke="#444" stroke-width="2"/>
    <path d="M 580 760 L 660 786 M 586 786 L 668 812" fill="none" stroke="#b51111" stroke-width="4" stroke-opacity=".7"/>
    `
  });
}

/* ------------------------------------------------------------------ */
/* 04. AGENT_STONE: Hooded swordsman                                   */
/* ------------------------------------------------------------------ */
function agentStone() {
  let rain = "";
  const drops = [
    [96, 160, 40], [154, 260, 34], [688, 190, 44], [620, 320, 28], [724, 420, 36],
    [84, 380, 30], [196, 470, 24], [664, 545, 38], [118, 592, 28], [728, 650, 26],
    [44, 260, 24], [742, 146, 28],
  ];
  for (const [x, y, len] of drops) {
    rain += `<line x1="${x}" y1="${y}" x2="${x - len * 0.22}" y2="${y + len}" stroke="#bdbdbd" stroke-opacity=".26" stroke-width="1.4"/>`;
  }
  return frameAvatar({
    seed: 4,
    moonX: 574,
    moonY: 246,
    moonR: 238,
    horizon: 786,
    content: `
    <ellipse cx="400" cy="620" rx="320" ry="360" fill="url(#glowG)"/>
    ${rain}
    <!-- hilt behind right shoulder -->
    ${tsuka({ x: 590, y: 476, length: 208, width: 29, angle: 27 })}
    ${tsuba({ x: 588, y: 474, angle: 27, rx: 50, ry: 9 })}
    <!-- cloak silhouette -->
    <path d="M 22 1000 C 54 848 114 726 210 664 L 282 640 L 518 640 L 600 668 C 706 726 756 852 786 1000 Z" fill="url(#cloakG)"/>
    <path d="M 74 1000 C 114 882 170 788 246 734 C 230 824 208 914 198 1000 Z" fill="#1c1c1c" opacity=".5"/>
    <path d="M 590 668 C 698 730 750 855 782 1000" fill="none" stroke="#e81e14" stroke-opacity=".7" stroke-width="3.5"/>
    <path d="M 564 708 C 632 788 662 892 672 1000" fill="none" stroke="#890909" stroke-opacity=".52" stroke-width="3"/>
    <path d="M 206 744 C 180 816 156 902 142 1000" fill="none" stroke="#7b7b7b" stroke-opacity=".34" stroke-width="2.5"/>
    <!-- hood -->
    <path d="M 382 172 C 474 176 556 246 580 356 C 602 458 590 558 548 650 L 508 692 L 292 692 L 250 644 C 208 544 204 426 242 324 C 274 236 326 184 382 172 Z" fill="url(#charcoalG)" stroke="#4c4c4c" stroke-width="2.5"/>
    <path d="M 384 190 C 438 200 488 246 510 318 C 534 402 526 500 492 594" fill="none" stroke="#666" stroke-opacity=".42" stroke-width="3"/>
    <path d="M 520 280 C 574 360 592 490 556 614 C 546 640 536 662 522 682" fill="none" stroke="#ff2a1f" stroke-opacity=".62" stroke-width="3.5"/>
    <!-- inner hood void -->
    <path d="M 318 366 C 350 316 426 300 482 340 C 518 372 524 462 492 560 L 458 632 L 330 634 L 292 548 C 276 490 288 410 318 366 Z" fill="#050505"/>
    <!-- lower face wrap -->
    <path d="M 322 510 C 360 492 442 494 486 516 L 466 628 L 342 632 Z" fill="#111" stroke="#383838" stroke-width="2"/>
    <path d="M 330 550 C 380 532 434 536 480 552 M 338 588 C 386 570 436 576 474 590" fill="none" stroke="#3c3c3c" stroke-width="3"/>
    <!-- single visible eye -->
    <path d="M 398 430 C 420 416 452 418 474 438 C 452 452 420 452 398 442 Z" fill="#0a0a0a"/>
    <path d="M 406 436 C 426 426 450 428 466 438 C 448 446 426 446 406 440 Z" fill="#d7d7d7"/>
    <circle cx="442" cy="436" r="6" fill="#050505"/>
    <circle cx="444" cy="435" r="2.2" fill="#ff2a1f"/>
    <path d="M 394 418 C 428 398 466 406 488 430" fill="none" stroke="#525252" stroke-width="4" stroke-linecap="round"/>
    <path d="M 486 440 C 500 468 500 498 490 524" fill="none" stroke="#e21a11" stroke-opacity=".72" stroke-width="2.5"/>
    <!-- rain on shoulders -->
    <path d="M 632 758 L 620 824 M 674 832 L 660 908 M 116 760 L 104 828 M 162 884 L 152 942" fill="none" stroke="#cfcfcf" stroke-opacity=".2" stroke-width="2"/>
    `
  });
}

/* ------------------------------------------------------------------ */
/* 05. _DOP_: Armoured samurai                                         */
/* ------------------------------------------------------------------ */
function dop() {
  let lames = "";
  for (let i = 0; i < 8; i += 1) {
    const y = 700 + i * 38;
    lames += `<path d="M 22 ${y} C 98 ${y - 8} 184 ${y + 2} 274 ${y + 42}" fill="none" stroke="#3d3d3d" stroke-width="2.4"/>`;
    lames += `<path d="M 778 ${y} C 702 ${y - 8} 616 ${y + 2} 526 ${y + 42}" fill="none" stroke="#3d3d3d" stroke-width="2.4"/>`;
    lames += `<path d="M 26 ${y + 13} C 102 ${y + 7} 188 ${y + 18} 274 ${y + 58}" fill="none" stroke="#c21414" stroke-opacity=".72" stroke-width="5"/>`;
    lames += `<path d="M 774 ${y + 13} C 698 ${y + 7} 612 ${y + 18} 526 ${y + 58}" fill="none" stroke="#d91810" stroke-opacity=".8" stroke-width="5"/>`;
  }
  return frameAvatar({
    seed: 5,
    moonX: 556,
    moonY: 262,
    moonR: 256,
    horizon: 788,
    content: `
    <ellipse cx="400" cy="600" rx="344" ry="378" fill="url(#glowG)"/>
    <!-- do chest armor -->
    <path d="M 44 1000 C 62 852 106 742 198 692 L 292 658 L 508 658 L 602 692 C 694 742 738 852 756 1000 Z" fill="url(#armorG)" stroke="#333" stroke-width="2"/>
    <path d="M 274 672 L 400 748 L 526 672 L 570 726 L 400 838 L 230 726 Z" fill="#080808" stroke="#3e3e3e" stroke-width="2"/>
    <path d="M 322 856 L 478 856 M 308 900 L 492 900 M 296 944 L 504 944" fill="none" stroke="#2f2f2f" stroke-width="3"/>
    <path d="M 318 872 L 332 890 L 346 872 L 360 890 L 374 872 L 388 890 L 402 872 L 416 890 L 430 872 L 444 890 L 458 872 L 472 890 L 482 872" fill="none" stroke="#8c0b0b" stroke-opacity=".8" stroke-width="3"/>
    <!-- giant sode -->
    <path d="M 14 1000 C 28 846 76 724 164 672 L 284 680 C 246 786 226 888 220 1000 Z" fill="#101010" stroke="#4a4a4a" stroke-width="2.5"/>
    <path d="M 786 1000 C 772 846 724 724 636 672 L 516 680 C 554 786 574 888 580 1000 Z" fill="#0b0b0b" stroke="#4f4f4f" stroke-width="2.5"/>
    ${lames}
    <path d="M 720 740 C 760 834 778 918 784 1000" fill="none" stroke="#ff2b1f" stroke-opacity=".8" stroke-width="3.5"/>
    <circle cx="182" cy="676" r="10" fill="#2a2a2a" stroke="#6f6f6f" stroke-width="2"/>
    <circle cx="618" cy="676" r="10" fill="#222" stroke="#ff2a1f" stroke-width="2"/>
    <!-- shikoro -->
    <path d="M 264 360 C 222 452 166 548 118 652 L 232 672 C 280 564 316 470 338 402 Z" fill="#0e0e0e" stroke="#484848" stroke-width="2.5"/>
    <path d="M 536 360 C 578 452 634 548 682 652 L 568 672 C 520 564 484 470 462 402 Z" fill="#0a0a0a" stroke="#505050" stroke-width="2.5"/>
    <path d="M 470 406 C 520 470 566 548 594 630 M 500 398 C 548 458 594 538 622 614 M 526 388 C 572 446 614 520 642 588" fill="none" stroke="#c81515" stroke-opacity=".7" stroke-width="3"/>
    <path d="M 282 404 C 242 464 202 534 174 600" fill="none" stroke="#414141" stroke-width="3"/>
    <!-- neck -->
    <path d="M 334 528 L 324 692 L 400 750 L 484 690 L 470 528 Z" fill="#080808"/>
    <!-- menpo -->
    <path d="M 282 400 L 518 400 L 526 518 L 466 606 L 400 632 L 334 606 L 274 518 Z" fill="url(#armorG)" stroke="#5a5a5a" stroke-width="2.5"/>
    <path d="M 400 424 L 400 528 M 352 474 C 376 460 424 460 448 474" fill="none" stroke="#7b7b7b" stroke-opacity=".48" stroke-width="3"/>
    <path d="M 300 454 L 368 440 L 374 464 L 314 478 Z" fill="#040404" stroke="#6a6a6a" stroke-width="1.5"/>
    <path d="M 500 454 L 432 440 L 426 464 L 486 478 Z" fill="#040404" stroke="#6a6a6a" stroke-width="1.5"/>
    <path d="M 328 457 L 360 449 L 360 457 Z" fill="#ff2a1f"/>
    <path d="M 472 457 L 440 449 L 440 457 Z" fill="#ff2a1f"/>
    <path d="M 320 522 C 354 540 446 540 480 522 C 464 576 438 602 400 614 C 362 602 336 576 320 522 Z" fill="#040404" stroke="#525252" stroke-width="2"/>
    <path d="M 338 532 L 354 556 L 368 534 L 384 560 L 400 538 L 416 560 L 432 534 L 446 556 L 462 532" fill="none" stroke="#cbcbcb" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M 284 486 C 288 516 302 548 326 576 M 516 486 C 512 516 498 548 474 576" fill="none" stroke="#c31414" stroke-width="5"/>
    <!-- kabuto -->
    <path d="M 232 350 C 238 234 308 166 400 154 C 492 166 562 234 568 350 Z" fill="url(#armorG)" stroke="#5d5d5d" stroke-width="2.5"/>
    <path d="M 400 154 C 370 216 360 282 362 350 M 400 154 C 430 216 440 282 438 350 M 302 206 C 328 248 342 300 346 350 M 498 206 C 472 248 458 300 454 350" fill="none" stroke="#444" stroke-width="3"/>
    <path d="M 456 170 C 516 204 552 272 562 346" fill="none" stroke="#ff2a1f" stroke-opacity=".7" stroke-width="3.5"/>
    <!-- visor -->
    <path d="M 176 358 C 284 330 516 330 624 358 L 594 398 C 504 376 296 376 206 398 Z" fill="#151515" stroke="#606060" stroke-width="2.5"/>
    <path d="M 624 358 L 594 398" fill="none" stroke="#ff2b1f" stroke-opacity=".86" stroke-width="3"/>
    <!-- wide crest -->
    <path d="M 400 164 C 336 66 222 72 218 178 C 250 112 322 112 400 188 Z" fill="#191919" stroke="#777" stroke-width="2.2"/>
    <path d="M 400 164 C 464 66 578 72 582 178 C 550 112 478 112 400 188 Z" fill="#131313" stroke="#8a8a8a" stroke-width="2.2"/>
    <path d="M 582 178 C 580 122 522 92 466 122" fill="none" stroke="#ff2a1f" stroke-opacity=".8" stroke-width="3.5"/>
    <circle cx="400" cy="176" r="17" fill="#8d0b0b" stroke="#ff2a1f" stroke-width="2.5"/>
    `
  });
}

/* ------------------------------------------------------------------ */
/* 06. Silver_47: Lone mountain wanderer                               */
/* ------------------------------------------------------------------ */
function silver47() {
  let strawCape = "";
  const rand = mulberry32(4647);
  for (let i = 0; i < 46; i += 1) {
    const t = i / 45;
    const x = 160 + t * 500 + (rand() - 0.5) * 24;
    const y2 = 840 + rand() * 170;
    strawCape += `<path d="M ${(360 + (x - 360) * 0.45).toFixed(1)} 606 Q ${(x + (rand() - 0.5) * 20).toFixed(1)} 730 ${x.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${i % 4 === 0 ? "#625a4e" : i % 4 === 1 ? "#302c27" : "#191715"}" stroke-opacity="${i % 4 === 0 ? 0.5 : 0.82}" stroke-width="${i % 4 === 0 ? 2 : 3}"/>`;
  }
  return frameAvatar({
    seed: 6,
    moonX: 292,
    moonY: 250,
    moonR: 214,
    horizon: 716,
    content: `
    <ellipse cx="404" cy="612" rx="310" ry="350" fill="url(#glowG)"/>
    <!-- snow ridge highlights behind -->
    <path d="M 430 732 L 520 650 L 580 696 L 668 604 L 788 706" fill="none" stroke="#6f6f6f" stroke-opacity=".32" stroke-width="2"/>
    <!-- staff -->
    <line x1="672" y1="328" x2="706" y2="1000" stroke="#191919" stroke-width="11"/>
    <line x1="675" y1="330" x2="709" y2="1000" stroke="#5d5d5d" stroke-opacity=".5" stroke-width="2.5"/>
    <path d="M 672 328 C 686 296 706 286 726 294" fill="none" stroke="#2d2d2d" stroke-width="7" stroke-linecap="round"/>
    <!-- wanderer's body, three-quarter back view -->
    <path d="M 116 1000 C 124 832 186 690 298 638 L 380 606 L 486 638 C 592 692 638 838 646 1000 Z" fill="url(#cloakG)"/>
    <path d="M 486 638 C 592 692 638 838 646 1000" fill="none" stroke="#e51c13" stroke-opacity=".7" stroke-width="3.5"/>
    <!-- shoulder cape / mino -->
    <path d="M 278 610 C 318 548 434 542 492 604 C 542 660 576 742 580 836 C 510 760 426 722 356 728 C 288 734 238 760 190 826 C 204 730 232 654 278 610 Z" fill="url(#strawG)" stroke="#514b41" stroke-width="2"/>
    ${strawCape}
    <path d="M 478 600 C 544 668 576 756 580 836" fill="none" stroke="#e31c13" stroke-opacity=".62" stroke-width="3"/>
    <!-- sedge hat tilted, three-quarter back -->
    <ellipse cx="382" cy="512" rx="196" ry="72" transform="rotate(-8 382 512)" fill="url(#strawG)" stroke="#5a5347" stroke-width="2"/>
    <path d="M 204 494 C 292 452 474 448 560 494 C 490 526 278 538 204 494 Z" fill="#0b0b0a" opacity=".62"/>
    <ellipse cx="382" cy="512" rx="196" ry="72" transform="rotate(-8 382 512)" fill="none" stroke="#7b7160" stroke-opacity=".36" stroke-width="2"/>
    <path d="M 286 458 C 278 478 274 500 276 522 M 330 446 C 322 470 318 494 320 520 M 382 440 C 376 466 374 492 376 520 M 434 442 C 430 468 430 494 434 520 M 486 452 C 484 478 488 502 494 524" fill="none" stroke="#0d0c0b" stroke-opacity=".68" stroke-width="4"/>
    <path d="M 526 464 C 550 476 560 490 560 494" fill="none" stroke="#ff2a1f" stroke-opacity=".75" stroke-width="3"/>
    <!-- head/hair under hat -->
    <path d="M 322 514 C 334 562 356 592 390 606 C 426 594 452 568 464 528 C 430 510 356 504 322 514 Z" fill="#090909"/>
    <path d="M 458 536 C 448 566 430 586 408 600" fill="none" stroke="#e21a11" stroke-opacity=".65" stroke-width="2.5"/>
    <path d="M 332 520 C 322 548 312 566 300 584" fill="none" stroke="#545454" stroke-opacity=".5" stroke-width="2"/>
    <!-- lower cloak folds -->
    <path d="M 242 782 C 202 852 176 920 164 1000 M 318 786 C 294 858 278 926 272 1000 M 506 774 C 548 846 574 920 588 1000" fill="none" stroke="#3e3e3e" stroke-opacity=".42" stroke-width="3"/>
    `
  });
}

/* ------------------------------------------------------------------ */
/* 07. _L1LY.: Masked shinobi                                          */
/* ------------------------------------------------------------------ */
function l1ly() {
  return frameAvatar({
    seed: 7,
    moonX: 548,
    moonY: 272,
    moonR: 246,
    horizon: 786,
    content: `
    <ellipse cx="400" cy="600" rx="316" ry="366" fill="url(#glowG)"/>
    <!-- short blade behind shoulder -->
    ${tsuka({ x: 566, y: 512, length: 196, width: 26, angle: 31 })}
    ${tsuba({ x: 564, y: 510, angle: 31, rx: 42, ry: 8 })}
    <!-- shoulders and crossed chest wrap -->
    <path d="M 74 1000 C 92 846 152 726 258 672 L 326 648 L 498 648 L 570 676 C 672 732 720 852 736 1000 Z" fill="url(#cloakG)"/>
    <path d="M 246 696 L 398 1000 L 500 1000 L 312 674 Z" fill="#151515" stroke="#3d3d3d" stroke-width="2"/>
    <path d="M 556 686 L 402 1000 L 300 1000 L 492 668 Z" fill="#0e0e0e" stroke="#444" stroke-width="2"/>
    <path d="M 556 686 C 660 738 712 854 734 1000" fill="none" stroke="#e91d14" stroke-opacity=".7" stroke-width="3.5"/>
    <path d="M 600 738 C 650 814 678 908 690 1000" fill="none" stroke="#900a0a" stroke-opacity=".55" stroke-width="3"/>
    <!-- neck -->
    <path d="M 336 520 L 328 678 L 400 734 L 478 678 L 462 520 Z" fill="#090909"/>
    <!-- head wrap / hood -->
    <path d="M 282 328 C 306 232 486 216 524 344 C 548 432 530 552 486 640 L 454 680 L 326 680 L 288 632 C 250 548 244 424 282 328 Z" fill="url(#charcoalG)" stroke="#484848" stroke-width="2.5"/>
    <path d="M 292 344 C 330 292 454 286 512 356" fill="none" stroke="#5f5f5f" stroke-opacity=".45" stroke-width="3"/>
    <path d="M 506 314 C 548 400 552 512 514 606 C 506 630 494 654 480 676" fill="none" stroke="#ff2a1f" stroke-opacity=".66" stroke-width="3.5"/>
    <!-- crimson hachimaki cord -->
    <path d="M 280 392 C 350 364 460 364 530 390" fill="none" stroke="#b60f0f" stroke-width="10"/>
    <path d="M 284 384 C 352 356 462 356 528 382" fill="none" stroke="#ff2a1f" stroke-opacity=".55" stroke-width="2"/>
    <!-- face opening -->
    <path d="M 306 398 C 340 378 462 378 500 404 C 508 448 500 486 486 514 L 318 518 C 300 480 296 438 306 398 Z" fill="#070707"/>
    <!-- eyes -->
    <path d="M 326 444 C 348 426 382 426 402 444 C 382 458 350 458 326 448 Z" fill="#d8d8d8"/>
    <path d="M 408 444 C 430 426 464 426 486 442 C 464 458 430 458 408 448 Z" fill="#d8d8d8"/>
    <circle cx="368" cy="442" r="8" fill="#080808"/>
    <circle cx="446" cy="442" r="8" fill="#080808"/>
    <circle cx="371" cy="440" r="2.4" fill="#ff2a1f"/>
    <circle cx="449" cy="440" r="2.4" fill="#ff2a1f"/>
    <path d="M 318 436 C 346 412 382 410 404 430 M 408 430 C 434 410 470 412 496 436" fill="none" stroke="#080808" stroke-width="7" stroke-linecap="round"/>
    <path d="M 372 458 C 382 478 390 490 396 494 C 404 488 412 476 420 458" fill="none" stroke="#3e3e3e" stroke-opacity=".65" stroke-width="2.5"/>
    <!-- face mask -->
    <path d="M 310 492 C 358 478 444 478 492 492 L 474 624 L 400 668 L 326 624 Z" fill="#111" stroke="#404040" stroke-width="2.5"/>
    <path d="M 322 524 C 372 506 430 508 480 524 M 332 562 C 378 546 426 548 470 562 M 344 598 C 382 584 420 586 456 598" fill="none" stroke="#3e3e3e" stroke-width="3"/>
    <path d="M 484 502 L 474 622 L 400 666" fill="none" stroke="#e21a11" stroke-opacity=".5" stroke-width="2.5"/>
    <!-- cord knot at temple -->
    <path d="M 522 388 C 566 380 604 398 630 430 M 526 392 C 560 412 588 446 602 484" fill="none" stroke="#b50e0e" stroke-width="6" stroke-linecap="round"/>
    <circle cx="524" cy="390" r="10" fill="#d41515" stroke="#ff2a1f" stroke-width="1.5"/>
    `
  });
}

/* ------------------------------------------------------------------ */
/* 08. aadhu07v3: Traditional warrior silhouette with naginata         */
/* ------------------------------------------------------------------ */
function aadhu07v3() {
  return frameAvatar({
    seed: 8,
    moonX: 546,
    moonY: 282,
    moonR: 252,
    horizon: 776,
    content: `
    <ellipse cx="392" cy="606" rx="320" ry="370" fill="url(#glowG)"/>
    <!-- naginata shaft and curved blade -->
    <line x1="690" y1="334" x2="652" y2="1000" stroke="#181818" stroke-width="13"/>
    <line x1="688" y1="336" x2="650" y2="1000" stroke="#9c9c9c" stroke-opacity=".42" stroke-width="2.5"/>
    <line x1="695" y1="338" x2="657" y2="1000" stroke="#d51a12" stroke-opacity=".38" stroke-width="2"/>
    <path d="M 690 338 C 690 260 708 178 762 104 C 742 190 730 272 692 356 Z" fill="url(#bladeG)" stroke="#5b5b5b" stroke-width="1.5"/>
    <path d="M 756 118 C 736 200 722 272 694 344" fill="none" stroke="#f2f2f2" stroke-opacity=".82" stroke-width="2.4"/>
    <path d="M 680 338 L 702 348" stroke="#a50e0e" stroke-width="6"/>
    <!-- war cloak base -->
    <path d="M 72 1000 C 96 844 154 726 252 674 L 326 646 L 492 646 L 568 672 C 668 722 718 844 738 1000 Z" fill="url(#cloakG)"/>
    <!-- armor shoulder plates -->
    <path d="M 100 1000 C 114 866 158 758 236 704 L 316 718 C 278 802 256 898 250 1000 Z" fill="#121212" stroke="#454545" stroke-width="2.5"/>
    <path d="M 710 1000 C 696 866 652 758 574 704 L 494 718 C 532 802 554 898 560 1000 Z" fill="#0c0c0c" stroke="#4a4a4a" stroke-width="2.5"/>
    ${Array.from({ length: 6 }, (_, i) => {
      const y = 734 + i * 42;
      return `<path d="M 132 ${y} C 180 ${y - 6} 230 ${y + 4} 276 ${y + 34}" fill="none" stroke="#3a3a3a" stroke-width="2.5"/><path d="M 136 ${y + 14} C 184 ${y + 8} 232 ${y + 18} 276 ${y + 48}" fill="none" stroke="#bd1111" stroke-opacity=".7" stroke-width="4.5"/><path d="M 678 ${y} C 630 ${y - 6} 580 ${y + 4} 534 ${y + 34}" fill="none" stroke="#444" stroke-width="2.5"/><path d="M 674 ${y + 14} C 626 ${y + 8} 578 ${y + 18} 534 ${y + 48}" fill="none" stroke="#cf1515" stroke-opacity=".78" stroke-width="4.5"/>`;
    }).join("")}
    <path d="M 660 750 C 698 836 714 914 720 1000" fill="none" stroke="#ff2b1f" stroke-opacity=".74" stroke-width="3.5"/>
    <!-- neck and collar -->
    <path d="M 328 520 L 318 676 L 400 738 L 482 676 L 468 520 Z" fill="#080808"/>
    <path d="M 282 668 L 400 766 L 518 668 L 544 710 L 400 842 L 256 710 Z" fill="#070707" stroke="#3f3f3f" stroke-width="2"/>
    <!-- all-shadow face with minimal rim -->
    <path d="M 296 380 C 300 476 336 556 400 586 C 462 556 498 476 502 380 Z" fill="#060606"/>
    <path d="M 400 586 C 446 566 482 520 498 456" fill="none" stroke="#ed2116" stroke-opacity=".85" stroke-width="3.5"/>
    <path d="M 358 480 C 372 520 388 548 402 562" fill="none" stroke="#313131" stroke-opacity=".62" stroke-width="2.5"/>
    <!-- wide war hat -->
    <path d="M 400 202 L 102 416 C 242 454 558 454 698 416 Z" fill="url(#strawG)" stroke="#4e483f" stroke-width="2"/>
    ${strawLines(400, 214, 102, 416, 698, 416, 24)}
    <path d="M 400 202 L 698 416" fill="none" stroke="#f02519" stroke-opacity=".75" stroke-width="3.2"/>
    <path d="M 102 416 C 242 462 558 462 698 416 C 554 444 246 444 102 416 Z" fill="#030303"/>
    <path d="M 356 224 C 372 292 380 360 384 442 M 444 224 C 428 292 420 360 416 442" fill="none" stroke="#090909" stroke-opacity=".7" stroke-width="6"/>
    <path d="M 400 202 L 102 416" fill="none" stroke="#6e6659" stroke-opacity=".42" stroke-width="2.5"/>
    <circle cx="400" cy="208" r="13" fill="#242424" stroke="#777" stroke-width="2"/>
    `
  });
}

const AVATARS = [
  ["oxrob1n", oxrob1n],
  ["r4y", r4y],
  ["dh4r4n-07", dh4r4n07],
  ["agent-stone", agentStone],
  ["dop", dop],
  ["silver-47", silver47],
  ["l1ly", l1ly],
  ["aadhu07v3", aadhu07v3],
];

/* ------------------------------------------------------------------ */
/* Landscape plate                                                     */
/* ------------------------------------------------------------------ */
function torii(x, y, scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="#050404">
    <path d="M -88 0 L -76 -18 L -68 -18 L -60 0 Z"/>
    <path d="M 60 0 L 68 -18 L 76 -18 L 88 0 Z"/>
    <rect x="-74" y="-124" width="10" height="124"/>
    <rect x="64" y="-124" width="10" height="124"/>
    <path d="M -110 -128 C -50 -142 50 -142 110 -128 L 100 -110 C 48 -122 -48 -122 -100 -110 Z"/>
    <rect x="-82" y="-104" width="164" height="10"/>
    <rect x="-8" y="-122" width="16" height="28"/>
  </g>`;
}

function pagoda(x, y, scale) {
  let tiers = "";
  for (let i = 0; i < 5; i += 1) {
    const baseY = -i * 62;
    const half = 108 - i * 13;
    tiers += `<path d="M ${-half - 40} ${baseY} C ${-half - 10} ${baseY - 4} ${-half + 12} ${baseY - 20} ${-half + 36} ${baseY - 36} L ${half - 36} ${baseY - 36} C ${half - 12} ${baseY - 20} ${half + 10} ${baseY - 4} ${half + 40} ${baseY} Z" fill="#060505"/>`;
    tiers += `<rect x="${-half + 30}" y="${baseY - 64}" width="${(half - 30) * 2}" height="32" fill="#050404"/>`;
    tiers += `<rect x="${-half + 44}" y="${baseY - 58}" width="10" height="20" fill="#7a0808" opacity=".65"/><rect x="${-6}" y="${baseY - 58}" width="12" height="20" fill="#7a0808" opacity=".65"/><rect x="${half - 54}" y="${baseY - 58}" width="10" height="20" fill="#7a0808" opacity=".65"/>`;
  }
  tiers += `<path d="M -108 -320 L -146 -318 C -110 -334 -80 -338 -54 -350 L 0 -398 L 54 -350 C 80 -338 110 -334 146 -318 L 108 -320 Z" fill="#060505"/>`;
  tiers += `<rect x="-5" y="-430" width="10" height="44" fill="#060505"/><circle cx="0" cy="-436" r="8" fill="#060505"/><path d="M 0 -444 L 0 -470" stroke="#060505" stroke-width="5"/>`;
  return `<g transform="translate(${x} ${y}) scale(${scale})">${tiers}</g>`;
}

function landscapePlate() {
  const defs = SHARED_DEFS.replaceAll("SEED_DARK", "71").replaceAll("SEED_LIGHT", "97") + `
    <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#010101"/>
      <stop offset=".45" stop-color="#100202"/>
      <stop offset=".78" stop-color="#050202"/>
      <stop offset="1" stop-color="#000"/>
    </linearGradient>
    <linearGradient id="mistFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b40d0d" stop-opacity="0"/>
      <stop offset=".5" stop-color="#9c0a0a" stop-opacity=".5"/>
      <stop offset="1" stop-color="#5a0505" stop-opacity="0"/>
    </linearGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
  <defs>${defs}</defs>
  <rect width="1600" height="900" fill="#020202"/>
  <rect width="1600" height="900" fill="url(#skyG)"/>
  <!-- moon sliver high right -->
  <circle cx="1230" cy="220" r="330" fill="#a40000" opacity=".17" filter="url(#blurBig)"/>
  <g>
    <circle cx="1230" cy="220" r="148" fill="url(#moonG)"/>
    <clipPath id="landMoon"><circle cx="1230" cy="220" r="148"/></clipPath>
    <g clip-path="url(#landMoon)">
      <rect x="1082" y="72" width="296" height="296" filter="url(#moonDark)" opacity=".92"/>
      <rect x="1082" y="72" width="296" height="296" filter="url(#moonLight)" opacity=".42"/>
      <circle cx="1230" cy="220" r="148" fill="url(#moonShade)"/>
    </g>
    <circle cx="1230" cy="220" r="148" fill="none" stroke="#ff2a1f" stroke-opacity=".35" stroke-width="2"/>
  </g>
  <!-- cloud bands -->
  <g filter="url(#inkEdge)">
    <path d="M -60 235 C 160 196 360 256 580 216 S 960 262 1180 208 S 1460 242 1660 210" fill="none" stroke="#050303" stroke-width="30" stroke-linecap="round"/>
    <path d="M -80 300 C 180 262 380 328 620 284 S 980 330 1260 278 S 1520 300 1680 270" fill="none" stroke="#060404" stroke-width="20" stroke-linecap="round" opacity=".9"/>
  </g>
  <!-- far ridges -->
  <path d="M -40 548 L 130 448 L 228 506 L 350 404 L 470 498 L 590 436 L 720 522 L 860 430 L 990 512 L 1130 446 L 1260 530 L 1400 452 L 1540 522 L 1660 468 L 1660 960 L -40 960 Z" fill="#0c0808" filter="url(#inkEdge)"/>
  <path d="M -40 548 L 130 448 L 228 506 L 350 404 L 470 498 L 590 436 L 720 522 L 860 430 L 990 512 L 1130 446 L 1260 530 L 1400 452 L 1540 522 L 1660 468" fill="none" stroke="#9a0808" stroke-opacity=".45" stroke-width="2.5" filter="url(#inkEdge)"/>
  <!-- mist band between ridges -->
  <rect x="0" y="470" width="1600" height="180" fill="url(#mistFade)" opacity=".42" filter="url(#blurMid)"/>
  <!-- mid ridge with torii and pagoda -->
  ${torii(500, 650, 1.18)}
  ${pagoda(1300, 680, 1.05)}
  <path d="M -40 700 L 100 636 L 236 674 L 370 606 L 510 682 L 660 628 L 800 698 L 940 646 L 1090 704 L 1230 652 L 1390 702 L 1530 640 L 1660 688 L 1660 960 L -40 960 Z" fill="#070505" filter="url(#inkEdge)"/>
  <!-- crimson river reflection -->
  <path d="M 760 742 C 820 756 900 766 960 786 C 1000 800 1040 818 1070 840 L 930 840 C 910 818 860 794 800 772 Z" fill="#650606" opacity=".55" filter="url(#blurSoft)"/>
  <!-- foreground ridge -->
  <path d="M -40 900 L 120 792 L 270 838 L 420 768 L 560 838 L 730 792 L 900 868 L 1080 804 L 1240 870 L 1390 812 L 1540 864 L 1660 824 L 1660 960 L -40 960 Z" fill="#020202" filter="url(#inkEdge)"/>
  <path d="M -40 900 L 120 792 L 270 838 L 420 768 L 560 838 L 730 792 L 900 868 L 1080 804 L 1240 870 L 1390 812 L 1540 864 L 1660 824" fill="none" stroke="#b90e0e" stroke-opacity=".48" stroke-width="2.4" filter="url(#inkEdge)"/>
  <rect x="0" y="760" width="1600" height="150" fill="url(#vignetteG)" opacity=".25"/>
  </svg>`;
}

async function main() {
  const manifest = [];
  for (const [name, builder] of AVATARS) {
    const svg = builder();
    const svgPath = path.join(SOURCE_DIR, `${name}.svg`);
    fs.writeFileSync(svgPath, svg, "utf8");
    const outPath = path.join(AVATAR_DIR, `${name}.webp`);
    await sharp(Buffer.from(svg), { density: 144 })
      .resize(900, 1125, { fit: "cover" })
      .webp({ quality: 86, effort: 6 })
      .toFile(outPath);
    manifest.push(`${name}.webp`);
  }
  const landscape = landscapePlate();
  fs.writeFileSync(path.join(SOURCE_DIR, "about-landscape.svg"), landscape, "utf8");
  await sharp(Buffer.from(landscape), { density: 144 })
    .resize(1600, 900)
    .webp({ quality: 86, effort: 6 })
    .toFile(path.join(IMAGE_DIR, "about-landscape.webp"));
  console.log(`Rendered ${manifest.length} avatars and about-landscape.webp`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
