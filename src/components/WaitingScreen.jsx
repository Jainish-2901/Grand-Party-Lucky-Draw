import { useState, useEffect } from 'react'
import LiveCount from './LiveCount'

const logoImg = '/logo.png'

export default function WaitingScreen() {
    const [currentUrl, setCurrentUrl] = useState('')

    useEffect(() => {
        setCurrentUrl(window.location.origin)
    }, [])

    const qrUrl = currentUrl
        ? `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(currentUrl)}&color=ffd700&bgcolor=121122&margin=8`
        : ''

    return (
        <div style={styles.container}>
            {/* Ambient Spotlight / Radial Aura */}
            <div style={styles.ambientGlow} />

            {/* Main Stage Card */}
            <div className="glass-panel gold-glow-border" style={styles.card}>
                {/* Logo & Banner Header */}
                <div style={styles.logoBannerWrapper}>
                    <img src={logoImg} alt="Lucky Draw Logo" style={styles.bannerLogo} />
                </div>

                <div style={styles.tagline}>OFFICIAL PARTY CONTEST</div>
                <h1 className="font-display gold-text" style={styles.title}>
                    GRAND LUCKY DRAW
                </h1>

                <p style={styles.subtitle}>
                    Get ready! Registration will unlock soon on this screen.
                </p>

                {/* Status Indicator */}
                <div style={styles.statusBox}>
                    <span style={styles.livePulse} />
                    <span style={styles.statusText}>STAGE READY • WAITING FOR HOST</span>
                </div>

                {/* QR Code section for Party guests */}
                {currentUrl && (
                    <div style={styles.qrSection}>
                        <div style={styles.qrCard}>
                            <img
                                src={qrUrl}
                                alt="Scan to join lucky draw"
                                style={styles.qrImage}
                                loading="lazy"
                            />
                            <div style={styles.qrTextCol}>
                                <div style={styles.qrTitle}>📱 SCAN TO JOIN ON PHONE</div>
                                <div style={styles.qrSubtitle}>Open camera to scan QR or visit:</div>
                                <div style={styles.qrLink}>{currentUrl}</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Live Registered Count */}
                <div style={styles.countWrapper}>
                    <LiveCount />
                </div>
            </div>
        </div>
    )
}

const styles = {
    container: {
        position: 'relative',
        zIndex: 2,
        minHeight: '100vh',
        width: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '4.5rem 1rem 2rem',
        background: 'var(--bg-radial, radial-gradient(circle at 50% 30%, #1a1738 0%, #080714 80%))',
    },
    ambientGlow: {
        position: 'absolute',
        top: '20%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 'min(90vw, 500px)',
        height: 'min(90vw, 500px)',
        background: 'radial-gradient(circle, rgba(255, 215, 0, 0.15) 0%, rgba(121, 40, 202, 0.15) 45%, transparent 70%)',
        filter: 'blur(50px)',
        pointerEvents: 'none',
    },
    card: {
        position: 'relative',
        maxWidth: '680px',
        width: '100%',
        padding: '2.5rem 1.4rem',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7)',
    },
    logoBannerWrapper: {
        marginBottom: '1rem',
        display: 'flex',
        justifyContent: 'center',
    },
    bannerLogo: {
        maxHeight: '90px',
        maxWidth: '220px',
        objectFit: 'contain',
        filter: 'drop-shadow(0 0 20px rgba(255, 215, 0, 0.45))',
    },
    tagline: {
        fontSize: '0.72rem',
        fontWeight: 800,
        letterSpacing: '2px',
        color: '#00f0ff',
        marginBottom: '0.35rem',
        textTransform: 'uppercase',
    },
    title: {
        fontSize: 'clamp(1.5rem, 5.2vw, 3rem)',
        fontWeight: 900,
        lineHeight: 1.15,
        letterSpacing: '0.5px',
        marginBottom: '0.6rem',
    },
    subtitle: {
        fontSize: 'clamp(0.82rem, 2.2vw, 1rem)',
        color: 'var(--text-muted, #cbd5e1)',
        maxWidth: '460px',
        lineHeight: 1.4,
        marginBottom: '1.4rem',
    },
    statusBox: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.6rem',
        background: 'rgba(255, 255, 255, 0.06)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        padding: '0.5rem 1.1rem',
        borderRadius: '999px',
        marginBottom: '1.8rem',
        flexWrap: 'wrap',
        justifyContent: 'center',
    },
    livePulse: {
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        background: '#ffd700',
        boxShadow: '0 0 10px #ffd700',
        animation: 'pulseGlow 1.5s infinite',
    },
    statusText: {
        fontSize: '0.75rem',
        fontWeight: 800,
        letterSpacing: '1px',
        color: '#ffd700',
    },
    qrSection: {
        width: '100%',
        maxWidth: '450px',
        background: 'var(--bg-card-inner, rgba(10, 10, 24, 0.8))',
        border: '1px solid rgba(255, 215, 0, 0.25)',
        borderRadius: '16px',
        padding: '1rem',
        marginBottom: '1.5rem',
    },
    qrCard: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        justifyContent: 'center',
        flexWrap: 'wrap',
    },
    qrImage: {
        width: '110px',
        height: '110px',
        borderRadius: '10px',
        border: '2px solid rgba(255, 215, 0, 0.4)',
    },
    qrTextCol: {
        textAlign: 'left',
        flex: '1 1 180px',
    },
    qrTitle: {
        fontSize: '0.85rem',
        fontWeight: 800,
        letterSpacing: '0.5px',
        color: '#00f0ff',
        marginBottom: '0.25rem',
    },
    qrSubtitle: {
        fontSize: '0.75rem',
        color: 'var(--text-muted, #94a3b8)',
        marginBottom: '0.35rem',
    },
    qrLink: {
        fontSize: '0.75rem',
        fontFamily: "'JetBrains Mono', monospace",
        color: '#ffd700',
        wordBreak: 'break-all',
        background: 'rgba(255, 215, 0, 0.1)',
        padding: '0.2rem 0.4rem',
        borderRadius: '6px',
    },
    countWrapper: {
        marginTop: '0.2rem',
    },
}