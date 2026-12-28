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
        <div>
          <h3>角色色卡</h3>
          <p>点击任意色块即可复制 HEX 色值，取自设定三视图。</p>
        </div>
        <div className="palette-readout" aria-live="polite">
          <span className="palette-dot" style={{ backgroundColor: active.hex }} aria-hidden="true" />
          <strong>{active.name}</strong>
          <span className="palette-hex tabular">{copiedHex === active.hex ? `已复制 ${active.hex}` : active.hex}</span>
          <span className="palette-role">{active.role}</span>
        </div>
      </div>

      <div className="palette-strip" role="list" aria-label="Theme color palette">
        {swatches.map((swatch) => {
          const isSelected = active.hex === swatch.hex;
          const isLight = ['#E6ECF2', '#F8D68D', '#FFFFFF', '#F0A8A0'].includes(swatch.hex);
          return (
            <button
              key={swatch.hex}
              type="button"
              role="listitem"
              className={`swatch-tile ${isSelected ? 'is-selected' : ''} ${isLight ? 'is-light' : ''}`}
              style={{ backgroundColor: swatch.hex }}
              onMouseEnter={() => setActive(swatch)}
              onFocus={() => setActive(swatch)}
              onClick={() => handleCopy(swatch)}
              aria-label={`复制 ${swatch.name} ${swatch.hex}`}
            >
              <span className="swatch-label">{swatch.name}</span>
              <span className="swatch-code tabular">{copiedHex === swatch.hex ? '已复制' : swatch.hex}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
