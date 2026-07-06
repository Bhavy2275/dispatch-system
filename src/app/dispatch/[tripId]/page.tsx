'use client';
import { useEffect, useState, useRef } from 'react';
import { use } from 'react';
import { getTripById, getTripManifest, scanBundle, cancelBundleFromTrip, closeTrip, getAllBundles } from '@/lib/store';
import { Bundle, ScanResult, Trip, TripBundle } from '@/lib/types';
import Link from 'next/link';

type ManifestRow = TripBundle & { bundle: Bundle };

function playSound(type: 'success' | 'warning' | 'error') {
  if (typeof window === 'undefined') return;

  // Haptic feedback via Vibration API
  if (navigator.vibrate) {
    if (type === 'success') {
      navigator.vibrate(100);
    } else if (type === 'warning') {
      navigator.vibrate([100, 50, 100]);
    } else if (type === 'error') {
      navigator.vibrate([300, 100, 300]);
    }
  }

  // Audio beeps using Web Audio API
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'warning') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
      gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
      
      // Play a second beep for warning
      setTimeout(() => {
        try {
          const osc2 = audioCtx.createOscillator();
          const gain2 = audioCtx.createGain();
          osc2.connect(gain2);
          gain2.connect(audioCtx.destination);
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(440, audioCtx.currentTime);
          gain2.gain.setValueAtTime(0.12, audioCtx.currentTime);
          osc2.start();
          osc2.stop(audioCtx.currentTime + 0.12);
        } catch (e) {}
      }, 180);
    } else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(130, audioCtx.currentTime); // Low buzz
      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    }
  } catch (err) {
    console.error('AudioContext error:', err);
  }
}

export default function TripDetailPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = use(params);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [manifest, setManifest] = useState<ManifestRow[]>([]);
  const [scanInput, setScanInput] = useState('');
  const [operator, setOperator] = useState('Dispatch Operator');
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [allBundles, setAllBundles] = useState<Bundle[]>([]);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const scanInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    refresh();
  }, [tripId]);

  function refresh() {
    const t = getTripById(tripId);
    setTrip(t ?? null);
    setManifest(getTripManifest(tripId));
    setAllBundles(getAllBundles());
  }

  function handleScan(e: React.FormEvent) {
    e.preventDefault();
    if (!scanInput.trim()) return;
    const result = scanBundle(scanInput.trim(), tripId, operator);
    setLastResult(result);
    setScanInput('');
    refresh();
    scanInputRef.current?.focus();

    if (result.success) {
      playSound('success');
    } else if (result.type === 'duplicate') {
      playSound('warning');
    } else {
      playSound('error');
    }
  }

  function handleCancel(tbId: string) {
    cancelBundleFromTrip(tbId);
    refresh();
  }

  function handleCloseTrip() {
    closeTrip(tripId);
    refresh();
    setShowConfirmClose(false);
  }

  function handleQuickScan(bundleId: string) {
    const result = scanBundle(bundleId, tripId, operator);
    setLastResult(result);
    refresh();

    if (result.success) {
      playSound('success');
    } else if (result.type === 'duplicate') {
      playSound('warning');
    } else {
      playSound('error');
    }
  }

  if (!trip) return <div className="fade-in" style={{ color: '#475569', padding: '40px' }}>Trip not found.</div>;

  const stockBundles = allBundles.filter((b) => b.status === 'STOCK');
  const totalPcs = manifest.reduce((sum, row) => sum + (row.bundle?.pcs_per_bundle ?? 0), 0);
  const totalWeight = manifest.reduce((sum, row) => sum + (row.bundle?.weight_kg ?? 0), 0);
  const scanPct = Math.min(100, Math.round((manifest.length / trip.capacity) * 100));

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <Link href="/dispatch" style={{ color: '#475569', fontSize: '13px', textDecoration: 'none' }}>
              Trips
            </Link>
            <span style={{ color: '#1e2d45' }}>/</span>
            <span style={{ color: '#f59e0b', fontSize: '13px' }}>Trip Detail</span>
          </div>
          <h1 className="page-title">{trip.vehicle_no}</h1>
          <p className="page-subtitle">{trip.driver_name} — {trip.destination}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span className={`badge badge-${trip.status.toLowerCase()}`} style={{ fontSize: '13px', padding: '5px 14px' }}>
            {trip.status}
          </span>
          {trip.status === 'OPEN' && manifest.length > 0 && (
            <button className="btn-danger" onClick={() => setShowConfirmClose(true)} style={{ fontSize: '14px', padding: '10px 18px' }}>
              Close Trip
            </button>
          )}
        </div>
      </div>

      {/* Confirm Close Modal */}
      {showConfirmClose && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div className="card fade-in" style={{ maxWidth: '420px', width: '100%', textAlign: 'center' }}>
            <div style={{ fontWeight: '700', fontSize: '18px', marginBottom: '8px', color: '#f1f5f9' }}>Close Trip?</div>
            <div style={{ color: '#94a3b8', marginBottom: '24px', fontSize: '14px' }}>
              This will mark all {manifest.length} loaded bundles as <strong style={{ color: '#10b981' }}>DISPATCHED</strong>.
              This action cannot be undone.
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button className="btn-primary" onClick={handleCloseTrip}>Yes, Close Trip</button>
              <button className="btn-secondary" onClick={() => setShowConfirmClose(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' }}>
        {[
          { label: 'Scanned', value: manifest.length, color: '#f59e0b' },
          { label: 'Capacity', value: trip.capacity, color: '#3b82f6' },
          { label: 'Total Pcs', value: totalPcs, color: '#8b5cf6' },
          { label: 'Total Weight', value: `${totalWeight.toFixed(1)} kg`, color: '#10b981' },
        ].map((s) => (
          <div key={s.label} className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{ fontSize: '28px', fontWeight: '800', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '11px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="card" style={{ marginBottom: '28px', padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
          <span style={{ color: '#94a3b8' }}>Loading progress</span>
          <span style={{ fontWeight: '700', color: '#f59e0b' }}>{manifest.length} / {trip.capacity} bundles ({scanPct}%)</span>
        </div>
        <div style={{ height: '8px', background: '#1e2d45', borderRadius: '4px', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${scanPct}%`,
              background: scanPct >= 100 ? '#10b981' : 'linear-gradient(90deg, #f59e0b, #fbbf24)',
              borderRadius: '4px',
              transition: 'width 0.4s ease',
            }}
          />
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Scanner Panel */}
        {trip.status === 'OPEN' && (
          <div className="card">
            <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '20px', color: '#f1f5f9' }}>
              Scan Bundle
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label>Operator Name</label>
              <input
                type="text"
                className="input"
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
              />
            </div>

            <form onSubmit={handleScan}>
              <label>Bundle ID (scan or type)</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  ref={scanInputRef}
                  type="text"
                  className="input"
                  placeholder="Scan barcode or type Bundle ID..."
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  autoFocus
                  style={{ fontFamily: 'monospace' }}
                />
                <button type="submit" className="btn-primary" style={{ whiteSpace: 'nowrap' }}>
                  Scan
                </button>
              </div>
            </form>

            {/* Last scan result */}
            {lastResult && (
              <div
                className={`fade-in ${
                  lastResult.type === 'success'
                    ? 'alert-success'
                    : lastResult.type === 'duplicate'
                    ? 'alert-warning'
                    : 'alert-error'
                }`}
                style={{ marginTop: '16px', fontSize: '13px', lineHeight: '1.5' }}
              >
                <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '4px' }}>
                  {lastResult.type === 'success' ? 'Loaded'
                    : lastResult.type === 'duplicate' ? 'Duplicate Scan (Warning)'
                    : lastResult.type === 'wrong_trip' ? 'Wrong Trip (Block)'
                    : lastResult.type === 'already_dispatched' ? 'Already Dispatched'
                    : 'Error'}
                </div>
                {lastResult.message}
                {lastResult.bundle && (
                  <div style={{ marginTop: '6px', opacity: 0.8, fontSize: '12px' }}>
                    {lastResult.bundle.item_name} | {lastResult.bundle.pcs_per_bundle} pcs | {lastResult.bundle.colour}
                  </div>
                )}
              </div>
            )}

            {/* Quick scan from stock */}
            {stockBundles.length > 0 && (
              <div style={{ marginTop: '24px' }}>
                <hr className="sep" style={{ margin: '0 0 16px' }} />
                <div style={{ fontSize: '12px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>
                  Quick Scan — Pick from stock (Demo)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '200px', overflow: 'auto' }}>
                  {stockBundles.slice(0, 8).map((b) => (
                    <button
                      key={b.id}
                      className="btn-secondary"
                      onClick={() => handleQuickScan(b.id)}
                      style={{ justifyContent: 'flex-start', fontSize: '12px', textAlign: 'left' }}
                    >
                      <span className="mono" style={{ color: '#f59e0b' }}>{b.id}</span>
                      <span style={{ color: '#94a3b8', marginLeft: '6px' }}>— {b.item_name} ({b.pcs_per_bundle} pcs)</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Manifest */}
        <div className="card" style={{ gridColumn: trip.status === 'OPEN' ? 'auto' : '1 / -1' }}>
          <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '16px', color: '#f1f5f9' }}>
            Trip Manifest ({manifest.length} bundles)
          </div>

          {manifest.length === 0 ? (
            <div style={{ color: '#475569', textAlign: 'center', padding: '40px 0', fontSize: '14px' }}>
              No bundles scanned yet. Use the scanner to add bundles.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Bundle ID</th>
                    <th>Item</th>
                    <th>Pcs</th>
                    <th>Colour</th>
                    <th>Weight</th>
                    <th>Scanned At</th>
                    {trip.status === 'OPEN' && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {manifest.map((row) => (
                    <tr key={row.id}>
                      <td><span className="mono" style={{ color: '#f59e0b', fontSize: '11px' }}>{row.bundle_id}</span></td>
                      <td style={{ fontWeight: '500' }}>{row.bundle?.item_name}</td>
                      <td>{row.bundle?.pcs_per_bundle}</td>
                      <td>{row.bundle?.colour}</td>
                      <td>{row.bundle?.weight_kg} kg</td>
                      <td style={{ color: '#475569', fontSize: '12px' }}>{new Date(row.scanned_at).toLocaleTimeString()}</td>
                      {trip.status === 'OPEN' && (
                        <td style={{ textAlign: 'right' }}>
                          <button className="btn-danger" onClick={() => handleCancel(row.id)}>
                            Remove
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
