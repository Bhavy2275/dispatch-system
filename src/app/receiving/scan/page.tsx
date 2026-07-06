'use client';
import { useEffect, useState, useRef } from 'react';
import { receiveBundle, getAllBundles } from '@/lib/store';
import { Bundle, ScanResult } from '@/lib/types';
import Link from 'next/link';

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

export default function ReceivingScanPage() {
  const [operator, setOperator] = useState('Receiving Operator');
  const [branch, setBranch] = useState('Lucknow Branch');
  const [scanInput, setScanInput] = useState('');
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [dispatchedBundles, setDispatchedBundles] = useState<Bundle[]>([]);
  const [sessionScans, setSessionScans] = useState<Bundle[]>([]);
  const scanInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    refresh();
  }, []);

  function refresh() {
    const all = getAllBundles();
    setDispatchedBundles(all.filter((b) => b.status === 'DISPATCHED'));
  }

  function handleScan(e: React.FormEvent) {
    e.preventDefault();
    if (!scanInput.trim()) return;
    executeScan(scanInput.trim());
    setScanInput('');
  }

  function executeScan(bundleId: string) {
    const result = receiveBundle(bundleId, operator, branch);
    setLastResult(result);
    refresh();
    scanInputRef.current?.focus();

    if (result.success) {
      if (result.bundle) {
        // Prepend to session scans if not already in session scans (or update it)
        setSessionScans((prev) => {
          const filtered = prev.filter((b) => b.id !== result.bundle!.id);
          return [result.bundle!, ...filtered];
        });
      }

      if (result.type === 'warning') {
        playSound('warning');
      } else {
        playSound('success');
      }
    } else {
      playSound('error');
    }
  }

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <Link href="/receiving" style={{ color: '#475569', fontSize: '13px', textDecoration: 'none' }}>
              Receiving Dashboard
            </Link>
            <span style={{ color: '#1e2d45' }}>/</span>
            <span style={{ color: '#06b6d4', fontSize: '13px' }}>Scanner</span>
          </div>
          <h1 className="page-title">Register Package Arrival</h1>
          <p className="page-subtitle">Scan bundle barcodes or enter their codes manually to check them in</p>
        </div>
        <div>
          <Link href="/receiving">
            <button className="btn-secondary">
              ← Dashboard
            </button>
          </Link>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Scanner Panel */}
        <div className="card">
          <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '20px', color: '#f1f5f9' }}>
            Barcode / Code Registry
          </div>

          <div className="grid-2" style={{ gap: '12px', marginBottom: '16px' }}>
            <div>
              <label>Branch Name (Free-form)</label>
              <input
                type="text"
                className="input"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="Enter branch name..."
              />
            </div>
            <div>
              <label>Receiver Operator Name</label>
              <input
                type="text"
                className="input"
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                placeholder="Receiver name..."
              />
            </div>
          </div>

          <form onSubmit={handleScan}>
            <label>Scan Barcode or Enter Unique Code</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                ref={scanInputRef}
                type="text"
                className="input"
                placeholder="Scan or type package code..."
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                autoFocus
                style={{ fontFamily: 'monospace' }}
              />
              <button type="submit" className="btn-primary" style={{ whiteSpace: 'nowrap' }}>
                Register
              </button>
            </div>
          </form>

          {/* Last Scan Result Alert */}
          {lastResult && (
            <div
              className="fade-in"
              style={{
                marginTop: '16px',
                fontSize: '13px',
                lineHeight: '1.5',
                padding: '14px',
                borderRadius: '8px',
                background:
                  lastResult.type === 'success'
                    ? 'rgba(16, 185, 129, 0.12)'
                    : lastResult.type === 'error'
                    ? 'rgba(239, 68, 68, 0.12)'
                    : 'rgba(245, 158, 11, 0.12)',
                border: `1px solid ${
                  lastResult.type === 'success'
                    ? 'rgba(16, 185, 129, 0.3)'
                    : lastResult.type === 'error'
                    ? 'rgba(239, 68, 68, 0.3)'
                    : 'rgba(245, 158, 11, 0.3)'
                }`,
                color:
                  lastResult.type === 'success'
                    ? '#10b981'
                    : lastResult.type === 'error'
                    ? '#ef4444'
                    : '#f59e0b',
              }}
            >
              <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '4px' }}>
                {lastResult.type === 'success'
                  ? 'Successfully Received'
                  : lastResult.type === 'warning'
                  ? 'Warning (Received)'
                  : lastResult.type === 'duplicate'
                  ? 'Duplicate Scan (Already Received)'
                  : 'Error'}
              </div>
              {lastResult.message}
              {lastResult.bundle && (
                <div style={{ marginTop: '6px', opacity: 0.8, fontSize: '12px' }}>
                  {lastResult.bundle.item_name} | {lastResult.bundle.pcs_per_bundle} pcs | {lastResult.bundle.colour} | Weight: {lastResult.bundle.weight_kg} kg
                </div>
              )}
            </div>
          )}

          {/* Quick Scan Dispatched Items (Demo Helper) */}
          {dispatchedBundles.length > 0 && (
            <div style={{ marginTop: '24px' }}>
              <hr style={{ margin: '0 0 16px', border: 'none', borderBottom: '1px solid #1e2d45' }} />
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>
                Dispatched Packages (Ready to Receive — Demo helper)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflow: 'auto' }}>
                {dispatchedBundles.map((b) => (
                  <button
                    key={b.id}
                    className="btn-secondary"
                    onClick={() => executeScan(b.id)}
                    style={{ justifyContent: 'flex-start', fontSize: '12px', textAlign: 'left', padding: '8px 12px' }}
                  >
                    <span className="mono" style={{ color: '#f59e0b' }}>{b.id.slice(-8).toUpperCase()}</span>
                    <span style={{ color: '#94a3b8', marginLeft: '6px' }}>— {b.item_name} ({b.pcs_per_bundle} pcs)</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Current Session Log */}
        <div className="card">
          <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '16px', color: '#f1f5f9' }}>
            Current Session Scans ({sessionScans.length})
          </div>

          {sessionScans.length === 0 ? (
            <div style={{ color: '#475569', textAlign: 'center', padding: '40px 0', fontSize: '14px' }}>
              No bundles scanned in this session yet. Ready for scans.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Package ID</th>
                    <th>Item</th>
                    <th>Pcs</th>
                    <th>Branch</th>
                    <th>Scanned By</th>
                    <th>Scanned At</th>
                  </tr>
                </thead>
                <tbody>
                  {sessionScans.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <span className="mono" style={{ color: '#f59e0b', fontSize: '12px' }}>
                          {b.id.slice(-8).toUpperCase()}
                        </span>
                      </td>
                      <td style={{ fontWeight: '500' }}>{b.item_name}</td>
                      <td>{b.pcs_per_bundle}</td>
                      <td style={{ color: '#38bdf8' }}>{b.received_branch}</td>
                      <td>{b.received_by}</td>
                      <td style={{ color: '#475569', fontSize: '12px' }}>
                        {b.received_at ? new Date(b.received_at).toLocaleTimeString() : 'N/A'}
                      </td>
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
