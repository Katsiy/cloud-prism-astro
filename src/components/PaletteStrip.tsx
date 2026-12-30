import { useState } from 'react';
import type { Swatch } from '../data/site';

interface Props {
  swatches: Swatch[];
}

export default function PaletteStrip({ swatches }: Props) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [active, setActive] = useState<Swatch>(swatches[6] ?? swatches[0]);

  const handleCopy = async (swatch: Swatch) => {
    setActive(swatch);
    try {
      await navigator.clipboard.writeText(swatch.hex);
      setCopiedHex(swatch.hex);
      window.setTimeout(() => {
        setCopiedHex((prev) => (prev === swatch.hex ? null : prev));
      }, 1800);
    } catch {
      setCopiedHex(swatch.hex);
    }
  };

  return (
    <div className="palette-workshop">
      <div className="palette-bar-head">
        <div className="palette-title-group">
          <h3>角色色卡</h3>
          <span className="palette-hint">点击复制 HEX</span>
        </div>
        <div className="palette-readout" aria-live="polite">
          <span className="palette-dot" style={{ backgroundColor: active.hex }} aria-hidden="true" />
          <strong>{active.name}</strong>
          <span className="palette-role">{active.role}</span>
        </div>
      </div>

      <div className="palette-grid" role="list" aria-label="Theme color palette">
        {swatches.map((swatch) => {
          const isSelected = active.hex === swatch.hex;
          const isCopied = copiedHex === swatch.hex;
          return (
            <button
              key={swatch.hex}
              type="button"
              role="listitem"
              className={`swatch-chip ${isSelected ? 'is-selected' : ''} ${isCopied ? 'is-copied' : ''}`}
              onMouseEnter={() => setActive(swatch)}
              onFocus={() => setActive(swatch)}
              onClick={() => handleCopy(swatch)}
              aria-label={`复制 ${swatch.name} ${swatch.hex}`}
            >
              <span className="swatch-color" style={{ backgroundColor: swatch.hex }} aria-hidden="true" />
              <span className="swatch-info">
                <span className="swatch-label">{swatch.name}</span>
                <span className="swatch-code tabular">{isCopied ? '已复制 ✓' : swatch.hex}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
