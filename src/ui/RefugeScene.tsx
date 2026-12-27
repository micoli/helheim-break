import type { CSSProperties } from 'react'

// biome-ignore format: positions
const STARS = [
  [352, 372, 1.6], [402, 455, 1.1], [448, 352, 1.3], [505, 418, 1], [556, 346, 1.7], [612, 398, 1.1], [668, 452, 1.4], [842, 402, 1.2],
  [866, 486, 1], [380, 250, 1.4], [470, 180, 1.8], [560, 120, 1.2], [640, 230, 1.5], [720, 90, 1.3], [820, 210, 1.7], [180, 330, 1.4],
  [260, 440, 1.2], [90, 480, 1.6], [960, 340, 1.5], [1060, 440, 1.2], [1130, 300, 1.7],
] as const
// Where each speck of ash starts, how far it drifts, and when.
// biome-ignore format: specks
const SPECKS = [
  [578, 0, -30, 6], [590, 1.4, 26, 7.5], [600, 2.9, -14, 5.5], [610, 0.8, 38, 8], [622, 3.7, 12, 6.5], [596, 4.6, -44, 7], [606, 5.4, 20, 9],
] as const

// The middle of the drawing is in sight whether the phone is upright or sideways.
export const RefugeScene = () => (
  <svg className="refuge-scene" viewBox="0 200 1200 1200" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <defs>
      <linearGradient id="refuge-sky" x2="0" y2="1">
        <stop stopColor="#070b12" />
        <stop offset="0.4" stopColor="#10273a" />
        <stop offset="0.56" stopColor="#2b5160" />
      </linearGradient>
      <linearGradient id="refuge-aurora" x2="0" y2="1">
        <stop stopColor="#8fe3f0" stopOpacity="0" />
        <stop offset="0.6" stopColor="#5fd6b4" stopOpacity="0.5" />
        <stop offset="1" stopColor="#5fd6b4" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="refuge-glow">
        <stop stopColor="#ffb35c" stopOpacity="0.85" />
        <stop offset="0.35" stopColor="#ff8a3a" stopOpacity="0.35" />
        <stop offset="1" stopColor="#ff8a3a" stopOpacity="0" />
      </radialGradient>
      <filter id="refuge-blur" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="12" />
      </filter>
    </defs>
    <path d="M0 0H1200V1400H0Z" fill="url(#refuge-sky)" />
    {STARS.map(([x, y, radius]) => (
      <circle key={`${x} ${y}`} cx={x} cy={y} r={radius} fill="#f2ecdf" />
    ))}
    <g className="aurora" fill="url(#refuge-aurora)" filter="url(#refuge-blur)">
      <path d="M0 420C200 300 380 470 600 380S980 260 1200 400V560C980 430 800 540 600 520S200 450 0 580Z" />
      <path d="M120 300C360 210 520 340 760 250S1060 190 1200 250V380C1020 310 880 400 720 390S360 340 120 430Z" opacity="0.6" />
    </g>
    <path
      d="M0 690L130 560L210 620L330 500L420 600L500 545L600 640L700 560L790 625L900 490L1010 610L1100 550L1200 640V800H0Z"
      fill="#1d3947"
    />
    <path d="M330 500L362 535L340 552L318 540L296 540ZM900 490L936 530L912 545L888 530L868 528Z" fill="#a9c9d3" opacity="0.7" />
    <path d="M0 730L160 650L300 700L460 640L620 700L780 655L940 705L1080 645L1200 700V820H0Z" fill="#142a35" />

    {/* A root of the great ash tree, arched over the refuge. */}
    <path
      d="M150 1200C190 960 230 760 320 610C400 470 520 395 660 400C810 405 930 500 985 650C1030 780 1050 960 1090 1200H950C940 990 925 830 880 700C835 575 760 500 655 492C545 486 460 545 405 650C330 790 310 980 300 1200Z"
      fill="#1a1512"
    />
    <path
      d="M205 1150C240 940 285 760 365 635C440 520 540 455 655 452C780 455 875 530 925 665C970 800 990 960 1010 1150M255 1150C280 960 320 790 390 660M968 1000C955 870 935 760 900 680M470 520C520 470 590 440 665 440"
      fill="none"
      stroke="#3a2c20"
      strokeWidth="7"
      strokeLinecap="round"
    />
    <path
      d="M372 560Q392 440 316 372Q368 452 340 612ZM486 470Q492 356 566 300Q528 372 540 446ZM770 440Q818 350 912 338Q840 384 818 470ZM905 560Q980 480 1066 512Q990 520 942 626ZM430 610Q470 640 442 716Q440 652 404 640ZM770 520Q766 566 806 600Q748 580 744 506ZM600 480Q612 520 598 566Q590 520 580 484ZM676 486Q684 510 676 548Q664 514 660 486Z"
      fill="#1a1512"
    />
    <path d="M345 575C420 455 535 388 660 392C790 396 890 462 950 580C880 480 780 424 660 420C540 416 430 470 345 575Z" fill="#33503f" />

    <path d="M0 800C250 740 420 762 600 758S960 738 1200 800V1200H0Z" fill="#0f1a1f" />

    {/* The hall, its door lit from within. */}
    <g>
      <path d="M690 770V676H862V770Z" fill="#2a1f17" />
      <path d="M716 676V770M742 676V770M812 676V770M838 676V770" stroke="#1a120d" strokeWidth="4" />
      <path d="M668 684L776 566L884 684L866 694L776 598L686 694Z" fill="#4a3524" />
      <path d="M700 676L776 594L852 676Z" fill="#35261b" />
      <path d="M776 572C762 552 760 536 742 530C754 526 768 534 776 548C784 534 798 526 810 530C792 536 790 552 776 572Z" fill="#6b4a2c" />
      <path d="M755 770V706C755 690 797 690 797 706V770Z" fill="#ffb35c" />
      <path d="M755 770V706C755 690 776 692 776 706V770Z" fill="#ff9640" />
      <circle cx="776" cy="646" r="11" fill="#ffb35c" opacity="0.8" />
      <path d="M750 770L716 832H836L802 770Z" fill="#ff9640" opacity="0.16" />
    </g>

    {/* A standing stone and its runes. */}
    <g>
      <path d="M396 800L388 664C392 622 446 604 468 648L476 800Z" fill="#2c3a41" />
      <path d="M396 800L388 664C390 642 406 630 422 626L418 800Z" fill="#3b4c54" />
      <path
        d="M440 660V690M440 662L452 672L440 680M440 704V734M430 712L450 726M440 748V778M440 756L428 748M440 766L452 758"
        fill="none"
        stroke="#8fe3f0"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>

    <ellipse className="flicker" cx="600" cy="800" rx="250" ry="190" fill="url(#refuge-glow)" />
    <path d="M524 836L568 822L640 838L676 826L668 848L596 858L538 850Z" fill="#17110d" />
    <path d="M540 842L650 814M548 814L662 844M600 806V846" stroke="#4a2f1c" strokeWidth="13" strokeLinecap="round" />
    <g className="flames">
      <path
        d="M600 700C612 742 652 758 648 802C645 832 622 840 600 840S555 832 552 802C550 776 570 766 576 742C586 752 590 758 594 766C604 744 602 722 600 700Z"
        fill="#ff7a2e"
      />
      <path
        d="M604 748C610 774 632 784 629 810C627 830 614 836 600 836S574 830 572 810C571 796 582 788 586 776C592 782 595 787 597 792C603 778 604 764 604 748Z"
        fill="#ffb648"
      />
      <path d="M601 788C604 802 614 806 613 820C612 830 606 834 600 834S588 830 588 820C588 810 598 804 601 788Z" fill="#fff0b8" />
    </g>
    <path
      d="M500 852C508 838 528 838 534 852ZM660 854C668 840 690 840 696 854ZM560 866C568 852 590 852 596 866ZM612 868C620 854 640 854 646 868Z"
      fill="#39474e"
    />
    {SPECKS.map(([x, delay, drift, seconds]) => (
      <circle
        key={x}
        className="speck"
        cx={x}
        cy="770"
        r="2.6"
        fill="#ffcf8a"
        style={{ '--drift': `${drift}px`, animationDelay: `${-delay}s`, animationDuration: `${seconds}s` } as CSSProperties}
      />
    ))}
    <path d="M0 900C260 850 420 884 640 878S980 860 1200 900V1400H0Z" fill="#0a1114" />
  </svg>
)
