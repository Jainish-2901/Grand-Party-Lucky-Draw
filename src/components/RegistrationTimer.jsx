import { useEffect, useRef } from 'react'
import { supabase } from '../supabaseClient'
import { useCountdown } from '../hooks/useCountdown'
import { sound } from '../utils/audioEngine'

export default function RegistrationTimer({ endsAt }) {
    const secondsLeft = useCountdown(endsAt)
    const prevSecRef = useRef(secondsLeft)
    const hasClosedRef = useRef(false)

    const minutes = Math.floor(secondsLeft / 60)
    const seconds = secondsLeft % 60

    useEffect(() => {
        if (secondsLeft > 0 && secondsLeft <= 10 && secondsLeft !== prevSecRef.current) {
            sound.playCountdownBeep(secondsLeft === 1)
        }
        prevSecRef.current = secondsLeft
    }, [secondsLeft])

    // Auto close registration when timer reaches 0
    useEffect(() => {
        if (endsAt && secondsLeft <= 0 && !hasClosedRef.current) {
            hasClosedRef.current = true
            supabase
                .from('event_state')
                .update({ status: 'registration_closed' })
                .eq('id', 1)
                .then(() => {})
                .catch(() => {})
        }
    }, [secondsLeft, endsAt])

    const isUrgent = secondsLeft > 0 && secondsLeft <= 30

    return (
        <div style={styles.container}>
            <div style={styles.headerRow}>
                <span style={styles.icon}>⏳</span>
                <span style={styles.title}>REGISTRATION CLOSES IN</span>
            </div>

            <div style={{ ...styles.clockWrapper, ...(isUrgent ? styles.urgentPulse : {}) }}>
                {/* Minutes Box */}
                <div style={styles.digitGroup}>
                    <div style={styles.digitCard}>
                        <span className="font-mono" style={styles.digitValue}>
                            {minutes.toString().padStart(2, '0')}
                        </span>
                        <div style={styles.cardDivider} />
                    </div>
                    <span style={styles.digitLabel}>MINUTES</span>
                </div>

                <span style={styles.colon}>:</span>

                {/* Seconds Box */}
                <div style={styles.digitGroup}>
                    <div style={styles.digitCard}>
                        <span className="font-mono" style={{ ...styles.digitValue, ...(isUrgent ? { color: '#ff3366' } : {}) }}>
                            {seconds.toString().padStart(2, '0')}
                        </span>
                        <div style={styles.cardDivider} />
                    </div>
                    <span style={styles.digitLabel}>SECONDS</span>
                </div>
            </div>

            {isUrgent && (
                <div style={styles.urgentBanner}>
                    🔥 HURRY UP! FINAL SECONDS REMAINING!
                </div>
            )}
        </div>
    )
}

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        marginBottom: '1.5rem',
        width: '100%',
    },
    headerRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        marginBottom: '0.6rem',
    },
    icon: {
        fontSize: '1rem',
    },
    title: {
        fontSize: '0.8rem',
        fontWeight: 800,
        letterSpacing: '1.5px',
        color: '#ffae19',
    },
    clockWrapper: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.6rem 1.2rem',
        background: 'var(--bg-card-inner, rgba(10, 8, 26, 0.8))',
        border: '1px solid rgba(255, 215, 0, 0.3)',
        borderRadius: '16px',
        boxShadow: '0 8px 25px rgba(0,0,0,0.5)',
        transition: 'all 0.3s ease',
    },
    urgentPulse: {
        borderColor: 'rgba(255, 51, 102, 0.6)',
        boxShadow: '0 0 30px rgba(255, 51, 102, 0.4)',
        animation: 'tensionPulse 1s infinite',
    },
    digitGroup: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.25rem',
    },
    digitCard: {
        position: 'relative',
        background: 'linear-gradient(180deg, #1e1b38 0%, #0d0c1c 100%)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '10px',
        padding: '0.4rem 0.8rem',
        minWidth: '55px',
        textAlign: 'center',
    },
    cardDivider: {
        position: 'absolute',
        top: '50%',
        left: 0,
        width: '100%',
        height: '1px',
        background: 'rgba(0, 0, 0, 0.5)',
    },
    digitValue: {
        fontSize: 'clamp(1.8rem, 6vw, 2.5rem)',
        fontWeight: 800,
        color: '#ffd700',
        lineHeight: 1,
    },
    digitLabel: {
        fontSize: '0.62rem',
        fontWeight: 700,
        letterSpacing: '1px',
        color: 'var(--text-muted, #94a3b8)',
    },
    colon: {
        fontSize: '1.8rem',
        fontWeight: 800,
        color: '#ffd700',
        paddingBottom: '0.8rem',
    },
    urgentBanner: {
        marginTop: '0.6rem',
        fontSize: '0.75rem',
        fontWeight: 800,
        letterSpacing: '0.5px',
        color: '#ff3366',
        background: 'rgba(255, 51, 102, 0.15)',
        border: '1px solid rgba(255, 51, 102, 0.4)',
        padding: '0.3rem 0.8rem',
        borderRadius: '999px',
    },
}