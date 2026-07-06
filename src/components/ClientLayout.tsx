'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

// ── Minimal SVG icons ──────────────────────────────────────────────────────────
const Icons = {
  dashboard: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/>
      <rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/>
    </svg>
  ),
  production: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="8" width="14" height="7" rx="1" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M4 8V5a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="8" cy="11.5" r="1" fill="currentColor"/>
    </svg>
  ),
  dispatch: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="5" width="10" height="7" rx="1" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M11 7h2l2 3v2h-4V7z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
      <circle cx="4" cy="13" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
      <circle cx="12" cy="13" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
    </svg>
  ),
  inventory: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 1L14 4.5V11.5L8 15L2 11.5V4.5L8 1Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
      <path d="M8 1v14M2 4.5l6 3.5 6-3.5" stroke="currentColor" strokeWidth="1.4"/>
    </svg>
  ),
  reports: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="1" width="12" height="14" rx="1" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M5 5h6M5 8h6M5 11h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  ),
  receiving: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="8" width="14" height="7" rx="1" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M8 1v9M5 7l3 3 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  scan: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2 2h3M11 2h3M2 14h3M11 14h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M4 5h1v6H4zm3 0h2v6H7zm4 0h1v6h-1z" fill="currentColor"/>
    </svg>
  ),
};

const dispatchNavItems = [
  { href: '/', label: 'Overview Dashboard', icon: Icons.dashboard },
  { href: '/production', label: 'Production Panel', icon: Icons.production },
  { href: '/dispatch', label: 'Dispatch / Trips', icon: Icons.dispatch },
  { href: '/inventory', label: 'Inventory list', icon: Icons.inventory },
  { href: '/reports', label: 'Reports & Export', icon: Icons.reports },
];

const receivingNavItems = [
  { href: '/receiving', label: 'Receiving Overview', icon: Icons.receiving },
  { href: '/receiving/scan', label: 'Register Arrivals', icon: Icons.scan },
];

const COLLAPSED_WIDTH = '68px';
const EXPANDED_WIDTH = '256px';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [branchMode, setBranchMode] = useState<'DISPATCH' | 'RECEIVING'>('DISPATCH');
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem('shreji_branch_mode');
    if (saved === 'DISPATCH' || saved === 'RECEIVING') {
      setBranchMode(saved);
    }
  }, []);

  const handleModeChange = (mode: 'DISPATCH' | 'RECEIVING') => {
    setBranchMode(mode);
    localStorage.setItem('shreji_branch_mode', mode);
    if (mode === 'DISPATCH') {
      router.push('/');
    } else {
      router.push('/receiving');
    }
  };

  const sidebarWidth = collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH;
  const currentNavItems = branchMode === 'DISPATCH' ? dispatchNavItems : receivingNavItems;
  const branchLabel = branchMode === 'DISPATCH' ? 'Dispatch Office' : 'Receiving Branch';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0d14' }}>
      {/* ── Sidebar ── */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: sidebarWidth,
          height: '100vh',
          background: '#0d1117',
          borderRight: '1px solid #1e2d45',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 50,
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          overflow: 'hidden',
        }}
      >
        {/* Logo / Brand */}
        <div
          style={{
            padding: collapsed ? '20px 0' : '24px 20px',
            borderBottom: '1px solid #1e2d45',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: '10px',
            minHeight: '76px',
            transition: 'padding 0.25s',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              background: 'linear-gradient(135deg, #f59e0b, #b45309)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '13px',
              fontWeight: '900',
              color: '#000',
              flexShrink: 0,
              letterSpacing: '-0.5px',
              boxShadow: '0 4px 15px rgba(245,158,11,0.3)',
            }}
          >
            SJ
          </div>
          {!collapsed && (
            <div style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#f1f5f9', lineHeight: '1.2' }}>
                Shree Ji Tracker
              </div>
              <div style={{ fontSize: '10px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                {branchLabel}
              </div>
            </div>
          )}
        </div>

        {/* Branch / Role Switcher */}
        {collapsed ? (
          <div style={{ padding: '12px 0', borderBottom: '1px solid #1e2d45', display: 'flex', justifyContent: 'center' }}>
            <button
              onClick={() => handleModeChange(branchMode === 'DISPATCH' ? 'RECEIVING' : 'DISPATCH')}
              title={branchMode === 'DISPATCH' ? 'Switch to Receiving Branch' : 'Switch to Dispatch Branch'}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                border: '1px solid #1e2d45',
                background: '#0a0d14',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                color: '#f59e0b',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                transition: 'all 0.15s',
              }}
            >
              {branchMode === 'DISPATCH' ? '📥' : '🏭'}
            </button>
          </div>
        ) : (
          <div style={{ padding: '14px', borderBottom: '1px solid #1e2d45' }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
              Branch Mode
            </div>
            <div style={{ display: 'flex', gap: '4px', background: '#0a0d14', padding: '3px', borderRadius: '8px', border: '1px solid #1e2d45' }}>
              <button
                onClick={() => handleModeChange('DISPATCH')}
                style={{
                  flex: 1,
                  padding: '6px 4px',
                  fontSize: '11px',
                  fontWeight: '700',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  background: branchMode === 'DISPATCH' ? '#f59e0b' : 'transparent',
                  color: branchMode === 'DISPATCH' ? '#000' : '#475569',
                  transition: 'all 0.15s ease',
                }}
              >
                Dispatch
              </button>
              <button
                onClick={() => handleModeChange('RECEIVING')}
                style={{
                  flex: 1,
                  padding: '6px 4px',
                  fontSize: '11px',
                  fontWeight: '700',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  background: branchMode === 'RECEIVING' ? '#f59e0b' : 'transparent',
                  color: branchMode === 'RECEIVING' ? '#000' : '#475569',
                  transition: 'all 0.15s ease',
                }}
              >
                Receiving
              </button>
            </div>
          </div>
        )}

        {/* Nav */}
        <nav style={{ flex: 1, padding: collapsed ? '16px 6px' : '16px 12px', overflowY: 'auto' }}>
          {!collapsed && (
            <div
              style={{
                marginBottom: '8px',
                padding: '0 8px',
                fontSize: '10px',
                fontWeight: '700',
                color: '#334155',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
              }}
            >
              {branchMode === 'DISPATCH' ? 'Factory / Dispatch Office' : 'Receiving Branch Office'}
            </div>
          )}

          {currentNavItems.map((item) => {
            const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}>
                <div
                  title={collapsed ? item.label : undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    gap: '10px',
                    padding: collapsed ? '10px 0' : '10px 12px',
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
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                  }}
                >
                  <span style={{ flexShrink: 0 }}>{item.icon}</span>
                  {!collapsed && item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div style={{ padding: '16px 20px', borderTop: '1px solid #1e2d45' }}>
            <div style={{ fontSize: '11px', color: '#334155', textAlign: 'center' }}>
              UPSIDC Kursi Road, Barabanki
            </div>
            <div style={{ fontSize: '10px', color: '#1e2d45', textAlign: 'center', marginTop: '2px' }}>
              v1.0.0 — Demo Mode
            </div>
          </div>
        )}
      </aside>

      {/* ── Toggle Arrow Button ── */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        style={{
          position: 'fixed',
          top: '50%',
          left: `calc(${sidebarWidth} - 14px)`,
          transform: 'translateY(-50%)',
          zIndex: 60,
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          background: '#1a2133',
          border: '1px solid #2a3f5f',
          color: '#94a3b8',
          fontSize: '12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'left 0.25s cubic-bezier(0.4, 0, 0.2, 1), background 0.15s',
          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = '#2a3f5f';
          (e.currentTarget as HTMLButtonElement).style.color = '#f59e0b';
          (e.currentTarget as HTMLButtonElement).style.borderColor = '#f59e0b';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = '#1a2133';
          (e.currentTarget as HTMLButtonElement).style.color = '#94a3b8';
          (e.currentTarget as HTMLButtonElement).style.borderColor = '#2a3f5f';
        }}
      >
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="none"
          style={{
            transition: 'transform 0.25s',
            transform: collapsed ? 'rotate(0deg)' : 'rotate(180deg)',
          }}
        >
          <path
            d="M6.5 1.5L3 5L6.5 8.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* ── Main Content ── */}
      <main
        style={{
          flex: 1,
          marginLeft: sidebarWidth,
          padding: '32px',
          overflow: 'auto',
          transition: 'margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          minWidth: 0,
        }}
      >
        {children}
      </main>
    </div>
  );
}
