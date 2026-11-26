import { palette } from '../config/theme'
import type { ArtLayer, Box } from './ink'

/** The head is drawn in a 1000×1000 unit space; layers crop it with their own box. */
export const HEAD_UNITS = 1000

const INK = palette.black
const PAPER = palette.white
const ACCENT = palette.green
const OUTLINE = 16

export const EYES = {
  left: { x: 455, y: 595, rx: 46, ry: 54, pupil: 24 },
  right: { x: 630, y: 590, rx: 43, ry: 51, pupil: 23 },
} as const

/** How far pupils may travel from the eye centre, in head units. */
export const PUPIL_TRAVEL = 18

const FACE =
  'M318 430 C292 520 296 640 340 735 C376 820 450 900 540 918 C630 924 704 860 734 760 C760 676 762 560 745 470 C730 400 650 360 520 360 C410 360 340 380 318 430 Z'

/** Wavy swept-up quiff, short sides, a curling lock over the right of the forehead and a wavy fringe line. */
const HAIR =
  'M310 560 C294 528 290 494 298 462 C276 440 272 402 292 378 C276 350 284 318 312 302 C314 272 338 250 368 246 C380 218 410 202 444 204 C462 180 498 170 528 178 C552 156 590 150 620 162 C650 146 690 150 712 172 C744 172 772 194 780 224 C808 240 818 274 806 302 C826 326 824 362 802 382 C814 410 806 446 782 462 C790 492 780 520 762 534 C764 548 758 556 750 560 C744 530 738 500 730 478 C722 498 730 520 718 540 C708 558 712 574 724 584 C700 586 686 566 692 546 C698 526 690 500 668 462 C640 450 612 446 588 456 C566 436 528 426 500 434 C474 422 440 424 418 436 C392 434 358 458 340 494 C330 524 318 544 310 560 Z'

const HAIR_WAVES = [
  'M372 318 C410 286 440 300 476 272 C508 248 540 262 570 240',
  'M420 396 C460 368 500 384 540 356 C580 330 620 346 660 322',
  'M600 204 C630 192 660 210 690 198 C710 190 728 202 742 222',
]

const MUSTACHE =
  'M488 796 C498 766 540 752 578 766 C616 752 660 764 672 794 C660 801 644 792 630 794 C606 798 592 802 578 798 C562 804 544 798 522 798 C508 799 498 804 488 796 Z'

const MUSTACHE_TIPS = ['M492 792 C481 806 481 820 489 830', 'M668 792 C680 806 680 820 672 830']

const EAR_LEFT = 'M322 560 C280 520 236 540 238 600 C240 655 285 690 330 676'
const EAR_RIGHT = 'M738 560 C780 545 800 600 775 650 C765 670 750 676 735 672'

const GRIN =
  'M503 808 C540 822 620 822 670 798 C674 840 640 872 590 876 C545 878 510 852 503 808 Z'

const SMILE =
  'M512 812 C548 820 620 818 664 802 C660 846 628 874 588 876 C548 878 518 850 512 812 Z'

function AirPod() {
  return (
    <g transform="rotate(-8 292 640)">
      <rect x={282} y={606} width={20} height={70} rx={10} fill={PAPER} stroke={INK} strokeWidth={9} />
      <ellipse cx={290} cy={604} rx={23} ry={19} fill={PAPER} stroke={INK} strokeWidth={9} />
    </g>
  )
}

const BASE_BOX: Box = { x: 210, y: 125, w: 630, h: 830 }
const EYES_BOX: Box = { x: 390, y: 520, w: 310, h: 145 }
const MOUTH_BOX: Box = { x: 480, y: 780, w: 220, h: 115 }

export const headArt = {
  base: {
    box: BASE_BOX,
    element: (
      <>
        <path d={EAR_LEFT} fill={PAPER} stroke={INK} strokeWidth={OUTLINE} />
        <path d={EAR_RIGHT} fill={PAPER} stroke={INK} strokeWidth={OUTLINE} />
        <path d="M300 585 C278 585 270 615 290 640" fill="none" stroke={INK} strokeWidth={10} />
        <path d="M752 590 C770 600 768 630 752 642" fill="none" stroke={INK} strokeWidth={10} />
        <path d={FACE} fill={PAPER} stroke={INK} strokeWidth={OUTLINE} />
        <AirPod />
        <path d={HAIR} fill={INK} stroke={INK} strokeWidth={OUTLINE} />
        {HAIR_WAVES.map((d) => (
          <path key={d} d={d} fill="none" stroke={PAPER} strokeWidth={9} />
        ))}
        <path
          d="M548 620 C548 665 566 702 598 718 C607 724 600 738 582 738 C572 738 562 734 555 728"
          fill="none"
          stroke={INK}
          strokeWidth={13}
        />
      </>
    ),
  },
  eyesOpen: {
    box: EYES_BOX,
    element: (
      <>
        {Object.values(EYES).map((eye) => (
          <ellipse key={eye.x} cx={eye.x} cy={eye.y} rx={eye.rx} ry={eye.ry} fill={PAPER} stroke={INK} strokeWidth={13} />
        ))}
      </>
    ),
  },
  eyesClosed: {
    box: EYES_BOX,
    element: (
      <>
        <path d="M410 600 C430 615 480 615 500 598" fill="none" stroke={INK} strokeWidth={13} />
        <path d="M588 594 C606 608 652 608 672 592" fill="none" stroke={INK} strokeWidth={13} />
      </>
    ),
  },
  /** Closed, smiling eyes: upward arcs. */
  eyesHappy: {
    box: EYES_BOX,
    element: (
      <>
        <path d="M412 612 C426 572 484 572 498 612" fill="none" stroke={INK} strokeWidth={14} />
        <path d="M590 606 C603 568 657 568 670 606" fill="none" stroke={INK} strokeWidth={14} />
      </>
    ),
  },
  pupils: {
    box: EYES_BOX,
    element: (
      <>
        {Object.values(EYES).map((eye) => (
          <g key={eye.x}>
            <circle cx={eye.x} cy={eye.y} r={eye.pupil} fill={INK} />
            <circle cx={eye.x - 8} cy={eye.y - 9} r={7} fill={PAPER} />
          </g>
        ))}
      </>
    ),
  },
  brows: {
    box: { x: 370, y: 440, w: 350, h: 100 },
    element: (
      <>
        <path d="M392 517 C415 490 465 480 508 496" fill="none" stroke={INK} strokeWidth={23} />
        <path d="M586 490 C612 468 655 464 688 486" fill="none" stroke={INK} strokeWidth={23} />
      </>
    ),
  },
  mouthSmirk: {
    box: MOUTH_BOX,
    element: (
      <>
        <path d="M548 822 C566 832 592 832 616 816" fill="none" stroke={INK} strokeWidth={11} />
        <path d="M566 846 C580 851 594 849 604 841" fill="none" stroke={INK} strokeWidth={8} />
        <path d="M632 810 C640 816 642 824 638 832" fill="none" stroke={INK} strokeWidth={8} />
      </>
    ),
  },
  mouthGrin: {
    box: MOUTH_BOX,
    element: (
      <>
        <defs>
          <clipPath id="grin">
            <path d={GRIN} />
          </clipPath>
        </defs>
        <path d={GRIN} fill={PAPER} />
        <g clipPath="url(#grin)" fill="none" stroke={INK} strokeWidth={8}>
          <path d="M508 838 C550 850 620 848 668 826" />
          {[540, 580, 620].map((x) => (
            <path key={x} d={`M${x} 800 L${x + 4} 880`} />
          ))}
        </g>
        <path d={GRIN} fill="none" stroke={INK} strokeWidth={12} />
      </>
    ),
  },
  /** Big open smile that goes with the happy eyes. */
  mouthSmile: {
    box: MOUTH_BOX,
    element: (
      <>
        <defs>
          <clipPath id="smile">
            <path d={SMILE} />
          </clipPath>
        </defs>
        <path d={SMILE} fill={INK} />
        <g clipPath="url(#smile)">
          <path d="M500 800 C548 812 620 810 676 790 L676 836 C620 846 548 848 500 838 Z" fill={PAPER} />
          <ellipse cx={590} cy={880} rx={44} ry={24} fill={ACCENT} />
        </g>
        <path d={SMILE} fill="none" stroke={INK} strokeWidth={11} />
      </>
    ),
  },
  mouthOpen: {
    box: MOUTH_BOX,
    element: (
      <>
        <ellipse cx={584} cy={836} rx={29} ry={35} fill={INK} />
        <path d="M570 820 C577 813 588 813 595 818" fill="none" stroke={PAPER} strokeWidth={6} />
      </>
    ),
  },
  mustache: {
    box: { x: 465, y: 740, w: 240, h: 105 },
    element: (
      <>
        <path d={MUSTACHE} fill={INK} stroke={INK} strokeWidth={8} />
        {MUSTACHE_TIPS.map((d) => (
          <path key={d} d={d} fill="none" stroke={INK} strokeWidth={13} />
        ))}
      </>
    ),
  },
} satisfies Record<string, ArtLayer>

export type HeadLayerName = keyof typeof headArt

/** Square crop around the whole head, e.g. for the favicon. */
export const HEAD_PORTRAIT_BOX: Box = { x: 120, y: 138, w: 820, h: 820 }

/** Layers that make up the resting face, bottom to top. */
export const RESTING_FACE: HeadLayerName[] = ['base', 'eyesOpen', 'pupils', 'brows', 'mouthSmirk', 'mustache']
