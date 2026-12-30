import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { useLang } from '../i18n/useLang';

interface Props {
  title: string;
  titleEn?: string;
  subtitle: string;
  subtitleEn?: string;
  spec: string;
  specEn?: string;
  src: string;
  width: number;
  height: number;
  orientation: 'portrait' | 'landscape';
  lightboxGroup?: string;
}

export default function TiltPassCard({
  title,
  titleEn,
  subtitle,
  subtitleEn,
  spec,
  specEn,
  src,
  width,
  height,
  orientation,
  lightboxGroup = 'merch',
}: Props) {
  const { isEn } = useLang();
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const displayTitle = isEn && titleEn ? titleEn : title;
  const displaySubtitle = isEn && subtitleEn ? subtitleEn : subtitle;
  const displaySpec = isEn && specEn ? specEn : spec;
  const captionZh = `${subtitle} · ${spec}`;
  const captionEn = `${subtitleEn || subtitle} · ${specEn || spec}`;

  const updateFromClient = (clientX: number, clientY: number) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(rect.width, 1)));
    const py = Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(rect.height, 1)));
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMove = (e: PointerEvent<HTMLButtonElement>) => {
    updateFromClient(e.clientX, e.clientY);
  };

  const handleDown = (e: PointerEvent<HTMLButtonElement>) => {
    updateFromClient(e.clientX, e.clientY);
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const angle = 112 + (tilt.gx - 50) * 0.9;
  const bandPos = 18 + tilt.gx * 0.64;

  return (
    <article className={`echo-merch-item echo-merch-${orientation} glass-surface`}>
      <div className="tilt-stage">
        <button
          ref={cardRef}
          type="button"
          className={`tilt-card ${tilt.active ? 'is-active' : ''}`}
          style={{
            transform: `perspective(920px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${tilt.active ? 1.028 : 1})`,
          }}
          onPointerEnter={handleMove}
          onPointerMove={handleMove}
          onPointerDown={handleDown}
          onPointerUp={handleLeave}
          onPointerCancel={handleLeave}
          onPointerLeave={handleLeave}
          onBlur={handleLeave}
          data-lightbox-group={lightboxGroup}
          data-lightbox-src={src}
          data-lightbox-title={title}
          data-lightbox-title-en={titleEn || title}
          data-lightbox-caption={captionZh}
          data-lightbox-caption-en={captionEn}
          aria-label={
            isEn
              ? `Preview ${displayTitle} in lightbox`
              : `在灯箱中预览周边「${displayTitle}」`
          }
        >
          <img
            src={src}
            alt={`${displayTitle}，${displaySubtitle}`}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
          <span
            className="holo-sheen"
            style={{
              opacity: tilt.active ? 0.6 : 0,
              WebkitMaskImage: `url(${src})`,
              maskImage: `url(${src})`,
              WebkitMaskSize: '100% 100%',
              maskSize: '100% 100%',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              backgroundImage: `
                radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 245, 200, 0.28) 0%, rgba(108, 192, 245, 0.2) 22%, rgba(244, 158, 176, 0.12) 40%, transparent 62%),
                linear-gradient(${angle.toFixed(1)}deg, transparent ${Math.max(0, bandPos - 16).toFixed(1)}%, rgba(108, 192, 245, 0.28) ${Math.max(0, bandPos - 7).toFixed(1)}%, rgba(255, 255, 255, 0.56) ${bandPos.toFixed(1)}%, rgba(255, 214, 112, 0.34) ${Math.min(100, bandPos + 7).toFixed(1)}%, rgba(244, 158, 176, 0.22) ${Math.min(100, bandPos + 13).toFixed(1)}%, transparent ${Math.min(100, bandPos + 22).toFixed(1)}%)
              `,
            }}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="echo-merch-copy">
        <h3>{displayTitle}</h3>
        <p>{displaySubtitle}</p>
        <span className="echo-merch-spec">{displaySpec}</span>
      </div>
    </article>
  );
}
