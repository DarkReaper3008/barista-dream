import type { RunState, SaveData } from '../game/types';
import { TABLE_POS, asset } from '../game/data';
import CafeBackground from './CafeBackground';
import BaristaFigure from './BaristaFigure';
import { HeartIcon } from './ui';

interface Props {
  meta: SaveData;
  run: RunState;
  onTableTap: (id: number) => void;
  onCounterTap: () => void;
}

function genAsset(name: string): string {
  return `assets/generated/customers/${name}.png`;
}

function tableSprite(meta: SaveData): string {
  if (meta.upgrades.tableTier === 2) return 'table-round';
  return 'table-rect';
}

export default function CafeScene({ meta, run, onTableTap, onCounterTap }: Props) {
  const pendingOrders = run.tables.filter((t) => t.status === 'waiting' && t.orderStatus === 'ordered').length;
  const barista = run.barista;
  const pose = barista.wiping ? 'wipe' : barista.moving ? 'walk' : run.trayTableId !== null ? 'tray' : 'stand';

  return (
    <div className="cafe-scene">
      <CafeBackground />

      {/* counter equipment (extracted art layered on the SVG counter) */}
      <img src={asset('espresso-machine')} alt="" className="equip equip-machine" draggable={false} />
      <img src={asset('grinder')} alt="" className="equip equip-grinder" draggable={false} />
      <img src={asset('syrups')} alt="" className="equip equip-syrups" draggable={false} />
      <img src={asset('server-carafe')} alt="" className="equip equip-carafe" draggable={false} />
      <img src={asset('pastry-croissant')} alt="" className="equip equip-pastry equip-pastry-1" draggable={false} />
      <img src={asset('pastry-muffin')} alt="" className="equip equip-pastry equip-pastry-2" draggable={false} />
      <img src={asset('pastry-cinnamon')} alt="" className="equip equip-pastry equip-pastry-3" draggable={false} />
      {pendingOrders > 0 && run.trayTableId === null && <div className="brew-pulse" aria-hidden="true" />}

      {/* counter tap zone */}
      <button
        type="button"
        className="counter-zone"
        onClick={onCounterTap}
        aria-label="Brew station — tap to prepare the next order"
      />

      {/* tables */}
      {run.tables.map((table) => {
        const pos = TABLE_POS[table.id];
        const cust = table.customer;
        const patienceRatio = cust ? cust.patience / cust.maxPatience : 1;
        const isReady = table.status === 'waiting' && table.orderStatus === 'ready';
        const isDirty = table.status === 'dirty';
        const beingCleaned = isDirty && barista.task?.kind === 'clean' && barista.task.tableId === table.id;
        return (
          <div
            key={table.id}
            className="table-wrap"
            style={{ left: `${pos.x}%`, top: `${pos.y}%`, zIndex: Math.round(pos.y) }}
          >
            {(table.status === 'waiting' || table.status === 'eating') && cust && (
              <>
                <div
                  className={`table-customer${patienceRatio < 0.3 && table.orderStatus === 'ordered' ? ' cust-impatient' : ''}${table.status === 'eating' ? ' cust-eating' : ''}`}
                >
                  <img src={asset(cust.sprite)} alt={cust.name} draggable={false} />
                  {cust.vip && <img src={asset('icon-medal')} alt="VIP" className="vip-badge" draggable={false} />}
                  {table.status === 'waiting' && table.orderStatus === 'ordered' && patienceRatio < 0.3 && (
                    <img src={genAsset('face-angry')} alt="Impatient" className="cust-face-badge" draggable={false} />
                  )}
                  {table.status === 'eating' && (
                    <img src={genAsset('face-happy')} alt="Happy" className="cust-face-badge cust-face-badge--happy" draggable={false} />
                  )}
                </div>
                {table.status === 'waiting' && (
                  <div className={`order-bubble${isReady ? ' order-bubble--ready' : ''}`}>
                    <img src={asset(cust.drinkId ? drinkIcon(cust.drinkId) : 'drink-espresso')} alt="" draggable={false} />
                    {cust.pastryId && <img src={asset(pastryIcon(cust.pastryId))} alt="" className="bubble-pastry" draggable={false} />}
                    {cust.premium && <span className="bubble-premium">★</span>}
                    {isReady ? (
                      <span className="bubble-ready">READY!</span>
                    ) : (
                      <span className="bubble-patience">
                        <span
                          className="bubble-patience-fill"
                          style={{
                            width: `${Math.max(0, patienceRatio * 100)}%`,
                            background: patienceRatio > 0.5 ? '#6fbf4a' : patienceRatio > 0.28 ? '#e8b93e' : '#e14b4b',
                          }}
                        />
                      </span>
                    )}
                  </div>
                )}
              </>
            )}

            <img
              src={asset(tableSprite(meta))}
              alt=""
              className={`table-img${meta.upgrades.tableTier === 3 ? ' table-img--lux' : ''}`}
              draggable={false}
            />
            {isDirty && (
              <div className="table-dirty">
                <span className="stain stain-1" />
                <span className="stain stain-2" />
                <img src={asset('cup-espresso')} alt="" className="dirty-cup dirty-cup-1" draggable={false} />
                <img src={asset('cup-mug')} alt="" className="dirty-cup dirty-cup-2" draggable={false} />
                <img src={asset('icon-steam')} alt="" className="dirty-trash" draggable={false} />
              </div>
            )}
            {isReady && (
              <>
                <div className="serve-ring" aria-hidden="true" />
                <img src={asset(drinkIcon(cust?.drinkId ?? 'espresso'))} alt="" className="ready-drink" draggable={false} />
                <div className="table-tag table-tag--serve">TAP TO SERVE ✓</div>
              </>
            )}
            {beingCleaned && (
              <div className="clean-progress">
                <span style={{ width: `${Math.min(100, (table.cleanT / 1.1) * 100)}%` }} />
              </div>
            )}
            {isDirty && !beingCleaned && <div className="table-tag table-tag--dirty">TAP TO CLEAN 🧽</div>}
            {table.status === 'waiting' && table.orderStatus === 'ordered' && (
              <div className="table-tag table-tag--brew">TAP TO BREW ☕</div>
            )}
            <button
              type="button"
              className="table-hit"
              onClick={() => onTableTap(table.id)}
              aria-label={`Table ${table.id + 1}`}
            />
          </div>
        );
      })}

      {/* customer walkers (entering / leaving) — generated frames */}
      {run.tables.map((table) => {
        if ((table.status !== 'entering' && table.status !== 'leaving') || !table.customer) return null;
        const pos = TABLE_POS[table.id];
        const prog = table.phaseDur > 0 ? 1 - table.phaseT / table.phaseDur : 1;
        const seatT = table.status === 'entering' ? prog : 1 - prog;
        const door = { x: 7.5, y: 60 };
        const seat = { x: pos.x - 3, y: pos.y - 4 };
        const wx = door.x + (seat.x - door.x) * seatT;
        const wy = door.y + (seat.y - door.y) * seatT;
        const frame = Math.abs(Math.floor((table.phaseDur - table.phaseT) / 0.16)) % 2;
        return (
          <div
            key={`walker-${table.id}`}
            className="walker-wrap"
            style={{ left: `${wx}%`, top: `${wy}%`, zIndex: Math.round(wy) + 45 }}
          >
            <img src={genAsset(`${table.customer.typeId}-walk${frame}`)} alt="" draggable={false} />
          </div>
        );
      })}

      {/* barista */}
      <div
        className={`barista-wrap${barista.moving ? ' barista-moving' : ''}`}
        style={{
          left: `${barista.x}%`,
          top: `${barista.y}%`,
          zIndex: 80,
          transform: `translate(-50%,-100%) scaleX(${barista.flip ? -1 : 1})`,
        }}
      >
        <BaristaFigure
          customize={meta.customize}
          pose={pose}
          carrying={run.trayTableId !== null && run.trayIcon ? asset(run.trayIcon) : null}
        />
      </div>

      {/* floating feedback */}
      {run.floaters.map((f) => (
        <div
          key={f.id}
          className={`floater floater--${f.kind}`}
          style={{ left: `${f.x}%`, top: `${f.y}%`, opacity: Math.min(1, f.t / 0.6) }}
        >
          {f.text}
        </div>
      ))}
      {run.fx.map((fx) => (
        <div
          key={`h-${fx.id}`}
          className="fx-heart"
          style={{
            left: `${fx.x + ((fx.id * 37) % 44) - 22}%`,
            top: `${fx.y - 14}%`,
            opacity: Math.min(1, fx.t / 0.8),
          }}
        >
          <HeartIcon size={24} filled />
        </div>
      ))}
    </div>
  );
}

function drinkIcon(drinkId: string): string {
  const map: Record<string, string> = {
    espresso: 'drink-espresso',
    latte: 'drink-latte',
    'iced-coffee': 'drink-iced-coffee',
    matcha: 'drink-matcha',
    'iced-latte': 'drink-iced-latte',
  };
  return map[drinkId] ?? 'drink-espresso';
}

function pastryIcon(pastryId: string): string {
  const map: Record<string, string> = {
    croissant: 'pastry-croissant',
    muffin: 'pastry-muffin',
    cinnamon: 'pastry-cinnamon',
    loaf: 'pastry-loaf',
  };
  return map[pastryId] ?? 'pastry-croissant';
}
