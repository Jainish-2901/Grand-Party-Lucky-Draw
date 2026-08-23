import { useState, useEffect, useRef } from 'react'
import { supabase } from '../supabaseClient'
import { useCountdown } from '../hooks/useCountdown'
import { sound } from '../utils/audioEngine'

export default function SpinnerWheel({ spinEndsAt }) {
    const [names, setNames] = useState([])
    const [currentName, setCurrentName] = useState('🎲 SHUFFLING...')
    const secondsLeft = useCountdown(spinEndsAt)
    const prevSecondsRef = useRef(secondsLeft)
    const hasRevealedRef = useRef(false)
    const hasStartedCountdownRef = useRef(false)

    // 1. Fetch eligible participant names
    useEffect(() => {
        const fetchNames = async () => {
            const { data } = await supabase
                .from('participants')
                .select('name')
                .eq('is_disqualified', false)

            if (data && data.length > 0) {
                const list = data.map((p) => p.name)
                setNames(list)
            }
        }
        fetchNames()
    }, [])

    // Track that countdown has actively started (> 0 seconds)
    useEffect(() => {
        if (secondsLeft > 0) {
            hasStartedCountdownRef.current = true
        }
    }, [secondsLeft])

    // 2. High-speed shuffle + Audio ticks that slow down in the final seconds
    useEffect(() => {
        if (names.length === 0) return

        let speed = 60
        let tickFreq = 700
        if (secondsLeft <= 3) {
            speed = 320
            tickFreq = 420
        } else if (secondsLeft <= 6) {
            speed = 180
            tickFreq = 540
        } else if (secondsLeft <= 10) {
            speed = 100
            tickFreq = 620
        }

        const interval = setInterval(() => {
            const random = names[Math.floor(Math.random() * names.length)]
            setCurrentName(random)
            sound.playSpinTick(tickFreq)
        }, speed)

        return () => clearInterval(interval)
    }, [names, secondsLeft])

    // 3. Countdown suspense riser sound in final 5 seconds
    useEffect(() => {
        if (secondsLeft > 0 && secondsLeft <= 5 && secondsLeft !== prevSecondsRef.current) {
            sound.playCountdownBeep(secondsLeft === 1)
        }
        prevSecondsRef.current = secondsLeft
    }, [secondsLeft])

    // 4. Auto Winner Reveal ONLY after the countdown has actively run and reached 0
    useEffect(() => {
        if (spinEndsAt && hasStartedCountdownRef.current && secondsLeft <= 0 && !hasRevealedRef.current) {
            hasRevealedRef.current = true
            const autoDeclare = async () => {
                await supabase
                    .from('event_state')
                    .update({ status: 'result_declared' })
                    .eq('id', 1)
            }
            autoDeclare()
        }
    }, [secondsLeft, spinEndsAt])

    const isFinalCountdown = secondsLeft <= 5

    return (
        <div style={styles.container}>
            {/* Background Atmosphere */}
            <div style={styles.ambientGlow} />

            {/* Main Stage Cylinder */}
            <div className="glass-panel gold-glow-border" style={{ ...styles.slotMachine, ...(isFinalCountdown ? styles.suspenseMachine : {}) }}>
                {/* Header Badge */}
                <div style={styles.header}>
                    <span style={styles.slotIcon}>🎰</span>
                    <div style={styles.titleBadge}>
                        <h2 className="font-display gold-text" style={styles.title}>
                            SELECTING WINNER
                        </h2>
                        <div style={styles.subtitle}>
                            {names.length > 0 ? `${names.length} TICKETS IN DRUM` : 'SHUFFLING DRUM...'}
                        </div>
                    </div>
                </div>

                {/* Laser scan line overlay */}
                <div style={styles.reelFrame}>
                    <div style={styles.reelGlassHighlight} />
                    <div style={styles.laserPointerLeft}>▶</div>
                    <div style={styles.laserPointerRight}>◀</div>

                    {/* Main Name Billboard */}
                    <div style={styles.nameContainer}>
                        <div
                            className="font-display"
                            style={{
                                ...styles.nameText,
                                ...(isFinalCountdown ? styles.finalNamePulse : {}),
                            }}
                        >
                            {currentName}
                        </div>
                    </div>
                </div>

                {/* Bottom Countdown suspense counter */}
                <div style={styles.bottomBar}>
                    <div style={styles.timerBadge}>
                        <span style={styles.timerIcon}>{isFinalCountdown ? '🔥' : '⏱️'}</span>
                        <span style={styles.timerLabel}>REVEAL IN:</span>
                        <span className="font-mono" style={{ ...styles.timerDigits, ...(isFinalCountdown ? styles.urgentDigits : {}) }}>
                            {secondsLeft}s
                        </span>
                    </div>

                    <div style={styles.suspenseBar}>
                        <div
                            style={{
                                ...styles.suspenseProgress,
                                width: `${Math.max(0, Math.min(100, (secondsLeft / 60) * 100))}%`,
                            }}
                        />
                    </div>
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
        background: 'var(--bg-radial, radial-gradient(circle at 50% 40%, #201138 0%, #060510 80%))',
    },
    ambientGlow: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 'min(90vw, 500px)',
        height: 'min(90vw, 500px)',
        background: 'radial-gradient(circle, rgba(255, 215, 0, 0.2) 0%, rgba(255, 0, 128, 0.15) 50%, transparent 70%)',
        filter: 'blur(50px)',
        pointerEvents: 'none',
    },
    slotMachine: {
        position: 'relative',
        width: '100%',
        maxWidth: '800px',
        padding: '2.5rem 1.4rem',
        textAlign: 'center',
        boxShadow: '0 25px 70px rgba(0,0,0,0.8)',
        boxSizing: 'border-box',
        transition: 'all 0.4s ease',
    },
    suspenseMachine: {
        borderColor: 'rgba(255, 0, 128, 0.7)',
        boxShadow: '0 0 50px rgba(255, 0, 128, 0.4)',
        animation: 'tensionPulse 0.8s infinite',
    },
    header: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.8rem',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
    },
    slotIcon: {
        fontSize: '2.4rem',
        filter: 'drop-shadow(0 0 12px rgba(255, 215, 0, 0.6))',
    },
    titleBadge: {
        textAlign: 'left',
    },
    title: {
        fontSize: 'clamp(1.4rem, 4.5vw, 2.2rem)',
        fontWeight: 900,
        margin: 0,
    },
    subtitle: {
        fontSize: '0.75rem',
        fontWeight: 700,
        letterSpacing: '1.5px',
        color: '#00f0ff',
        marginTop: '0.15rem',
    },
    reelFrame: {
        position: 'relative',
        background: 'linear-gradient(180deg, #090818 0%, #15132d 50%, #090818 100%)',
        border: '2px solid rgba(255, 215, 0, 0.5)',
        borderRadius: '16px',
        padding: '2rem 1.2rem',
        boxShadow: 'inset 0 10px 30px rgba(0,0,0,0.9), 0 10px 30px rgba(0,0,0,0.6)',
        overflow: 'hidden',
        minHeight: '140px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    reelGlassHighlight: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '35%',
        background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, transparent 100%)',
        pointerEvents: 'none',
    },
    laserPointerLeft: {
        position: 'absolute',
        left: '8px',
        fontSize: '1.2rem',
        color: '#ff007f',
    },
    laserPointerRight: {
        position: 'absolute',
        right: '8px',
        fontSize: '1.2rem',
        color: '#ff007f',
    },
    nameContainer: {
        width: '100%',
        overflow: 'hidden',
        padding: '0 1rem',
    },
    nameText: {
        fontSize: 'clamp(1.8rem, 6vw, 3.8rem)',
        fontWeight: 900,
        color: '#ffffff',
        textShadow: '0 0 25px rgba(255, 215, 0, 0.8), 0 3px 8px rgba(0,0,0,0.9)',
        letterSpacing: '0.5px',
        wordBreak: 'break-word',
        lineHeight: 1.1,
    },
    finalNamePulse: {
        color: '#ffd700',
        transform: 'scale(1.03)',
    },
    bottomBar: {
        marginTop: '1.8rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.8rem',
    },
    timerBadge: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        background: 'rgba(255, 255, 255, 0.06)',
        border: '1px solid rgba(255, 215, 0, 0.3)',
        padding: '0.45rem 1.1rem',
        borderRadius: '999px',
    },
    timerIcon: {
        fontSize: '1rem',
    },
    timerLabel: {
        fontSize: '0.75rem',
        fontWeight: 700,
        letterSpacing: '1px',
        color: 'var(--text-muted, #cbd5e1)',
    },
    timerDigits: {
        fontSize: '1.25rem',
        fontWeight: 900,
        color: '#ffd700',
    },
    urgentDigits: {
        color: '#ff3366',
        fontSize: '1.4rem',
    },
    suspenseBar: {
        width: '100%',
        maxWidth: '380px',
        height: '5px',
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '999px',
        overflow: 'hidden',
    },
    suspenseProgress: {
        height: '100%',
        background: 'linear-gradient(90deg, #00f0ff, #ffd700, #ff007f)',
        borderRadius: '999px',
        transition: 'width 1s linear',
    },
}