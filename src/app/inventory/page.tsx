'use client';
import { useEffect, useState } from 'react';
import { getAllBundles } from '@/lib/store';
import { Bundle } from '@/lib/types';

export default function InventoryPage() {
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [filtered, setFiltered] = useState<Bundle[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [itemFilter, setItemFilter] = useState<string>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    const all = getAllBundles();
    setBundles(all);
    setFiltered(all);
  }, []);

  useEffect(() => {
    let result = [...bundles];
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (b) =>
          b.id.toLowerCase().includes(q) ||
          b.item_name.toLowerCase().includes(q) ||
          b.packager_name.toLowerCase().includes(q) ||
          b.colour.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'ALL') result = result.filter((b) => b.status === statusFilter);
    if (itemFilter !== 'ALL') result = result.filter((b) => b.item_name === itemFilter);
    if (dateFrom) result = result.filter((b) => b.production_date >= dateFrom);
    if (dateTo) result = result.filter((b) => b.production_date <= dateTo);
    setFiltered(result);
  }, [search, statusFilter, itemFilter, dateFrom, dateTo, bundles]);

  const uniqueItems = Array.from(new Set(bundles.map((b) => b.item_name)));

  const statusColors: Record<string, string> = {
    STOCK: '#3b82f6',
    LOADED: '#f59e0b',
    DISPATCHED: '#10b981',
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory</h1>
          <p className="page-subtitle">Search and filter all produced bundles</p>
        </div>
        <div style={{ fontSize: '14px', color: '#94a3b8' }}>
          Showing <strong style={{ color: '#f1f5f9' }}>{filtered.length}</strong> of {bundles.length} bundles
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '14px', alignItems: 'end' }}>
          <div>
            <label>Search (ID / Item / Packager)</label>
            <input
              type="text"
              className="input"
              placeholder="Type Bundle ID or search term..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div>
            <label>Status</label>
            <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">All Statuses</option>
              <option value="STOCK">In Stock</option>
              <option value="LOADED">Loaded</option>
              <option value="DISPATCHED">Dispatched</option>
            </select>
          </div>
          <div>
            <label>Item Name</label>
            <select className="input" value={itemFilter} onChange={(e) => setItemFilter(e.target.value)}>
              <option value="ALL">All Items</option>
              {uniqueItems.map((i) => <option key={i}>{i}</option>)}
            </select>
          </div>
          <div>
            <label>Date From</label>
            <input type="date" className="input" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div>
            <label>Date To</label>
            <input type="date" className="input" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#475569', padding: '60px 0', fontSize: '14px' }}>
            No bundles match your filters.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Bundle ID</th>
                  <th>Item Name</th>
                  <th>Pcs/Bundle</th>
                  <th>Colour</th>
                  <th>Packager</th>
                  <th>Weight</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, i) => (
                  <tr key={b.id}>
                    <td style={{ color: '#475569' }}>{i + 1}</td>
                    <td>
                      <span className="mono" style={{ color: '#f59e0b', fontSize: '11px' }}>{b.id}</span>
                    </td>
                    <td style={{ fontWeight: '600' }}>{b.item_name}</td>
                    <td>{b.pcs_per_bundle}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div
                          style={{
                            width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0,
                            background: b.colour === 'Mix' ? 'linear-gradient(135deg, red, blue, green)' :
                              b.colour === 'Red' ? '#ef4444' :
                              b.colour === 'Blue' ? '#3b82f6' :
                              b.colour === 'Green' ? '#10b981' :
                              b.colour === 'White' ? '#f1f5f9' : '#6b7280',
                          }}
                        />
                        {b.colour}
                      </div>
                    </td>
                    <td style={{ color: '#94a3b8' }}>{b.packager_name}</td>
                    <td style={{ color: '#94a3b8' }}>{b.weight_kg} kg</td>
                    <td style={{ color: '#475569', fontSize: '12px' }}>{b.production_date}</td>
                    <td style={{ textAlign: 'left' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          fontSize: '11px',
                          fontWeight: '700',
                          padding: '3px 10px',
                          borderRadius: '20px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          background: `${statusColors[b.status]}22`,
                          color: statusColors[b.status],
                          border: `1px solid ${statusColors[b.status]}44`,
                        }}
                      >
                        {b.status}
                      </span>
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
