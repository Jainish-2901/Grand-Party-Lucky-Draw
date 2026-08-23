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

            // Force resume audio context and play celebratory fanfare & poppers
            sound.init()
            sound.playFanfare()
        }

        fetchWinner()
    }, [winnerId])

    if (!winner) {
        return (
            <div style={styles.container}>
                <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', maxWidth: '90vw' }}>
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
                {/* Crown Icon */}
                <div style={styles.topBadgeWrapper}>
                    <div style={styles.crownGlow} />
                    <span style={styles.crownIcon}>👑</span>
                </div>

                {/* Celebration Header */}
                <div style={styles.headerTitleRow}>
                    <span style={styles.confettiEmoji}>🎉</span>
                    <h1 className="font-display gold-text" style={styles.grandTitle}>
                        WINNER DECLARED!
                    </h1>
                    <span style={styles.confettiEmoji}>🎉</span>
                </div>

                <div style={styles.winnerSubtitle}>
                    ROUND #{roundNumber} • OFFICIAL JACKPOT CHAMPION
                </div>

                {/* Winner Plaque Container with Shimmer Effect */}
                <div style={styles.plaque}>
                    <div style={styles.plaqueShimmer} />

                    {/* Left Laurel */}
                    <span style={styles.laurelLeft}>🌿</span>

                    {/* Center Winner Name & Details */}
                    <div style={styles.nameBlock}>
                        <h2 className="font-display" style={styles.winnerName}>
                            {winner.name}
                        </h2>
                        <div style={styles.emailBadge}>
                            <span>✉️</span> {maskEmail(winner.email)}
                        </div>
                    </div>

                    {/* Right Laurel */}
                    <span style={styles.laurelRight}>🌿</span>
                </div>

                {/* Bottom Stage Callout */}
                <div style={styles.stageCallout}>
                    <span style={styles.stageIcon}>🌟</span>
                    <span>Please come up to the main stage to claim your prize!</span>
                    <span style={styles.stageIcon}>🌟</span>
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
        maxWidth: '100vw',
        overflowX: 'hidden',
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
        maxWidth: 'min(92vw, 720px)',
        padding: '2rem 1rem',
        textAlign: 'center',
        boxShadow: '0 25px 70px rgba(0, 0, 0, 0.8)',
        boxSizing: 'border-box',
        borderRadius: '24px',
        overflow: 'hidden',
        animation: 'pulseGlow 4s ease-in-out infinite',
    },
    topBadgeWrapper: {
        position: 'relative',
        width: '70px',
        height: '70px',
        margin: '0 auto 0.8rem',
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
        fontSize: '3rem',
        position: 'relative',
        filter: 'drop-shadow(0 0 20px rgba(255, 215, 0, 0.8))',
    },
    headerTitleRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.4rem',
        marginBottom: '0.25rem',
        flexWrap: 'wrap',
    },
    confettiEmoji: {
        fontSize: '1.2rem',
    },
    grandTitle: {
        fontSize: 'clamp(1.3rem, 4.5vw, 2.8rem)',
        fontWeight: 900,
        letterSpacing: '1px',
        margin: 0,
        wordBreak: 'break-word',
        maxWidth: '100%',
    },
    winnerSubtitle: {
        fontSize: '0.7rem',
        fontWeight: 800,
        letterSpacing: '1.5px',
        color: '#00f0ff',
        marginBottom: '1.3rem',
        wordBreak: 'break-word',
    },
    plaque: {
        position: 'relative',
        background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.15) 0%, rgba(255, 255, 255, 0.05) 50%, rgba(255, 215, 0, 0.15) 100%)',
        border: '2px solid rgba(255, 215, 0, 0.6)',
        borderRadius: '18px',
        padding: '1.4rem 0.6rem',
        boxShadow: 'inset 0 0 20px rgba(255, 215, 0, 0.2), 0 10px 30px rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        overflow: 'hidden',
        marginBottom: '1.2rem',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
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
        fontSize: 'clamp(1.1rem, 3vw, 1.8rem)',
        opacity: 0.7,
        transform: 'scaleX(-1)',
        flexShrink: 0,
    },
    laurelRight: {
        fontSize: 'clamp(1.1rem, 3vw, 1.8rem)',
        opacity: 0.7,
        flexShrink: 0,
    },
    nameBlock: {
        flex: 1,
        minWidth: 0,
        padding: '0 0.35rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        maxWidth: '100%',
        boxSizing: 'border-box',
    },
    winnerName: {
        fontSize: 'clamp(1.35rem, 5vw, 3.2rem)',
        fontWeight: 900,
        color: 'var(--text-main, #ffffff)',
        textShadow: '0 0 25px rgba(255, 215, 0, 0.9)',
        letterSpacing: '0.5px',
        lineHeight: 1.15,
        marginBottom: '0.45rem',
        wordBreak: 'break-word',
        overflowWrap: 'anywhere',
        maxWidth: '100%',
        textAlign: 'center',
    },
    emailBadge: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.3rem',
        fontSize: 'clamp(0.68rem, 2.2vw, 0.85rem)',
        fontWeight: 600,
        color: '#ffd700',
        background: 'rgba(0, 0, 0, 0.55)',
        border: '1px solid rgba(255, 215, 0, 0.3)',
        padding: '0.28rem 0.75rem',
        borderRadius: '999px',
        fontFamily: "'JetBrains Mono', monospace",
        wordBreak: 'break-all',
        overflowWrap: 'anywhere',
        maxWidth: '100%',
        boxSizing: 'border-box',
    },
    stageCallout: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.4rem',
        background: 'rgba(0, 240, 255, 0.15)',
        border: '1px solid rgba(0, 240, 255, 0.4)',
        color: '#00f0ff',
        padding: '0.5rem 0.9rem',
        borderRadius: '999px',
        fontSize: 'clamp(0.68rem, 2vw, 0.8rem)',
        fontWeight: 800,
        letterSpacing: '0.5px',
        boxSizing: 'border-box',
        maxWidth: '100%',
        wordBreak: 'break-word',
    },
    stageIcon: {
        fontSize: '0.9rem',
        flexShrink: 0,
    },
}