import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { sound } from '../utils/audioEngine'

function maskEmail(email) {
    if (!email) return ''
    const [user, domain] = email.split('@')
    const visible = user.slice(0, 2)
    return `${visible}${'*'.repeat(Math.max(user.length - 2, 3))}@${domain}`
}

export default function WinnerReveal({ winnerId, roundNumber = 1 }) {
    const [winner, setWinner] = useState(null)

    useEffect(() => {
        if (!winnerId) return

        const fetchWinner = async () => {
            const { data } = await supabase
                .from('participants')
                .select('name, email')
                .eq('id', winnerId)
                .single()
            setWinner(data)
            sound.playFanfare()
        }

        fetchWinner()
    }, [winnerId])

    if (!winner) {
        return (
            <div style={styles.container}>
                <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2.5rem', animation: 'pulseGlow 1.5s infinite' }}>🏆</div>
                    <h2 className="font-display gold-text" style={{ marginTop: '0.8rem', fontSize: '1.4rem' }}>
                        REVEALING CHAMPION...
                    </h2>
                </div>
            </div>
        )
    }

    return (
        <div style={styles.container}>
            {/* Ambient Background Aura */}
            <div style={styles.ambientGlow} />

            {/* Grand Celebration Card */}
            <div className="glass-panel gold-glow-border" style={styles.card}>
                {/* Crown / Top Badge */}
                <div style={styles.topBadgeWrapper}>
                    <div style={styles.crownGlow} />
                    <span style={styles.crownIcon}>👑</span>
                </div>

                <div style={styles.headerTitleRow}>
                    <span style={styles.confettiEmoji}>🎉</span>
                    <span className="font-display gold-text" style={styles.grandTitle}>
                        CONGRATULATIONS
                    </span>
                    <span style={styles.confettiEmoji}>🎉</span>
                </div>

                <div style={styles.winnerSubtitle}>
                    OFFICIAL WINNER • ROUND #{roundNumber}
                </div>

                {/* Golden Plaque */}
                <div style={styles.plaque}>
                    <div style={styles.plaqueShimmer} />
                    <div style={styles.laurelLeft}>🌿</div>

                    <div style={styles.nameBlock}>
                        <h1 className="font-display" style={styles.winnerName}>
                            {winner.name}
                        </h1>
                        <div style={styles.emailBadge}>
                            <span>📧 {maskEmail(winner.email)}</span>
                        </div>
                    </div>

                    <div style={styles.laurelRight}>🌿</div>
                </div>

                {/* Verification Notice */}
                <div style={styles.stageCallout}>
                    <span style={styles.stageIcon}>📢</span>
                    <span>PROCEED TO STAGE TO CLAIM PRIZE!</span>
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
        background: 'var(--bg-radial, radial-gradient(circle at 50% 35%, #25123a 0%, #070614 85%))',
    },
    ambientGlow: {
        position: 'absolute',
        top: '30%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 'min(90vw, 550px)',
        height: 'min(90vw, 550px)',
        background: 'radial-gradient(circle, rgba(255, 215, 0, 0.25) 0%, rgba(255, 0, 128, 0.2) 45%, transparent 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none',
    },
    card: {
        position: 'relative',
        width: '100%',
        maxWidth: '760px',
        padding: '2.5rem 1.2rem',
        textAlign: 'center',
        boxShadow: '0 25px 70px rgba(0, 0, 0, 0.8)',
        boxSizing: 'border-box',
        animation: 'pulseGlow 4s ease-in-out infinite',
    },
    topBadgeWrapper: {
        position: 'relative',
        width: '80px',
        height: '80px',
        margin: '0 auto 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        animation: 'floatBob 3.5s ease-in-out infinite',
    },
    crownGlow: {
        position: 'absolute',
        inset: 0,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255, 215, 0, 0.6) 0%, transparent 70%)',
        filter: 'blur(12px)',
    },
    crownIcon: {
        fontSize: '3.5rem',
        position: 'relative',
        filter: 'drop-shadow(0 0 20px rgba(255, 215, 0, 0.8))',
    },
    headerTitleRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        marginBottom: '0.3rem',
    },
    confettiEmoji: {
        fontSize: '1.4rem',
    },
    grandTitle: {
        fontSize: 'clamp(1.6rem, 5.5vw, 3.2rem)',
        fontWeight: 900,
        letterSpacing: '1px',
    },
    winnerSubtitle: {
        fontSize: '0.78rem',
        fontWeight: 800,
        letterSpacing: '2px',
        color: '#00f0ff',
        marginBottom: '1.8rem',
    },
    plaque: {
        position: 'relative',
        background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.15) 0%, rgba(255, 255, 255, 0.05) 50%, rgba(255, 215, 0, 0.15) 100%)',
        border: '2px solid rgba(255, 215, 0, 0.6)',
        borderRadius: '20px',
        padding: '1.8rem 1rem',
        boxShadow: 'inset 0 0 20px rgba(255, 215, 0, 0.2), 0 10px 30px rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        overflow: 'hidden',
        marginBottom: '1.5rem',
    },
    plaqueShimmer: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.15) 50%, transparent 100%)',
        animation: 'shimmerEffect 3s infinite linear',
        pointerEvents: 'none',
    },
    laurelLeft: {
        fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
        opacity: 0.7,
        transform: 'scaleX(-1)',
    },
    laurelRight: {
        fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
        opacity: 0.7,
    },
    nameBlock: {
        flex: 1,
        padding: '0 0.5rem',
    },
    winnerName: {
        fontSize: 'clamp(1.8rem, 6.5vw, 4rem)',
        fontWeight: 900,
        color: 'var(--text-main, #ffffff)',
        textShadow: '0 0 25px rgba(255, 215, 0, 0.9)',
        letterSpacing: '0.5px',
        lineHeight: 1.15,
        marginBottom: '0.6rem',
        wordBreak: 'break-word',
    },
    emailBadge: {
        display: 'inline-block',
        fontSize: 'clamp(0.8rem, 2.5vw, 0.95rem)',
        fontWeight: 600,
        color: '#ffd700',
        background: 'rgba(0, 0, 0, 0.5)',
        border: '1px solid rgba(255, 215, 0, 0.3)',
        padding: '0.35rem 0.9rem',
        borderRadius: '999px',
        fontFamily: "'JetBrains Mono', monospace",
        wordBreak: 'break-all',
    },
    stageCallout: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        background: 'rgba(0, 240, 255, 0.15)',
        border: '1px solid rgba(0, 240, 255, 0.4)',
        color: '#00f0ff',
        padding: '0.65rem 1.2rem',
        borderRadius: '999px',
        fontSize: 'clamp(0.75rem, 2.5vw, 0.88rem)',
        fontWeight: 800,
        letterSpacing: '1px',
        boxSizing: 'border-box',
    },
    stageIcon: {
        fontSize: '1rem',
    },
}