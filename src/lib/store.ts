import { Bundle, Trip, TripBundle, ScanResult } from './types';

const BUNDLES_KEY = 'shreji_bundles';
const TRIPS_KEY = 'shreji_trips';
const TRIP_BUNDLES_KEY = 'shreji_trip_bundles';

// ─── Storage Helpers ──────────────────────────────────────────────────────────

function getBundles(): Bundle[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(BUNDLES_KEY);
  return raw ? JSON.parse(raw) : [];
}

function getTrips(): Trip[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(TRIPS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function getTripBundles(): TripBundle[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(TRIP_BUNDLES_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveBundles(bundles: Bundle[]) {
  localStorage.setItem(BUNDLES_KEY, JSON.stringify(bundles));
}

function saveTrips(trips: Trip[]) {
  localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
}

function saveTripBundles(tripBundles: TripBundle[]) {
  localStorage.setItem(TRIP_BUNDLES_KEY, JSON.stringify(tripBundles));
}

// ─── Bundle Operations ────────────────────────────────────────────────────────

export function createBundle(data: Omit<Bundle, 'id' | 'status' | 'created_at'>): Bundle {
  const bundle: Bundle = {
    ...data,
    id: generateBundleId(),
    status: 'STOCK',
    created_at: new Date().toISOString(),
  };
  const bundles = getBundles();
  bundles.unshift(bundle);
  saveBundles(bundles);
  return bundle;
}

export function getAllBundles(): Bundle[] {
  return getBundles();
}

export function getBundleById(id: string): Bundle | undefined {
  return getBundles().find((b) => b.id === id);
}

export function updateBundleStatus(id: string, status: Bundle['status']) {
  const bundles = getBundles().map((b) => (b.id === id ? { ...b, status } : b));
  saveBundles(bundles);
}

// ─── Trip Operations ──────────────────────────────────────────────────────────

export function createTrip(data: Omit<Trip, 'id' | 'status' | 'created_at'>): Trip {
  const trip: Trip = {
    ...data,
    id: crypto.randomUUID(),
    status: 'OPEN',
    created_at: new Date().toISOString(),
  };
  const trips = getTrips();
  trips.unshift(trip);
  saveTrips(trips);
  return trip;
}

export function getAllTrips(): Trip[] {
  return getTrips();
}

export function getTripById(id: string): Trip | undefined {
  return getTrips().find((t) => t.id === id);
}

export function closeTrip(tripId: string) {
  // Mark trip as CLOSED
  const trips = getTrips().map((t) => (t.id === tripId ? { ...t, status: 'CLOSED' as const } : t));
  saveTrips(trips);

  // Mark all non-cancelled bundles in this trip as DISPATCHED
  const tripBundles = getTripBundles().filter((tb) => tb.trip_id === tripId && !tb.cancelled);
  tripBundles.forEach((tb) => updateBundleStatus(tb.bundle_id, 'DISPATCHED'));
}

// ─── Scan / TripBundle Operations ─────────────────────────────────────────────

export function scanBundle(bundleId: string, tripId: string, operator: string): ScanResult {
  const bundle = getBundleById(bundleId);

  if (!bundle) {
    return { success: false, message: `Bundle ID "${bundleId}" not found in system.`, type: 'error' };
  }

  if (bundle.status === 'DISPATCHED') {
    return {
      success: false,
      message: `Bundle #${bundleId.slice(-8).toUpperCase()} is already DISPATCHED. Cannot re-scan.`,
      type: 'already_dispatched',
      bundle,
    };
  }

  const allTripBundles = getTripBundles();

  // Check if already scanned in THIS trip (not cancelled)
  const sameTrip = allTripBundles.find(
    (tb) => tb.bundle_id === bundleId && tb.trip_id === tripId && !tb.cancelled
  );
  if (sameTrip) {
    return {
      success: false,
      message: `Duplicate Scan: Bundle #${bundleId.slice(-8).toUpperCase()} is already scanned in this trip.`,
      type: 'duplicate',
      bundle,
    };
  }

  // Check if loaded into a DIFFERENT trip (not cancelled) — hard block
  const otherTrip = allTripBundles.find(
    (tb) => tb.bundle_id === bundleId && tb.trip_id !== tripId && !tb.cancelled
  );
  if (otherTrip) {
    const otherTripData = getTripById(otherTrip.trip_id);
    return {
      success: false,
      message: `Conflict: Bundle #${bundleId.slice(-8).toUpperCase()} is LOADED on another trip (${otherTripData?.vehicle_no ?? 'Unknown'}). Cancel from that trip first.`,
      type: 'wrong_trip',
      bundle,
    };
  }

  // All clear — add to trip
  const newTripBundle: TripBundle = {
    id: crypto.randomUUID(),
    trip_id: tripId,
    bundle_id: bundleId,
    scanned_at: new Date().toISOString(),
    scanned_by: operator,
    cancelled: false,
  };
  const tripBundles = getTripBundles();
  tripBundles.push(newTripBundle);
  saveTripBundles(tripBundles);

  // Update bundle status to LOADED
  updateBundleStatus(bundleId, 'LOADED');

  return {
    success: true,
    message: `Bundle #${bundleId.slice(-8).toUpperCase()} — ${bundle.item_name} (${bundle.pcs_per_bundle} pcs) loaded successfully!`,
    type: 'success',
    bundle,
  };
}

export function cancelBundleFromTrip(tripBundleId: string) {
  const tripBundles = getTripBundles();
  const tb = tripBundles.find((t) => t.id === tripBundleId);
  if (!tb) return;

  const updated = tripBundles.map((t) => (t.id === tripBundleId ? { ...t, cancelled: true } : t));
  saveTripBundles(updated);

  // Check if bundle is in any other active trip
  const stillLoaded = updated.find(
    (t) => t.bundle_id === tb.bundle_id && !t.cancelled && t.trip_id !== tb.trip_id
  );
  if (!stillLoaded) {
    updateBundleStatus(tb.bundle_id, 'STOCK');
  }
}

export function getTripManifest(tripId: string): Array<TripBundle & { bundle: Bundle }> {
  const tripBundles = getTripBundles().filter((tb) => tb.trip_id === tripId && !tb.cancelled);
  return tripBundles.map((tb) => ({
    ...tb,
    bundle: getBundleById(tb.bundle_id)!,
  })).filter((tb) => tb.bundle);
}

export function receiveBundle(bundleId: string, receiver: string, branch: string): ScanResult {
  const bundle = getBundleById(bundleId);

  if (!bundle) {
    return { success: false, message: `Bundle ID "${bundleId}" not found in system.`, type: 'error' };
  }

  if (bundle.status === 'RECEIVED') {
    return {
      success: false,
      message: `Duplicate Scan: Bundle #${bundleId.slice(-8).toUpperCase()} has already been received at ${bundle.received_branch || 'unknown branch'} by ${bundle.received_by || 'unknown receiver'} on ${bundle.received_at ? new Date(bundle.received_at).toLocaleString() : 'unknown date'}.`,
      type: 'duplicate',
      bundle,
    };
  }

  const isNotDispatched = bundle.status !== 'DISPATCHED';
  const oldStatus = bundle.status;

  const bundles = getBundles().map((b) =>
    b.id === bundleId
      ? {
          ...b,
          status: 'RECEIVED' as const,
          received_at: new Date().toISOString(),
          received_by: receiver,
          received_branch: branch,
        }
      : b
  );
  saveBundles(bundles);

  const updatedBundle = bundles.find((b) => b.id === bundleId)!;

  if (isNotDispatched) {
    return {
      success: true,
      message: `Warning: Bundle #${bundleId.slice(-8).toUpperCase()} was not marked as DISPATCHED (current status: ${oldStatus}), but has been successfully registered as RECEIVED.`,
      type: 'warning',
      bundle: updatedBundle,
    };
  }

  return {
    success: true,
    message: `Bundle #${bundleId.slice(-8).toUpperCase()} — ${bundle.item_name} (${bundle.pcs_per_bundle} pcs) received successfully at ${branch}!`,
    type: 'success',
    bundle: updatedBundle,
  };
}

export function getStats() {
  const bundles = getBundles();
  return {
    total: bundles.length,
    stock: bundles.filter((b) => b.status === 'STOCK').length,
    loaded: bundles.filter((b) => b.status === 'LOADED').length,
    dispatched: bundles.filter((b) => b.status === 'DISPATCHED').length,
    received: bundles.filter((b) => b.status === 'RECEIVED').length,
  };
}

// ─── ID Generator ─────────────────────────────────────────────────────────────

function generateBundleId(): string {
  return crypto.randomUUID();
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

export function seedDemoData() {
  if (getBundles().length > 0) return; // already seeded

  const itemNames = ['Shoppers Big', 'Shoppers Small', 'Carry Bag Premium', 'D-Cut Bag'];
  const colours = ['Mix', 'Red', 'Blue', 'Green', 'White'];
  const packagers = ['Ramesh', 'Suresh', 'Mohan', 'Vijay'];

  const bundles: Bundle[] = [];
  for (let i = 0; i < 20; i++) {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 7));
    bundles.push({
      id: crypto.randomUUID(),
      item_name: itemNames[i % itemNames.length],
      pcs_per_bundle: 48,
      colour: colours[i % colours.length],
      packager_name: packagers[i % packagers.length],
      production_date: date.toISOString().slice(0, 10),
      weight_kg: parseFloat((4.5 + Math.random() * 2).toFixed(2)),
      status: 'STOCK',
      created_at: date.toISOString(),
    });
  }
  saveBundles(bundles);

  const trip: Trip = {
    id: crypto.randomUUID(),
    vehicle_no: 'UP32 AB 1234',
    driver_name: 'Prakash Kumar',
    destination: 'Lucknow Market',
    capacity: 90,
    status: 'OPEN',
    created_at: new Date().toISOString(),
  };
  saveTrips([trip]);
}
