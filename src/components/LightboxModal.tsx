import { useCallback, useEffect, useState } from 'react';

interface LightboxItem {
  src: string;
  title: string;
  caption: string;
}

interface LightboxState {
  items: LightboxItem[];
  index: number;
}

export default function LightboxModal() {
  const [state, setState] = useState<LightboxState | null>(null);
  const [zoomed, setZoomed] = useState(false);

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
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-lightbox-src]') : null;
      if (!target) return;
      const src = target.dataset.lightboxSrc;
      if (!src) return;
      event.preventDefault();
      setZoomed(false);

      const group = target.dataset.lightboxGroup;
      if (group) {
        const nodes = Array.from(
          document.querySelectorAll<HTMLElement>(`[data-lightbox-group="${group}"][data-lightbox-src]`)
        ).filter((el) => !el.closest('[hidden]'));
        const items: LightboxItem[] = nodes.map((el) => ({
          src: el.dataset.lightboxSrc || '',
          title: el.dataset.lightboxTitle || '',
          caption: el.dataset.lightboxCaption || '',
        }));
        const index = Math.max(0, nodes.indexOf(target));
        setState({ items, index });
      } else {
        setState({
          items: [
            {
              src,
              title: target.dataset.lightboxTitle || '',
              caption: target.dataset.lightboxCaption || '',
            },
          ],
          index: 0,
        });
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setState(null);
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
    };

    document.addEventListener('click', onClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [step]);

  useEffect(() => {
    document.body.style.overflow = state ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [state]);

  if (!state) return null;
  const item = state.items[state.index];
  if (!item) return null;
  const hasMultiple = state.items.length > 1;

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={item.title || '图片预览'}
      onClick={(e) => {
        if (e.target === e.currentTarget) setState(null);
      }}
    >
      <div className="lightbox-bar">
        <div className="lightbox-text">
          <strong>
            {item.title}
            {hasMultiple && <em className="lightbox-counter tabular"> ({state.index + 1} / {state.items.length})</em>}
          </strong>
          {item.caption && <span>{item.caption}</span>}
        </div>
        <div className="lightbox-actions">
          {hasMultiple && (
            <>
              <button
                type="button"
                className="lightbox-btn"
                onClick={() => step(-1)}
                aria-label="上一张"
              >
                上一张
              </button>
              <button
                type="button"
                className="lightbox-btn"
                onClick={() => step(1)}
                aria-label="下一张"
              >
                下一张
              </button>
            </>
          )}
          <button
            type="button"
            className="lightbox-btn"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? '恢复适配尺寸' : '放大查看细节'}
          >
            {zoomed ? '适配' : '放大'}
          </button>
          <button
            type="button"
            className="lightbox-btn"
            onClick={() => setState(null)}
            aria-label="关闭大图预览"
          >
            关闭
          </button>
        </div>
      </div>

      <div className={`lightbox-stage ${zoomed ? 'is-zoomed' : ''}`} onClick={() => setZoomed((z) => !z)}>
        <img src={item.src} alt={item.title} draggable={false} />
      </div>
    </div>
  );
}
