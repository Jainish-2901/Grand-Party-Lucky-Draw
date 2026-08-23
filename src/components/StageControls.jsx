import { useState, useEffect } from 'react'
import { sound } from '../utils/audioEngine'

const logoImg = '/logo.png'

export default function StageControls({ status, roundNumber }) {
    const [isMuted, setIsMuted] = useState(sound.isMuted)
    const [isFullscreen, setIsFullscreen] = useState(false)

    useEffect(() => {
        const onFullscreenChange = () => {
            setIsFullscreen(Boolean(document.fullscreenElement))
        }
        document.addEventListener('fullscreenchange', onFullscreenChange)
        return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
    }, [])

    const toggleSound = () => {
        const muted = sound.toggleMute()
        setIsMuted(muted)
    }

    const toggleFullscreen = () => {
        sound.playClick()
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {})
        } else {
            document.exitFullscreen().catch(() => {})
        }
    }

    const getStatusLabel = () => {
        switch (status) {
            case 'waiting':
                return { text: 'WAITING', color: '#ffb703', icon: '⏳' }
            case 'registration_open':
                return { text: 'LIVE ENTRY', color: '#06d6a0', icon: '🟢' }
            case 'registration_closed':
                return { text: 'LOCKED', color: '#ef476f', icon: '🔒' }
            case 'spinning':
                return { text: 'SPINNING', color: '#ffd166', icon: '🎰' }
            case 'result_declared':
                return { text: 'WINNER', color: '#118ab2', icon: '🏆' }
            default:
                return { text: status?.toUpperCase() || 'READY', color: '#ffd166', icon: '✨' }
        }
    }

    const statusInfo = getStatusLabel()

    return (
        <header style={styles.bar}>
            <div style={styles.leftGroup}>
                <div style={styles.logoBadge}>
                    <img src={logoImg} alt="Logo" style={styles.logoImg} />
                    <span style={styles.logoText}>JACKPOT</span>
                </div>
                {roundNumber && (
                    <div style={styles.roundPill}>
                        R#{roundNumber}
                    </div>
                )}
                <div style={{ ...styles.statusPill, borderColor: statusInfo.color }}>
                    <span style={styles.statusDot}>{statusInfo.icon}</span>
                    <span style={{ color: statusInfo.color, fontWeight: 700 }}>{statusInfo.text}</span>
                </div>
            </div>

            <div style={styles.rightGroup}>
                {/* Sound Toggle */}
                <button
                    onClick={toggleSound}
                    style={styles.iconBtn}
                    title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                    aria-label="Toggle Audio"
                >
                    {isMuted ? '🔇' : '🔊'}
                </button>

                {/* Fullscreen Button */}
                <button
                    onClick={toggleFullscreen}
                    style={{ ...styles.iconBtn, ...styles.fullscreenBtn }}
                    title="Projector Fullscreen"
                    aria-label="Toggle Fullscreen"
                >
                    {isFullscreen ? '🗗' : '⛶'}
                </button>
            </div>
        </header>
    )
}

const styles = {
    bar: {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.6rem 1rem',
        background: 'linear-gradient(180deg, rgba(8, 7, 20, 0.92) 0%, rgba(8, 7, 20, 0.4) 100%)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        zIndex: 100,
        gap: '0.5rem',
    },
    leftGroup: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        flexWrap: 'wrap',
    },
    logoBadge: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.45rem',
        background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.18), rgba(255, 107, 107, 0.1))',
        border: '1px solid rgba(255, 215, 0, 0.4)',
        padding: '0.25rem 0.65rem',
        borderRadius: '999px',
    },
    logoImg: {
        height: '22px',
        width: 'auto',
        objectFit: 'contain',
        borderRadius: '4px',
    },
    logoIcon: {
        fontSize: '1rem',
    },
    logoText: {
        fontSize: '0.78rem',
        fontWeight: 800,
        letterSpacing: '1px',
        background: 'linear-gradient(90deg, #ffd700, #ffe600, #ff8c00)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        fontFamily: "'Cinzel', serif, sans-serif",
    },
    roundPill: {
        fontSize: '0.72rem',
        fontWeight: 800,
        background: 'rgba(121, 40, 202, 0.3)',
        border: '1px solid rgba(121, 40, 202, 0.6)',
        color: '#d8b4fe',
        padding: '0.3rem 0.55rem',
        borderRadius: '999px',
    },
    statusPill: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.3rem',
        background: 'rgba(15, 15, 30, 0.85)',
        border: '1px solid',
        padding: '0.3rem 0.6rem',
        borderRadius: '999px',
        fontSize: '0.72rem',
        letterSpacing: '0.5px',
    },
    statusDot: {
        fontSize: '0.75rem',
    },
    rightGroup: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.35rem',
    },
    iconBtn: {
        background: 'rgba(255, 255, 255, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        color: '#fff',
        width: '36px',
        height: '36px',
        borderRadius: '10px',
        cursor: 'pointer',
        fontSize: '0.95rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 0,
        touchAction: 'manipulation',
    },
    fullscreenBtn: {
        background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.2), rgba(121, 40, 202, 0.2))',
        borderColor: 'rgba(0, 240, 255, 0.4)',
        color: '#00f0ff',
    },
}
