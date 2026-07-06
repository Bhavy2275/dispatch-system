'use client';
import { useEffect, useState } from 'react';
import { getStats, getAllBundles, getAllTrips, seedDemoData } from '@/lib/store';
import { Bundle, Trip } from '@/lib/types';
import Link from 'next/link';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

export default function DashboardPage() {
  const [stats, setStats] = useState({ total: 0, stock: 0, loaded: 0, dispatched: 0, received: 0 });
  const [recentBundles, setRecentBundles] = useState<Bundle[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [chartData, setChartData] = useState<{ date: string; stock: number; dispatched: number }[]>([]);

  useEffect(() => {
    seedDemoData();
    refresh();
  }, []);

  function refresh() {
    setStats(getStats());
    const bundles = getAllBundles();
    setRecentBundles(bundles.slice(0, 5));
    setTrips(getAllTrips().slice(0, 4));

    const map: Record<string, { stock: number; dispatched: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      map[key] = { stock: 0, dispatched: 0 };
    }
    bundles.forEach((b) => {
      const key = b.production_date;
      if (map[key]) {
        if (b.status === 'DISPATCHED') map[key].dispatched++;
        else map[key].stock++;
      }
    });
    setChartData(
      Object.entries(map).map(([date, vals]) => ({
        date: date.slice(5),
        ...vals,
      }))
    );
  }

  const statCards = [
    { label: 'Total Produced', value: stats.total, color: '#8b5cf6' },
    { label: 'In Stock', value: stats.stock, color: '#3b82f6' },
    { label: 'Loaded (In Transit)', value: stats.loaded, color: '#f59e0b' },
    { label: 'Dispatched', value: stats.dispatched, color: '#10b981' },
    { label: 'Received', value: stats.received, color: '#06b6d4' },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Production Overview</h1>
          <p className="page-subtitle">Shree Ji International Industries — Real-time inventory & dispatch tracking</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link href="/production">
            <button className="btn-primary">+ New Bundle</button>
          </Link>
          <Link href="/dispatch">
            <button className="btn-secondary">Dispatch</button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '20px', marginBottom: '28px' }}>
        {statCards.map((s) => (
          <div key={s.label} className="stat-card">
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: s.color }} />
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Chart + Trips */}
      <div className="grid-2" style={{ marginBottom: '28px' }}>
        <div className="card">
          <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '20px', color: '#f1f5f9' }}>
            Production vs Dispatch — Last 7 Days
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
              <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#111827', border: '1px solid #1e2d45', borderRadius: '8px', color: '#f1f5f9' }}
              />
              <Legend />
              <Bar dataKey="stock" name="In Stock" fill="#3b82f6" radius={[3, 3, 0, 0]} />
              <Bar dataKey="dispatched" name="Dispatched" fill="#10b981" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{ fontWeight: '700', fontSize: '15px', color: '#f1f5f9' }}>Active Trips</div>
            <Link href="/dispatch">
              <button className="btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>View All</button>
            </Link>
          </div>
          {trips.length === 0 ? (
            <div style={{ color: '#475569', fontSize: '14px', textAlign: 'center', padding: '30px 0' }}>
              No trips yet. <Link href="/dispatch" style={{ color: '#f59e0b' }}>Create one</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {trips.map((trip) => (
                <Link key={trip.id} href={`/dispatch/${trip.id}`}>
                  <div
                    style={{
                      background: '#0d1420',
                      border: '1px solid #1e2d45',
                      borderRadius: '8px',
                      padding: '12px 14px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      transition: 'border-color 0.2s',
                      textDecoration: 'none',
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.borderColor = '#2a3f5f')}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.borderColor = '#1e2d45')}
                  >
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '13px', color: '#f1f5f9' }}>{trip.vehicle_no}</div>
                      <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                        {trip.destination}
                      </div>
                    </div>
                    <span className={`badge badge-${trip.status.toLowerCase()}`}>{trip.status}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Bundles */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ fontWeight: '700', fontSize: '15px', color: '#f1f5f9' }}>Recently Produced</div>
          <Link href="/inventory">
            <button className="btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>View All</button>
          </Link>
        </div>
        <table>
          <thead>
            <tr>
              <th>Bundle ID</th>
              <th>Item</th>
              <th>Pcs</th>
              <th>Colour</th>
              <th>Packager</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recentBundles.map((b) => (
              <tr key={b.id}>
                <td><span className="mono" style={{ color: '#f59e0b' }}>{b.id}</span></td>
                <td style={{ fontWeight: '500' }}>{b.item_name}</td>
                <td>{b.pcs_per_bundle}</td>
                <td>{b.colour}</td>
                <td>{b.packager_name}</td>
                <td style={{ color: '#475569' }}>{b.production_date}</td>
                <td style={{ textAlign: 'left' }}>
                  <span className={`badge badge-${b.status.toLowerCase()}`}>{b.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
