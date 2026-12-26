export const Landscape = () => (
  <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Un drakkar sous la lune, devant des montagnes">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="#17212b" />
        <stop offset="0.7" stopColor="#8a5a2a" />
        <stop offset="1" stopColor="#cfa568" />
      </linearGradient>
    </defs>
    <path d="M0 0H320V180H0Z" fill="url(#sky)" />
    <circle cx="232" cy="52" r="22" fill="#f2ecdf" />
    <path d="M0 122L46 66L78 98L120 46L168 104L206 74L256 118L290 90L320 116V180H0Z" fill="#23262b" />
    <path d="M0 134H320V180H0Z" fill="#0f1013" />
    <path
      d="M96 128C120 148 200 148 224 128C228 118 220 112 214 116C218 122 212 128 200 130H120C108 128 102 122 106 116C100 112 92 118 96 128Z"
      fill="#463522"
    />
    <path d="M159 130V60M126 70C146 76 174 76 194 70V112C174 118 146 118 126 112Z" fill="#a67c48" stroke="#463522" strokeWidth="2" />
    <path d="M140 74V115M160 75V116M180 74V115" stroke="#6e1f1a" strokeWidth="7" />
    <path d="M60 156H130M170 162H262M110 170H190" stroke="#cfa568" strokeOpacity="0.4" />
  </svg>
)
