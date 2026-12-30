import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import { useLang } from '../i18n/useLang';

interface LightboxItem {
  src: string;
  title: string;
  titleEn?: string;
  caption: string;
  captionEn?: string;
}

interface LightboxState {
  items: LightboxItem[];
  index: number;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function LightboxModal() {
  const { t, isEn } = useLang();
  const [state, setState] = useState<LightboxState | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const isOpen = state !== null;

  const close = useCallback(() => {
    setState(null);
    setZoomed(false);
    const trigger = triggerRef.current;
    triggerRef.current = null;
    if (trigger && document.contains(trigger)) {
      window.requestAnimationFrame(() => {
        trigger.focus({ preventScroll: true });
      });
    }
  }, []);

  const step = useCallback((delta: number) => {
    setZoomed(false);
    setState((prev) => {
      if (!prev || prev.items.length <= 1) return prev;
      const nextIndex = (prev.index + delta + prev.items.length) % prev.items.length;
      return { ...prev, index: nextIndex };
    });
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('[data-lightbox-src]')
          : null;
      if (!target) return;
      const src = target.dataset.lightboxSrc;
      if (!src) return;
      event.preventDefault();
      setZoomed(false);
      triggerRef.current = target;

      const group = target.dataset.lightboxGroup;
      if (group) {
        const nodes = Array.from(
          document.querySelectorAll<HTMLElement>(
            `[data-lightbox-group="${group}"][data-lightbox-src]`
          )
        ).filter((el) => !el.closest('[hidden]'));
        const items: LightboxItem[] = nodes.map((el) => ({
          src: el.dataset.lightboxSrc || '',
          title: el.dataset.lightboxTitle || '',
          titleEn: el.dataset.lightboxTitleEn || '',
          caption: el.dataset.lightboxCaption || '',
          captionEn: el.dataset.lightboxCaptionEn || '',
        }));
        const index = Math.max(0, nodes.indexOf(target));
        setState({ items, index });
      } else {
        setState({
          items: [
            {
              src,
              title: target.dataset.lightboxTitle || '',
              titleEn: target.dataset.lightboxTitleEn || '',
              caption: target.dataset.lightboxCaption || '',
              captionEn: target.dataset.lightboxCaptionEn || '',
            },
          ],
          index: 0,
        });
      }
    };

    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
        return;
      }
      if (event.key === 'Tab') {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !dialog.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialog.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, close, step]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (zoomed || e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (zoomed || !touchStartRef.current || !state || state.items.length <= 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      step(dx < 0 ? 1 : -1);
    }
  };

  if (!state) return null;
  const item = state.items[state.index];
  if (!item) return null;

  const hasMultiple = state.items.length > 1;
  const displayTitle = (isEn && item.titleEn ? item.titleEn : item.title) || t('lightbox.preview');
  const displayCaption = isEn && item.captionEn ? item.captionEn : item.caption;
  const counterText = t('lightbox.counter', '{current} / {total}')
    .replace('{current}', String(state.index + 1))
    .replace('{total}', String(state.items.length));

  return (
    <div
      ref={dialogRef}
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={displayTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="lightbox-bar">
        <div className="lightbox-text">
          <strong>
            {displayTitle}
            {hasMultiple && (
              <em className="lightbox-counter tabular"> ({counterText})</em>
            )}
          </strong>
          {displayCaption && <span>{displayCaption}</span>}
        </div>
        <div className="lightbox-actions">
          {hasMultiple && (
            <>
              <button
                type="button"
                className="lightbox-btn"
                onClick={() => step(-1)}
                aria-label={t('lightbox.prev')}
              >
                {t('lightbox.prev')}
              </button>
              <button
                type="button"
                className="lightbox-btn"
                onClick={() => step(1)}
                aria-label={t('lightbox.next')}
              >
                {t('lightbox.next')}
              </button>
            </>
          )}
          <button
            type="button"
            className="lightbox-btn"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? t('lightbox.zoomOutAria') : t('lightbox.zoomInAria')}
          >
            {zoomed ? t('lightbox.zoomOut') : t('lightbox.zoomIn')}
          </button>
          <button
            ref={closeBtnRef}
            type="button"
            className="lightbox-btn"
            onClick={close}
            aria-label={t('lightbox.closeAria')}
          >
            {t('lightbox.close')}
          </button>
        </div>
      </div>

      <div
        className={`lightbox-stage ${zoomed ? 'is-zoomed' : ''}`}
        onClick={() => setZoomed((z) => !z)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img src={item.src} alt={displayTitle} draggable={false} />
      </div>
    </div>
  );
}
