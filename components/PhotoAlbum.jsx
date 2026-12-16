'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const AUTOPLAY_INTERVAL_MS = 5500;

function getBasename(filename) {
  const dot = filename.lastIndexOf('.');
  return dot >= 0 ? filename.slice(0, dot) : filename;
}

/**
 * Flies a little airplane across the centered carousel whenever we switch photos.
 * direction >= 0: left -> right; direction < 0: right -> left.
 */
function flyLittlePlane(container, direction = 1) {
  if (!container) return;

  const width = container.clientWidth || 740;
  const height = container.clientHeight || 420;
  const goingRight = direction >= 0;

  const startX = goingRight ? -48 : width + 48;
  const endX = goingRight ? width + 48 : -48;
  const baseY = height * 0.34;
  const arcLift = Math.min(95, height * 0.24);

  const unit = document.createElement('div');
  unit.className = 'flying-plane-unit';

  const cpX = width * 0.5;
  const cpY = Math.max(12, baseY - arcLift * 1.45);
  const startTrailY = baseY + 18;
  const endTrailY = baseY - 10;

  const trailSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  trailSvg.setAttribute('class', 'plane-trail-svg');
  trailSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);

  const trailPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  trailPath.setAttribute('d', `M ${startX} ${startTrailY} Q ${cpX} ${cpY} ${endX} ${endTrailY}`);
  trailPath.setAttribute('fill', 'none');
  trailPath.setAttribute('stroke', '#D86592');
  trailPath.setAttribute('stroke-width', '2.5');
  trailPath.setAttribute('stroke-linecap', 'round');
  trailPath.setAttribute('stroke-dasharray', '7 10');
  trailPath.setAttribute('opacity', '0.6');
  trailSvg.appendChild(trailPath);

  const planeSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  planeSvg.setAttribute('class', 'flying-plane-svg');
  planeSvg.setAttribute('viewBox', '0 0 64 64');
  planeSvg.innerHTML = `
    <g>
      <path d="M58 32c0-2.6-3.2-4.6-9.5-5.2L37 25.8 22.5 8.5c-.7-.8-1.8-1.1-2.8-.8l-2.4.8c-.9.3-1.3 1.3-.9 2.2L24.5 26l-11.2.9-5.6-6.2c-.5-.5-1.3-.7-2-.4l-1.9.8c-.7.3-1 1.1-.7 1.8L7 32l-3.9 9.1c-.3.7 0 1.5.7 1.8l1.9.8c.7.3 1.5.1 2-.4l5.6-6.2 11.2.9-8.1 15.3c-.4.9 0 1.9.9 2.2l2.4.8c1 .3 2.1 0 2.8-.8L37 38.2l11.5-1c6.3-.6 9.5-2.6 9.5-5.2z" fill="#14243B"/>
      <path d="M55.5 32c0-1.4-2.5-2.6-7.4-3.1l-9.9-.9-4.5 4 4.5 4 9.9-.9c4.9-.5 7.4-1.7 7.4-3.1z" fill="#D86592"/>
      <circle cx="44" cy="32" r="2.2" fill="#FFFFFF"/>
    </g>
  `;

  unit.appendChild(trailSvg);
  unit.appendChild(planeSvg);
  container.appendChild(unit);

  const trailAnim = trailSvg.animate(
    [
      { opacity: 0 },
      { opacity: 0.75, offset: 0.25 },
      { opacity: 0.5, offset: 0.75 },
      { opacity: 0 },
    ],
    {
      duration: 1050,
      easing: 'ease-out',
      fill: 'forwards',
    }
  );

  const frames = [];
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const omt = 1 - t;
    const x = omt * omt * startX + 2 * omt * t * cpX + t * t * endX;
    const y = omt * omt * startTrailY + 2 * omt * t * cpY + t * t * endTrailY;

    const dx = 2 * omt * (cpX - startX) + 2 * t * (endX - cpX);
    const dy = 2 * omt * (cpY - startTrailY) + 2 * t * (endTrailY - cpY);
    const angleDeg = goingRight
      ? (Math.atan2(dy, dx) * 180) / Math.PI
      : (Math.atan2(dy, -dx) * 180) / Math.PI;
    const flip = goingRight ? '' : ' scaleX(-1)';

    const opacity = t < 0.08 ? t / 0.08 : t > 0.88 ? (1 - t) / 0.12 : 1;
    frames.push({
      transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${flip} rotate(${angleDeg.toFixed(1)}deg)`,
      opacity: Number(opacity.toFixed(3)),
    });
  }

  const planeAnim = planeSvg.animate(frames, {
    duration: 980,
    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    fill: 'forwards',
  });

  Promise.all([planeAnim.finished.catch(() => {}), trailAnim.finished.catch(() => {})]).then(
    () => {
      unit.remove();
    }
  );
}

export default function PhotoAlbum({ initialFotos }) {
  const [fotos, setFotos] = useState(initialFotos);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoplaying, setIsAutoplaying] = useState(false);
  const [slideDirection, setSlideDirection] = useState(0);
  const [slideCount, setSlideCount] = useState(0);
  const [loadedUrl, setLoadedUrl] = useState('');
  const [errorUrl, setErrorUrl] = useState('');
  const [emptyTitle, setEmptyTitle] = useState('The /fotos folder is currently empty');

  const planeAirspaceRef = useRef(null);
  const imgRef = useRef(null);
  const touchStartXRef = useRef(0);
  const currentFilenameRef = useRef(initialFotos[0]?.filename ?? null);

  const currentFoto = fotos[currentIndex] || null;
  currentFilenameRef.current = currentFoto?.filename ?? null;

  const goToSlide = useCallback(
    (targetIndex, explicitDirection) => {
      if (!fotos.length) return;
      const total = fotos.length;
      const nextIndex = ((targetIndex % total) + total) % total;
      const direction =
        explicitDirection !== undefined
          ? explicitDirection
          : nextIndex >= currentIndex
            ? 1
            : -1;

      setCurrentIndex(nextIndex);
      setSlideDirection(direction);
      setSlideCount((c) => c + 1);
      flyLittlePlane(planeAirspaceRef.current, direction);
    },
    [fotos.length, currentIndex]
  );

  const nextSlide = useCallback(() => {
    if (fotos.length <= 1) return;
    goToSlide(currentIndex + 1, 1);
  }, [fotos.length, currentIndex, goToSlide]);

  const prevSlide = useCallback(() => {
    if (fotos.length <= 1) return;
    goToSlide(currentIndex - 1, -1);
  }, [fotos.length, currentIndex, goToSlide]);

  const refreshFotos = useCallback(async () => {
    try {
      const response = await fetch('/api/fotos', { cache: 'no-store' });
      if (!response.ok) throw new Error('API unavailable');
      const data = await response.json();
      if (!Array.isArray(data.fotos)) throw new Error('Invalid response');

      const prevFilename = currentFilenameRef.current;
      const preservedIndex = prevFilename
        ? data.fotos.findIndex((item) => item.filename === prevFilename)
        : -1;

      setFotos(data.fotos);
      setCurrentIndex(preservedIndex >= 0 ? preservedIndex : 0);
      setSlideDirection(0);
      setEmptyTitle('The /fotos folder is currently empty');
    } catch {
      setEmptyTitle('Unable to read /fotos automatically');
    }
  }, []);

  // Handle cached images that are already complete on mount or slide change
  useEffect(() => {
    if (currentFoto && imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoadedUrl(currentFoto.imageUrl);
    }
  }, [currentFoto?.imageUrl, slideCount]);

  // Autoplay interval
  useEffect(() => {
    if (!isAutoplaying || fotos.length <= 1) return;
    const timer = setInterval(nextSlide, AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isAutoplaying, fotos.length, nextSlide]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsAutoplaying((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextSlide, prevSlide]);

  // Live updates via Server-Sent Events
  useEffect(() => {
    let es;
    try {
      es = new EventSource('/api/events');
      es.addEventListener('fotos-updated', () => {
        refreshFotos();
      });
    } catch {
      // Ignore if SSE is unavailable
    }
    return () => {
      es?.close();
    };
  }, [refreshFotos]);

  if (!fotos.length) {
    return (
      <section className="carousel-stage" aria-label="Photo slideshow">
        <div className="empty-card">
          <div className="empty-icon" aria-hidden="true">
            🧳 ✈ 💌
          </div>
          <h2 className="empty-title">{emptyTitle}</h2>
          <p className="empty-text">
            Drop any photo (e.g. <code>lisbon.jpg</code>) and a matching text file (
            <code>lisbon.txt</code>) into the fixed <code>/fotos</code> folder in the project
            root.
          </p>
          <p className="empty-hint">
            Run <code>npm run dev</code> (or <code>npm start</code>) so <code>/fotos</code> loads
            automatically.
          </p>
        </div>
      </section>
    );
  }

  const total = fotos.length;
  const currentNum = String(currentIndex + 1).padStart(2, '0');
  const totalNum = String(total).padStart(2, '0');
  const disableNav = total <= 1;

  const isError = errorUrl === currentFoto.imageUrl;
  const isLoaded = !isError && loadedUrl === currentFoto.imageUrl;
  const slideAnimClass =
    slideDirection > 0 ? 'slide-next' : slideDirection < 0 ? 'slide-prev' : '';

  return (
    <section className="carousel-stage" aria-label="Photo slideshow">
      <div
        className="carousel-wrapper"
        onTouchStart={(e) => {
          touchStartXRef.current = e.changedTouches[0].screenX;
        }}
        onTouchEnd={(e) => {
          const deltaX = e.changedTouches[0].screenX - touchStartXRef.current;
          if (Math.abs(deltaX) > 45) {
            if (deltaX < 0) nextSlide();
            else prevSlide();
          }
        }}
      >
        <div className="plane-airspace" ref={planeAirspaceRef} aria-hidden="true" />

        <button
          type="button"
          className="nav-btn nav-prev"
          onClick={prevSlide}
          disabled={disableNav}
          aria-label="Previous photo"
          title="Previous photo (←)"
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <article className="postcard-frame" aria-live="polite">
          <div className="airmail-stripe" aria-hidden="true" />

          <div className="postcard-top-bar">
            <span className="flight-counter">
              FLIGHT {currentNum} / {totalNum}
            </span>
            <span className="stamp-badge" aria-hidden="true">
              <span className="stamp-text">AIR MAIL</span>
              <span className="stamp-icon">✈</span>
            </span>
          </div>

          <div className="photo-viewport">
            <img
              key={`${currentFoto.imageUrl}-${slideCount}`}
              ref={imgRef}
              className={`active-photo${isLoaded ? ` is-visible ${slideAnimClass}` : ''}`}
              src={currentFoto.imageUrl}
              alt={
                currentFoto.description
                  ? `${currentFoto.title}: ${currentFoto.description}`
                  : currentFoto.title
              }
              draggable={false}
              onLoad={() => {
                setErrorUrl('');
                setLoadedUrl(currentFoto.imageUrl);
              }}
              onError={() => {
                setErrorUrl(currentFoto.imageUrl);
              }}
            />
            {!isLoaded && (
              <div className="photo-loading">
                {isError
                  ? `Could not load "${currentFoto.filename}".`
                  : 'Preparing photos for boarding...'}
              </div>
            )}
          </div>

          <div className="postcard-caption">
            <div className="caption-header">
              <h2 className="photo-title">{currentFoto.title || currentFoto.filename}</h2>
              <span className="photo-filename">{currentFoto.filename}</span>
            </div>
            <p className={`photo-description${currentFoto.description ? '' : ' is-empty'}`}>
              {currentFoto.description ||
                `No description yet — add "${getBasename(currentFoto.filename)}.txt" inside the /fotos folder with the same filename.`}
            </p>
          </div>
        </article>

        <button
          type="button"
          className="nav-btn nav-next"
          onClick={nextSlide}
          disabled={disableNav}
          aria-label="Next photo"
          title="Next photo (→)"
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      <div className="carousel-controls">
        <div className="dots-track" role="tablist" aria-label="Choose photo">
          {fotos.map((foto, index) => (
            <button
              key={foto.filename}
              type="button"
              className={`dot-btn${index === currentIndex ? ' is-active' : ''}`}
              role="tab"
              aria-selected={index === currentIndex}
              aria-label={`Go to photo ${index + 1}: ${foto.title}`}
              onClick={() => {
                if (index === currentIndex) return;
                goToSlide(index, index > currentIndex ? 1 : -1);
              }}
            />
          ))}
        </div>

        <div className="toolbar">
          <button
            type="button"
            className="tool-btn"
            aria-pressed={isAutoplaying}
            onClick={() => setIsAutoplaying((prev) => !prev)}
          >
            <span aria-hidden="true">{isAutoplaying ? '❚❚' : '▶'}</span>
            <span>{isAutoplaying ? 'Pause slideshow' : 'Autoplay'}</span>
          </button>

          <button
            type="button"
            className="tool-btn"
            title="Check /fotos for new files"
            onClick={refreshFotos}
          >
            <span aria-hidden="true">↻</span>
            <span>Refresh /fotos</span>
          </button>

          <span className="status-pill">
            {total} {total === 1 ? 'photo' : 'photos'} • /fotos
          </span>
        </div>
      </div>
    </section>
  );
}
