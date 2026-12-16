import PhotoAlbum from '../components/PhotoAlbum';
import { listFotos } from '../lib/fotos';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const initialFotos = listFotos();

  return (
    <>
      {/* Intercontinental background: stylized world map, meridians & flight route */}
      <div className="world-backdrop" aria-hidden="true">
        <svg className="world-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="routeGlowPink" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E56B9A" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#E56B9A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="routeGlowBlue" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4A8FE7" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#4A8FE7" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g stroke="#1D3557" strokeOpacity="0.08" strokeWidth="1" fill="none">
            <ellipse cx="720" cy="450" rx="640" ry="380" />
            <ellipse cx="720" cy="450" rx="440" ry="380" />
            <ellipse cx="720" cy="450" rx="220" ry="380" />
            <line x1="60" y1="260" x2="1380" y2="260" />
            <line x1="20" y1="450" x2="1420" y2="450" />
            <line x1="60" y1="640" x2="1380" y2="640" />
          </g>
          <g fill="#2A446E" fillOpacity="0.065">
            <path d="M180 185 C235 165 320 185 355 240 C375 270 345 315 320 345 C305 365 315 390 345 415 C410 455 445 510 420 585 C395 655 340 735 305 765 C280 735 280 655 265 590 C245 510 215 445 195 385 C175 325 145 245 180 185 Z" />
            <path d="M895 165 C965 145 1075 165 1135 220 C1165 255 1150 305 1105 335 C1065 365 1095 395 1145 445 C1185 495 1165 605 1105 695 C1065 745 1020 755 995 705 C965 645 955 565 925 505 C895 445 845 385 865 315 C875 265 865 205 895 165 Z" />
          </g>
          <path
            d="M345 470 Q665 170 985 275"
            stroke="#D86592"
            strokeWidth="2"
            strokeDasharray="8 8"
            strokeOpacity="0.52"
            fill="none"
          />
          <circle cx="345" cy="470" r="28" fill="url(#routeGlowBlue)" />
          <circle cx="985" cy="275" r="28" fill="url(#routeGlowPink)" />
          <circle cx="345" cy="470" r="5" fill="#4A8FE7" opacity="0.75" />
          <circle cx="985" cy="275" r="5" fill="#D86592" opacity="0.75" />
        </svg>
      </div>

      <main className="page-shell">
        <header className="boarding-header">
          <div className="route-pill" aria-label="Intercontinental couple theme">
            <span className="airport-code">SOUTH</span>
            <span className="route-dots" aria-hidden="true">
              ••• ✈ •••
            </span>
            <span className="airport-code">NORTH</span>
          </div>
          <h1 className="main-title">Across Continents</h1>
          <p className="subtitle">A photo journal across oceans and time zones</p>
        </header>

        <PhotoAlbum initialFotos={initialFotos} />
      </main>
    </>
  );
}
