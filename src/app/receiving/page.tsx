'use client';
import { useEffect, useState } from 'react';
import { getAllBundles, getAllTrips, getTripManifest } from '@/lib/store';
import { Bundle, Trip } from '@/lib/types';
import Link from 'next/link';

interface IncomingTripInfo {
  trip: Trip;
  totalBundlesCount: number;
  pendingBundlesCount: number;
}

export default function ReceivingDashboard() {
  const [allBundles, setAllBundles] = useState<Bundle[]>([]);
  const [incomingTrips, setIncomingTrips] = useState<IncomingTripInfo[]>([]);

  useEffect(() => {
    refresh();
  }, []);

  function refresh() {
    const bundles = getAllBundles();
    setAllBundles(bundles);

    const trips = getAllTrips();
    const incoming: IncomingTripInfo[] = [];

    // Filter trips that are CLOSED (Dispatched/In Transit) and check for pending bundles
    trips.forEach((trip) => {
      if (trip.status === 'CLOSED') {
        const manifest = getTripManifest(trip.id);
        const totalCount = manifest.length;
        const pendingCount = manifest.filter(row => row.bundle && row.bundle.status === 'DISPATCHED').length;

        // If there are bundles on this trip, and at least some of them are still in-transit (not received yet)
        if (totalCount > 0 && pendingCount > 0) {
          incoming.push({
            trip,
            totalBundlesCount: totalCount,
            pendingBundlesCount: pendingCount
          });
        }
      }
    });

    setIncomingTrips(incoming);
  }

  const receivedBundles = allBundles.filter((b) => b.status === 'RECEIVED');
  const dispatchedBundles = allBundles.filter((b) => b.status === 'DISPATCHED');

  // Received today filter
  const todayStr = new Date().toISOString().slice(0, 10);
  const receivedToday = receivedBundles.filter(
    (b) => b.received_at && b.received_at.startsWith(todayStr)
  );

  const stats = [
    { label: 'Received Today', value: receivedToday.length, color: '#06b6d4' },
    { label: 'Total Received', value: receivedBundles.length, color: '#10b981' },
    { label: 'In Transit (Pending)', value: dispatchedBundles.length, color: '#f59e0b' },
    { label: 'Incoming Active Trips', value: incomingTrips.length, color: '#3b82f6' },
  ];

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Receiving Branch Dashboard</h1>
          <p className="page-subtitle">Track incoming shipments, view receiving logs, and check transit statistics</p>
        </div>
        <div>
          <Link href="/receiving/scan">
            <button className="btn-primary">
              <span style={{ fontSize: '16px' }}>📥</span> Register Arrivals
            </button>
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' }}>
        {stats.map((s) => (
          <div key={s.label} className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{ fontSize: '28px', fontWeight: '800', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '11px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '4px' }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'start', marginBottom: '28px' }}>
        {/* Incoming Trips */}
        <div className="card">
          <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '16px', color: '#f1f5f9' }}>
            Incoming Shipments in Transit ({incomingTrips.length})
          </div>

          {incomingTrips.length === 0 ? (
            <div style={{ color: '#475569', textAlign: 'center', padding: '40px 0', fontSize: '14px' }}>
              No active incoming trips in transit. All dispatched shipments have been received.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {incomingTrips.map(({ trip, totalBundlesCount, pendingBundlesCount }) => (
                <div
                  key={trip.id}
                  style={{
                    background: '#0d1420',
                    border: '1px solid #1e2d45',
                    borderRadius: '8px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '14px', color: '#f1f5f9' }}>{trip.vehicle_no}</div>
                      <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                        Driver: {trip.driver_name} | Destination: {trip.destination}
                      </div>
                    </div>
                    <span className="badge badge-loaded" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)' }}>
                      In Transit
                    </span>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}>
                      <span style={{ color: '#94a3b8' }}>Receiving Progress</span>
                      <span style={{ fontWeight: '700', color: '#06b6d4' }}>
                        {totalBundlesCount - pendingBundlesCount} / {totalBundlesCount} bundles received
                      </span>
                    </div>
                    <div style={{ height: '6px', background: '#1e2d45', borderRadius: '3px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${((totalBundlesCount - pendingBundlesCount) / totalBundlesCount) * 100}%`,
                          background: 'linear-gradient(90deg, #06b6d4, #10b981)',
                          borderRadius: '3px',
                          transition: 'width 0.4s ease',
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Link & Instructions */}
        <div className="card">
          <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '16px', color: '#f1f5f9' }}>
            Branch Receiving Instructions
          </div>
          <div style={{ color: '#94a3b8', fontSize: '13px', lineHeight: '1.6', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p>
              This dashboard is configured for the **Receiving Branch** operations. As shipments arrive from the production facility, use the barcode scanner to check in each package bundle.
            </p>
            <p style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '16px' }}>1️⃣</span> 
              <span>Check the <strong>Incoming Shipments</strong> list above to see what vehicles are currently in transit to your branch.</span>
            </p>
            <p style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '16px' }}>2️⃣</span> 
              <span>Click the <strong>Register Arrivals</strong> button to open the scanning panel.</span>
            </p>
            <p style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '16px' }}>3️⃣</span> 
              <span>Ensure your <strong>Branch Name</strong> and <strong>Operator Name</strong> are correct on the scanning page before you scan barcodes.</span>
            </p>
            <div style={{ marginTop: '8px' }}>
              <Link href="/receiving/scan" style={{ textDecoration: 'none' }}>
                <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                  Open Scanning Utility
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Received Log */}
      <div className="card">
        <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '16px', color: '#f1f5f9' }}>
          Recently Received Packages (Showing last 10)
        </div>

        {receivedBundles.length === 0 ? (
          <div style={{ color: '#475569', textAlign: 'center', padding: '40px 0', fontSize: '14px' }}>
            No packages received yet at any branch.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Package ID</th>
                  <th>Item Name</th>
                  <th>Pieces</th>
                  <th>Colour</th>
                  <th>Weight</th>
                  <th>Received At Branch</th>
                  <th>Receiver Operator</th>
                  <th>Received Time</th>
                </tr>
              </thead>
              <tbody>
                {[...receivedBundles]
                  .sort((a, b) => new Date(b.received_at!).getTime() - new Date(a.received_at!).getTime())
                  .slice(0, 10)
                  .map((b) => (
                    <tr key={b.id}>
                      <td>
                        <span className="mono" style={{ color: '#f59e0b', fontSize: '12px' }}>
                          {b.id.slice(-8).toUpperCase()}
                        </span>
                      </td>
                      <td style={{ fontWeight: '500' }}>{b.item_name}</td>
                      <td>{b.pcs_per_bundle}</td>
                      <td>{b.colour}</td>
                      <td>{b.weight_kg} kg</td>
                      <td style={{ color: '#38bdf8' }}>{b.received_branch}</td>
                      <td>{b.received_by}</td>
                      <td style={{ color: '#475569', fontSize: '12px' }}>
                        {b.received_at ? new Date(b.received_at).toLocaleString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
