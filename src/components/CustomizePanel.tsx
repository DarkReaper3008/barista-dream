import { useState } from 'react';
import type { Accessory, Customize, FaceKind, HairStyle } from '../game/types';
import { APRONS, HAIR_COLORS, SHIRT_COLORS } from '../game/data';
import BaristaFigure from './BaristaFigure';
import { PanelShell, WoodButton } from './ui';
import { sfx } from '../game/audio';

interface Props {
  meta: import('../game/types').SaveData;
  onClose: () => void;
  onSave: (c: Customize) => void;
}

const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'messy', label: 'Short Messy' },
  { id: 'bun', label: 'Top Bun' },
  { id: 'curly', label: 'Curly Undercut' },
  { id: 'braids', label: 'Long Braids' },
  { id: 'beanie', label: 'Beanie Waves' },
  { id: 'crop', label: 'Classic Crop' },
];
const FACES: { id: FaceKind; label: string }[] = [
  { id: 'smile', label: 'Warm Smile' },
  { id: 'happy', label: 'Big Happy' },
  { id: 'wink', label: 'Wink' },
];
const ACCESSORIES: { id: Accessory; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'glasses', label: 'Round Glasses' },
  { id: 'cap', label: 'Barista Cap' },
  { id: 'headband', label: 'Headband' },
  { id: 'pin', label: 'Coffee Pin' },
  { id: 'watch', label: 'Smartwatch' },
  { id: 'mustache', label: 'Mustache' },
];

type Tab = 'hair' | 'face' | 'outfit' | 'aprons' | 'accessories';
const TABS: { id: Tab; label: string }[] = [
  { id: 'hair', label: 'HAIR' },
  { id: 'face', label: 'FACE' },
  { id: 'outfit', label: 'OUTFIT' },
  { id: 'aprons', label: 'APRONS' },
  { id: 'accessories', label: 'ACCESSORIES' },
];

function MiniHead({ customize, style }: { customize: Customize; style: HairStyle }) {
  return (
    <div className="mini-head">
      <BaristaFigure customize={{ ...customize, hairStyle: style }} pose="stand" />
    </div>
  );
}

export default function CustomizePanel({ meta, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<Customize>(meta.customize);
  const [tab, setTab] = useState<Tab>('hair');
  const set = (patch: Partial<Customize>) => setDraft((d) => ({ ...d, ...patch }));

  const randomize = () => {
    const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
    setDraft((d) => ({
      ...d,
      hairStyle: pick(HAIR_STYLES).id,
      hairColor: pick(HAIR_COLORS),
      apron: pick(APRONS).id,
      shirt: pick(SHIRT_COLORS),
      face: pick(FACES).id,
      accessory: pick(ACCESSORIES.filter((a) => a.id !== 'none')).id,
    }));
    sfx.pop();
  };

  return (
    <PanelShell title="CUSTOMIZE YOUR BARISTA" onClose={onClose} wide>
      <div className="customize-layout">
        <div className="customize-left">
          <label className="customize-name-row">
            BARISTA NAME
            <input value={draft.name} onChange={(e) => set({ name: e.target.value.slice(0, 14) })} />
          </label>
          <div className="customize-stage">
            <div className="customize-rug" />
            <BaristaFigure customize={draft} pose="tray" className="customize-figure" />
            <button type="button" className="customize-random" onClick={randomize}>
              🎲 RANDOMIZE
            </button>
            <div className="customize-rotate">⟲ ROTATE ⟳</div>
          </div>
          <div className="customize-base-row">
            <span>Barista</span>
            <button
              type="button"
              className={`base-chip${draft.base === 'mia' ? ' base-chip--on' : ''}`}
              onClick={() => { set({ base: 'mia', name: draft.name === 'Leo' ? 'Mia' : draft.name }); sfx.pop(); }}
            >
              Mia
            </button>
            <button
              type="button"
              className={`base-chip${draft.base === 'leo' ? ' base-chip--on' : ''}`}
              onClick={() => { set({ base: 'leo', name: draft.name === 'Mia' ? 'Leo' : draft.name }); sfx.pop(); }}
            >
              Leo
            </button>
          </div>
        </div>

        <div className="customize-right">
          <div className="customize-tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`customize-tab${tab === t.id ? ' customize-tab--on' : ''}`}
                onClick={() => { setTab(t.id); sfx.click(); }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="customize-content">
            {tab === 'hair' && (
              <>
                <div className="customize-section-label">HAIRSTYLES</div>
                <div className="opt-grid">
                  {HAIR_STYLES.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      className={`opt-card${draft.hairStyle === h.id ? ' opt-card--on' : ''}`}
                      onClick={() => set({ hairStyle: h.id })}
                    >
                      <MiniHead customize={draft} style={h.id} />
                      <span>{h.label}</span>
                    </button>
                  ))}
                </div>
                <div className="customize-section-label">HAIR COLOR</div>
                <Swatches colors={HAIR_COLORS} value={draft.hairColor} onPick={(c) => set({ hairColor: c })} />
              </>
            )}
            {tab === 'face' && (
              <>
                <div className="customize-section-label">EXPRESSION</div>
                <div className="opt-grid opt-grid--3">
                  {FACES.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`opt-card${draft.face === f.id ? ' opt-card--on' : ''}`}
                      onClick={() => set({ face: f.id })}
                    >
                      <div className="mini-head">
                        <BaristaFigure customize={{ ...draft, face: f.id }} pose="stand" />
                      </div>
                      <span>{f.label}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
            {tab === 'outfit' && (
              <>
                <div className="customize-section-label">SHIRT COLOR</div>
                <Swatches colors={SHIRT_COLORS} value={draft.shirt} onPick={(c) => set({ shirt: c })} />
                <p className="customize-note">Shirt colour shows above the apron shoulders and sleeves.</p>
              </>
            )}
            {tab === 'aprons' && (
              <>
                <div className="customize-section-label">APRON STYLE</div>
                <div className="opt-grid">
                  {APRONS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      className={`opt-card${draft.apron === a.id ? ' opt-card--on' : ''}`}
                      onClick={() => set({ apron: a.id })}
                    >
                      <span className="apron-swatch" style={{ background: `linear-gradient(180deg, ${a.hex}, ${a.dark})` }} />
                      <span>{a.name}</span>
                      <small>{a.note}</small>
                    </button>
                  ))}
                </div>
              </>
            )}
            {tab === 'accessories' && (
              <>
                <div className="customize-section-label">ACCESSORIES</div>
                <div className="opt-grid">
                  {ACCESSORIES.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      className={`opt-card${draft.accessory === a.id ? ' opt-card--on' : ''}`}
                      onClick={() => set({ accessory: a.id })}
                    >
                      {a.id === 'none' ? (
                        <span className="mini-head mini-head--none">∅</span>
                      ) : (
                        <div className="mini-head">
                          <BaristaFigure customize={{ ...draft, accessory: a.id }} pose="stand" />
                        </div>
                      )}
                      <span>{a.label}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="customize-footer">
        <WoodButton onClick={onClose}>CANCEL</WoodButton>
        <WoodButton variant="green" onClick={() => onSave({ ...draft, name: draft.name.trim() || draft.name })}>
          ✓ SAVE &amp; EQUIP
        </WoodButton>
      </div>
    </PanelShell>
  );
}

function Swatches({ colors, value, onPick }: { colors: string[]; value: string; onPick: (c: string) => void }) {
  return (
    <div className="swatch-row">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          className={`swatch${value === c ? ' swatch--on' : ''}`}
          style={{ background: c }}
          onClick={() => { onPick(c); sfx.pop(); }}
          aria-label={`Colour ${c}`}
        />
      ))}
    </div>
  );
}
