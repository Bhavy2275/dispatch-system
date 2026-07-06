'use client';
import { useEffect, useState } from 'react';
import { getAllBundles, getAllTrips, getStats, getTripManifest } from '@/lib/store';
import { Bundle, Trip } from '@/lib/types';

export default function ReportsPage() {
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [stats, setStats] = useState({ total: 0, stock: 0, loaded: 0, dispatched: 0, received: 0 });
  const [exportDone, setExportDone] = useState(false);

  useEffect(() => {
    setBundles(getAllBundles());
    setTrips(getAllTrips());
    setStats(getStats());
  }, []);

  function exportCSV() {
    const headers = ['Bundle ID', 'Item Name', 'Pcs/Bundle', 'Colour', 'Packager', 'Weight (kg)', 'Production Date', 'Status'];
    const rows = bundles.map((b) => [
      b.id, b.item_name, b.pcs_per_bundle, b.colour,
      b.packager_name, b.weight_kg, b.production_date, b.status,
    ]);
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shreji_inventory_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExportDone(true);
    setTimeout(() => setExportDone(false), 3000);
  }

  function exportTripReport() {
    const lines: string[] = [];
    lines.push('SHREE JI INTERNATIONAL INDUSTRIES');
    lines.push('UPSIDC Kursi Road, Barabanki');
    lines.push(`Report Generated: ${new Date().toLocaleString()}`);
    lines.push('');
    trips.forEach((trip) => {
      const manifest = getTripManifest(trip.id);
      const totalPcs = manifest.reduce((s, r) => s + (r.bundle?.pcs_per_bundle ?? 0), 0);
      const totalWt = manifest.reduce((s, r) => s + (r.bundle?.weight_kg ?? 0), 0);
      lines.push(`--- TRIP: ${trip.vehicle_no} -> ${trip.destination} [${trip.status}] ---`);
      lines.push(`Driver: ${trip.driver_name} | Created: ${new Date(trip.created_at).toLocaleString()}`);
      lines.push(`Bundles Loaded: ${manifest.length} / Capacity: ${trip.capacity}`);
      lines.push(`Total Pcs: ${totalPcs} | Total Weight: ${totalWt.toFixed(2)} kg`);
      lines.push('');
      manifest.forEach((row, i) => {
        lines.push(`  ${i + 1}. ${row.bundle_id} | ${row.bundle?.item_name} | ${row.bundle?.pcs_per_bundle} pcs | ${row.bundle?.colour} | ${row.bundle?.weight_kg}kg`);
      });
      lines.push('');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shreji_trip_report_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports & Export</h1>
          <p className="page-subtitle">Download inventory and trip data</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '20px', marginBottom: '32px' }}>
        {[
          { label: 'Total Bundles', value: stats.total, color: '#8b5cf6' },
          { label: 'In Stock', value: stats.stock, color: '#3b82f6' },
          { label: 'Loaded', value: stats.loaded, color: '#f59e0b' },
          { label: 'Dispatched', value: stats.dispatched, color: '#10b981' },
          { label: 'Received', value: stats.received, color: '#06b6d4' },
        ].map((s) => (
          <div className="card" key={s.label} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: '800', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '11px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Inventory CSV Export */}
        <div className="card">
          <div style={{ fontWeight: '700', fontSize: '18px', marginBottom: '8px', color: '#f1f5f9' }}>
            Inventory CSV Export
          </div>
          <div style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '24px', lineHeight: '1.6' }}>
            Downloads a CSV with all {bundles.length} bundles — Bundle ID, Item, Pcs, Colour, Packager, Weight, Production Date, and Status.
          </div>
          <div style={{ background: '#0d1420', borderRadius: '8px', padding: '12px 14px', marginBottom: '20px', border: '1px solid #1e2d45', fontSize: '12px', color: '#475569' }}>
            File: <span style={{ color: '#f59e0b' }}>shreji_inventory_YYYY-MM-DD.csv</span>
            &nbsp;&nbsp;|&nbsp;&nbsp;Columns: 8 &nbsp;|&nbsp; Rows: {bundles.length}
          </div>
          {exportDone && (
            <div className="alert-success fade-in" style={{ marginBottom: '16px', fontSize: '13px' }}>
              CSV exported successfully.
            </div>
          )}
          <button className="btn-primary" onClick={exportCSV} style={{ width: '100%', justifyContent: 'center' }}>
            Download Inventory CSV
          </button>
        </div>

        {/* Trip Report Export */}
        <div className="card">
          <div style={{ fontWeight: '700', fontSize: '18px', marginBottom: '8px', color: '#f1f5f9' }}>
            Trip Manifest Report
          </div>
          <div style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '24px', lineHeight: '1.6' }}>
            Downloads a report of all {trips.length} trips — vehicle, driver, destination, and complete bundle manifest with totals.
          </div>
          <div style={{ background: '#0d1420', borderRadius: '8px', padding: '12px 14px', marginBottom: '20px', border: '1px solid #1e2d45', fontSize: '12px', color: '#475569' }}>
            File: <span style={{ color: '#f59e0b' }}>shreji_trip_report_YYYY-MM-DD.txt</span>
            &nbsp;&nbsp;|&nbsp;&nbsp;Trips: {trips.length} &nbsp;|&nbsp; Open: {trips.filter(t => t.status === 'OPEN').length}
          </div>
          <button className="btn-primary" onClick={exportTripReport} style={{ width: '100%', justifyContent: 'center' }}>
            Download Trip Report
          </button>
        </div>
      </div>

      {/* Trip Summary Table */}
      <div className="card" style={{ marginTop: '28px' }}>
        <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '16px', color: '#f1f5f9' }}>
          Trip Summary
        </div>
        {trips.length === 0 ? (
          <div style={{ color: '#475569', textAlign: 'center', padding: '40px', fontSize: '14px' }}>
            No trips created yet.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Destination</th>
                <th>Capacity</th>
                <th>Loaded</th>
                <th>Total Pcs</th>
                <th>Total Weight</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((trip) => {
                const manifest = getTripManifest(trip.id);
                const totalPcs = manifest.reduce((s, r) => s + (r.bundle?.pcs_per_bundle ?? 0), 0);
                const totalWt = manifest.reduce((s, r) => s + (r.bundle?.weight_kg ?? 0), 0);
                return (
                  <tr key={trip.id}>
                    <td style={{ fontWeight: '600' }}>{trip.vehicle_no}</td>
                    <td style={{ color: '#94a3b8' }}>{trip.driver_name}</td>
                    <td>{trip.destination}</td>
                    <td>{trip.capacity}</td>
                    <td style={{ fontWeight: '700', color: '#f59e0b' }}>{manifest.length}</td>
                    <td>{totalPcs}</td>
                    <td>{totalWt.toFixed(2)} kg</td>
                    <td style={{ textAlign: 'left' }}>
                      <span className={`badge badge-${trip.status.toLowerCase()}`}>{trip.status}</span>
                    </td>
                    <td style={{ color: '#475569', fontSize: '12px' }}>{new Date(trip.created_at).toLocaleDateString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
