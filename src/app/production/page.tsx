'use client';
import { useState, useRef, useEffect } from 'react';
import { createBundle } from '@/lib/store';
import { Bundle } from '@/lib/types';

export default function ProductionPage() {
  const [form, setForm] = useState({
    item_name: 'Shoppers Big',
    pcs_per_bundle: 48,
    colour: 'Mix',
    packager_name: '',
    weight_kg: 5.0,
  });
  const [createdBundle, setCreatedBundle] = useState<Bundle | null>(null);
  const [success, setSuccess] = useState(false);
  const barcodeRef = useRef<SVGSVGElement>(null);
  const qrRef = useRef<HTMLCanvasElement>(null);

  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (!document.getElementById('jsbarcode-script')) {
      const script = document.createElement('script');
      script.id = 'jsbarcode-script';
      script.src = 'https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js';
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (createdBundle && barcodeRef.current) {
      setTimeout(() => {
        try {
          // @ts-expect-error JsBarcode is a global loaded via CDN script tag
          if (typeof JsBarcode !== 'undefined') {
            // @ts-expect-error JsBarcode is a global loaded via CDN script tag
            JsBarcode(barcodeRef.current, createdBundle.id, {
              format: 'CODE128',
              width: 1.2,
              height: 50,
              displayValue: false, // Custom styled below the SVG to prevent crowding
              background: '#ffffff',
              lineColor: '#000000',
              margin: 0,
            });

            // Adjust SVG attributes to make it responsive
            if (barcodeRef.current) {
              const w = barcodeRef.current.getAttribute('width');
              const h = barcodeRef.current.getAttribute('height');
              if (w && h) {
                barcodeRef.current.setAttribute('viewBox', `0 0 ${w} ${h}`);
                barcodeRef.current.removeAttribute('width');
                barcodeRef.current.removeAttribute('height');
              }
            }
          }
        } catch (e) {
          console.error(e);
        }
      }, 300);

      if (qrRef.current) {
        import('qrcode').then((QRCode) => {
          QRCode.toCanvas(qrRef.current!, createdBundle.id, {
            width: 90,
            margin: 1,
            color: { dark: '#000000', light: '#ffffff' },
          });
        });
      }
    }
  }, [createdBundle]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const bundle = createBundle({ ...form, production_date: today });
    setCreatedBundle(bundle);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  }

  function handleNew() {
    setCreatedBundle(null);
    setForm({ ...form, packager_name: '' });
  }

  const itemOptions = ['Shoppers Big', 'Shoppers Small', 'Carry Bag Premium', 'D-Cut Bag', 'Loop Handle Bag'];
  const colourOptions = ['Mix', 'Red', 'Blue', 'Green', 'White', 'Yellow', 'Black'];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Production — Generate Label</h1>
          <p className="page-subtitle">Fill in bundle details to generate a unique barcode label</p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Form */}
        <div className="card">
          <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '24px', color: '#f1f5f9' }}>
            Bundle Details
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div>
                <label>Item Name *</label>
                <select
                  className="input"
                  value={form.item_name}
                  onChange={(e) => setForm({ ...form, item_name: e.target.value })}
                  required
                >
                  {itemOptions.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>

              <div className="grid-2">
                <div>
                  <label>Pcs / Bundle *</label>
                  <input
                    type="number"
                    className="input"
                    value={form.pcs_per_bundle}
                    onChange={(e) => setForm({ ...form, pcs_per_bundle: +e.target.value })}
                    min={1}
                    required
                  />
                </div>
                <div>
                  <label>Colour *</label>
                  <select
                    className="input"
                    value={form.colour}
                    onChange={(e) => setForm({ ...form, colour: e.target.value })}
                    required
                  >
                    {colourOptions.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid-2">
                <div>
                  <label>Packager Name *</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Ramesh"
                    value={form.packager_name}
                    onChange={(e) => setForm({ ...form, packager_name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label>Weight (kg) *</label>
                  <input
                    type="number"
                    step="0.1"
                    className="input"
                    value={form.weight_kg}
                    onChange={(e) => setForm({ ...form, weight_kg: +e.target.value })}
                    min={0.1}
                    required
                  />
                </div>
              </div>

              <div>
                <label>Production Date (Auto)</label>
                <input type="text" className="input" value={today} disabled style={{ opacity: 0.6 }} />
              </div>

              <div
                style={{
                  background: '#0d1420',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  border: '1px dashed #1e2d45',
                  fontSize: '12px',
                  color: '#475569',
                }}
              >
                Bundle ID will be auto-generated as a UUID (e.g. e3e5b3b3-8c46-4bdf-87fb-23d9bcf91444)
              </div>

              {success && (
                <div className="alert-success fade-in">
                  Bundle created and label ready for printing!
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  Generate Label
                </button>
                {createdBundle && (
                  <button type="button" className="btn-secondary" onClick={handleNew}>
                    + New
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Label Preview */}
        <div className="card">
          <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '20px', color: '#f1f5f9' }}>
            Label Preview (100mm × 60mm)
          </div>

          {!createdBundle ? (
            <div
              style={{
                border: '2px dashed #1e2d45',
                borderRadius: '10px',
                height: '280px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#334155',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <rect x="4" y="10" width="32" height="22" rx="2" stroke="#334155" strokeWidth="2"/>
                <path d="M4 16h32M12 10V7M28 10V7" stroke="#334155" strokeWidth="2" strokeLinecap="round"/>
                <rect x="10" y="20" width="6" height="8" rx="1" stroke="#334155" strokeWidth="1.5"/>
                <path d="M20 21h8M20 25h6" stroke="#334155" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <div style={{ fontSize: '14px' }}>Fill the form and click Generate Label</div>
            </div>
          ) : (
            <>
              {/* Thermal Label — exact client format */}
              <div
                id="print-label"
                style={{
                  background: '#ffffff',
                  color: '#000000',
                  borderRadius: '6px',
                  padding: '10px 14px',
                  fontFamily: 'Arial, sans-serif',
                  width: '100%',
                  maxWidth: '400px',
                  margin: '0 auto',
                  border: '2px solid #333',
                }}
              >
                {/* Top row: Company info (left) + QR (right) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <div style={{ fontWeight: '900', fontSize: '13px', letterSpacing: '0.3px', lineHeight: '1.4' }}>
                      Shree Ji International Industries
                    </div>
                    <div style={{ fontSize: '11px', color: '#333', marginTop: '1px', lineHeight: '1.4' }}>
                      UPSIDC Kursi Road Barabanki
                    </div>
                  </div>
                  <canvas ref={qrRef} style={{ width: '68px', height: '68px', flexShrink: 0, marginLeft: '10px' }} />
                </div>

                {/* CODE128 Barcode — full width */}
                <div style={{ borderTop: '1px solid #ccc', borderBottom: '1px solid #ccc', padding: '6px 0', marginBottom: '8px' }}>
                  <svg ref={barcodeRef} style={{ width: '100%', height: 'auto', display: 'block' }} />
                  <div style={{ textAlign: 'center', fontFamily: 'monospace', fontSize: '8px', color: '#444', marginTop: '2px' }}>
                    {createdBundle.id}
                  </div>
                </div>

                {/* Data fields */}
                <div style={{ fontSize: '11px', lineHeight: '1.75', color: '#000' }}>
                  <div><strong>Item Name:-</strong>{createdBundle.item_name}</div>
                  <div><strong>Pcs In Bundle:-</strong>{createdBundle.pcs_per_bundle} pcs</div>
                  <div><strong>Colour:-</strong>{createdBundle.colour}</div>
                  <div><strong>Packager Name:-</strong>{createdBundle.packager_name || '............'}</div>
                  <div><strong>Date:-</strong>{createdBundle.production_date}</div>
                  <div><strong>Wieght:-</strong>{createdBundle.weight_kg} kg</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button className="btn-primary" onClick={() => window.print()} style={{ flex: 1 }}>
                  Print Label
                </button>
                <button className="btn-secondary" onClick={handleNew}>
                  + New Bundle
                </button>
              </div>

              <div style={{ marginTop: '12px', padding: '10px 12px', background: '#0d1420', borderRadius: '6px', border: '1px solid #1e2d45' }}>
                <div style={{ fontSize: '11px', color: '#475569', marginBottom: '4px' }}>Bundle ID</div>
                <div className="mono" style={{ color: '#f59e0b', fontSize: '13px', fontWeight: '700' }}>{createdBundle.id}</div>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #print-label, #print-label * { visibility: visible !important; }
          #print-label {
            position: fixed !important;
            top: 0 !important; left: 0 !important;
            width: 100mm !important;
            max-width: 100mm !important;
            border: none !important;
          }
        }
      `}</style>
    </div>
  );
}
