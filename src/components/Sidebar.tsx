'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Dashboard', icon: '📊' },
  { href: '/production', label: 'Production', icon: '🏭' },
  { href: '/dispatch', label: 'Dispatch / Trips', icon: '🚛' },
  { href: '/receiving', label: 'Receiving', icon: '📥' },
  { href: '/inventory', label: 'Inventory', icon: '📦' },
  { href: '/reports', label: 'Reports', icon: '📄' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '256px',
        height: '100vh',
        background: '#0d1117',
        borderRight: '1px solid #1e2d45',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 50,
      }}
    >
      {/* Logo / Brand */}
      <div style={{ padding: '24px 20px', borderBottom: '1px solid #1e2d45' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              background: 'linear-gradient(135deg, #f59e0b, #b45309)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              boxShadow: '0 4px 15px rgba(245,158,11,0.3)',
            }}
          >
            📦
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#f1f5f9', lineHeight: '1.2' }}>
              Shree Ji Tracker
            </div>
            <div style={{ fontSize: '10px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Dispatch System
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px' }}>
        <div style={{ marginBottom: '8px', padding: '0 8px', fontSize: '10px', fontWeight: '700', color: '#334155', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Navigation
        </div>
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  marginBottom: '2px',
                  fontSize: '14px',
                  fontWeight: active ? '600' : '400',
                  color: active ? '#f59e0b' : '#94a3b8',
                  background: active ? 'rgba(245,158,11,0.12)' : 'transparent',
                  border: active ? '1px solid rgba(245,158,11,0.2)' : '1px solid transparent',
                  transition: 'all 0.15s',
                  cursor: 'pointer',
                  textDecoration: 'none',
                }}
              >
                <span style={{ fontSize: '16px' }}>{item.icon}</span>
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '16px 20px', borderTop: '1px solid #1e2d45' }}>
        <div style={{ fontSize: '11px', color: '#334155', textAlign: 'center' }}>
          UPSIDC Kursi Road, Barabanki
        </div>
        <div style={{ fontSize: '10px', color: '#1e2d45', textAlign: 'center', marginTop: '2px' }}>
          v1.0.0 — Demo Mode
        </div>
      </div>
    </aside>
  );
}
