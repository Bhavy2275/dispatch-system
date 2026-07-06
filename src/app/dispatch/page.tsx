'use client';
import { useEffect, useState } from 'react';
import { getAllTrips, createTrip } from '@/lib/store';
import { Trip } from '@/lib/types';
import Link from 'next/link';

export default function DispatchPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    vehicle_no: '',
    driver_name: '',
    destination: '',
    capacity: 90,
  });

  useEffect(() => {
    setTrips(getAllTrips());
  }, []);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    createTrip(form);
    setTrips(getAllTrips());
    setShowForm(false);
    setForm({ vehicle_no: '', driver_name: '', destination: '', capacity: 90 });
  }

  const openTrips = trips.filter((t) => t.status === 'OPEN');
  const closedTrips = trips.filter((t) => t.status === 'CLOSED');

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dispatch — Trips</h1>
          <p className="page-subtitle">Create trips and scan bundles into vehicles</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          + New Trip
        </button>
      </div>

      {/* Create Trip Form */}
      {showForm && (
        <div className="card fade-in" style={{ marginBottom: '28px' }}>
          <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '20px', color: '#f1f5f9' }}>
            Create New Trip
          </div>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label>Vehicle No. *</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. UP32 AB 1234"
                  value={form.vehicle_no}
                  onChange={(e) => setForm({ ...form, vehicle_no: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Driver Name *</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Prakash Kumar"
                  value={form.driver_name}
                  onChange={(e) => setForm({ ...form, driver_name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Destination *</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Lucknow Market"
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Capacity (bundles) *</label>
                <input
                  type="number"
                  className="input"
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: +e.target.value })}
                  min={1}
                  required
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn-primary">Create Trip</button>
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Open Trips */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ fontSize: '12px', fontWeight: '700', color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '14px' }}>
          Open Trips ({openTrips.length})
        </div>
        {openTrips.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: '#475569', padding: '40px' }}>
            No open trips. Create one to start scanning bundles.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {openTrips.map((trip) => <TripCard key={trip.id} trip={trip} />)}
          </div>
        )}
      </div>

      {/* Closed Trips */}
      {closedTrips.length > 0 && (
        <div>
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '14px' }}>
            Closed Trips ({closedTrips.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {closedTrips.map((trip) => <TripCard key={trip.id} trip={trip} />)}
          </div>
        </div>
      )}
    </div>
  );
}

function TripCard({ trip }: { trip: Trip }) {
  return (
    <Link href={`/dispatch/${trip.id}`}>
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
          padding: '16px 20px',
          textDecoration: 'none',
        }}
      >
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              background: trip.status === 'OPEN' ? 'rgba(16,185,129,0.15)' : '#1e2d45',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Truck SVG icon */}
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ color: trip.status === 'OPEN' ? '#10b981' : '#475569' }}>
              <rect x="1" y="6" width="12" height="9" rx="1" stroke="currentColor" strokeWidth="1.4"/>
              <path d="M13 9h3l3 4v2h-6V9z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
              <circle cx="5" cy="16" r="1.8" stroke="currentColor" strokeWidth="1.2"/>
              <circle cx="15" cy="16" r="1.8" stroke="currentColor" strokeWidth="1.2"/>
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: '700', fontSize: '15px', color: '#f1f5f9' }}>{trip.vehicle_no}</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>
              {trip.driver_name} — {trip.destination}
            </div>
            <div style={{ fontSize: '11px', color: '#475569', marginTop: '3px' }}>
              Created: {new Date(trip.created_at).toLocaleString()}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: '#475569' }}>Capacity</div>
            <div style={{ fontWeight: '700', color: '#f1f5f9' }}>{trip.capacity} bundles</div>
          </div>
          <span className={`badge badge-${trip.status.toLowerCase()}`}>{trip.status}</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: '#475569' }}>
            <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
    </Link>
  );
}
