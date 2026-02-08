import logo from '../assets/logo.png';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
    const location = useLocation();
    const isAuthPage = ['/login', '/signup'].includes(location.pathname);

    // If we are inside the dashboard (not auth page), we might want a different nav or sidebar (which acts as nav).
    // But user requested "navbar for the logins of the three... in every respective page".
    // This implies this navbar is mainly for the public facing pages or global.
    // For now, I'll make it appear on public pages.

    if (!isAuthPage && location.pathname !== '/') return null; // Only show on Login/Signup/Home

    return (
        <nav style={{
            position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10,
            padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img src={logo} alt="EcoSmart Logo" style={{ height: '2.5rem', objectFit: 'contain' }} />
                <div style={{ fontWeight: '700', fontSize: '1.25rem' }} className="text-gradient">EcoSmart</div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
                <Link to="/login" style={{ textDecoration: 'none' }}>
                    <button className="glass-panel" style={{
                        padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer',
                        background: location.pathname === '/login' ? 'rgba(14, 165, 233, 0.2)' : 'transparent',
                        color: 'var(--text-main)', border: '1px solid var(--glass-border)'
                    }}>
                        Login
                    </button>
                </Link>
                <Link to="/signup" style={{ textDecoration: 'none' }}>
                    <button className="glass-panel" style={{
                        padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer',
                        background: location.pathname === '/signup' ? 'rgba(14, 165, 233, 0.2)' : 'transparent',
                        color: 'var(--text-main)', border: '1px solid var(--glass-border)'
                    }}>
                        Signup
                    </button>
                </Link>
            </div>
        </nav>
    );
};

export default Navbar;
