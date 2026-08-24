import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { useCountdown } from '../hooks/useCountdown'
import LiveCount from './LiveCount'

function maskEmail(email) {
    if (!email) return ''
    const [user, domain] = email.split('@')
    const visible = user.slice(0, 2)
    return `${visible}${'*'.repeat(Math.max(user.length - 2, 3))}@${domain}`
}

export default function LiveStageMonitor({ eventState, onAbsentRespin, isBusy }) {
    const status = eventState?.status || 'waiting'
    const [winner, setWinner] = useState(null)
    const [mockName, setMockName] = useState('🎲 SHUFFLING...')

    // Real-time spinning countdown for Admin Cockpit
    const spinSecondsLeft = useCountdown(status === 'spinning' ? eventState?.spin_ends_at : null)

    // Fetch winner details when in result_declared
    useEffect(() => {
        if (eventState?.current_winner_id) {
            supabase
                .from('participants')
                .select('name, email')
                .eq('id', eventState.current_winner_id)
                .single()
                .then(({ data }) => {
                    if (data) setWinner(data)
                })
        } else {
            setWinner(null)
        }
    }, [eventState?.current_winner_id])

    // Real participant names for monitor when spinning
    useEffect(() => {
        if (status !== 'spinning') return

        let active = true
        let interval = null

        supabase
            .from('participants')
            .select('name')
            .eq('is_disqualified', false)
            .then(({ data }) => {
                if (!active) return
                const namesList = data && data.length > 0 ? data.map((p) => p.name) : []
                if (namesList.length > 0) {
                    interval = setInterval(() => {
                        setMockName(namesList[Math.floor(Math.random() * namesList.length)])
                    }, 100)
                } else {
                    setMockName('🎲 SHUFFLING...')
                }
            })

        return () => {
            active = false
            if (interval) clearInterval(interval)
        }
    }, [status])

    const renderStageContent = () => {
        switch (status) {
            case 'waiting':
                return (
                    <div style={styles.contentBox}>
                        <div style={styles.bigIcon}>👑</div>
                        <h4 className="font-display gold-text" style={styles.contentTitle}>STAGE WAITING</h4>
                        <p style={styles.contentDesc}>Public big screen is displaying party welcome & QR code.</p>
                        <div style={{ marginTop: '0.6rem' }}><LiveCount /></div>
                    </div>
                )

            case 'registration_open':
                return (
                    <div style={styles.contentBox}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.2rem' }}>🟢</div>
                        <h4 className="font-display" style={{ color: '#00f0ff', margin: '0.2rem 0', fontSize: '1.05rem' }}>
                            LIVE REGISTRATION OPEN
                        </h4>
                        <p style={styles.contentDesc}>Guests scanning QR and entering tickets into drum.</p>
                        <div style={{ marginTop: '0.4rem' }}><LiveCount /></div>
                    </div>
                )

            case 'registration_closed':
                return (
                    <div style={styles.contentBox}>
                        <div style={styles.bigIcon}>🔒</div>
                        <h4 className="font-display" style={{ color: '#ef476f', margin: '0.3rem 0', fontSize: '1.15rem' }}>REGISTRATION LOCKED</h4>
                        <p style={styles.contentDesc}>All tickets locked in drum. Ready to start spin!</p>
                        <div style={{ marginTop: '0.5rem' }}><LiveCount /></div>
                    </div>
                )

            case 'spinning':
                return (
                    <div style={styles.contentBox}>
                        <div style={styles.spinBadge}>🎰 DRUM ROLLING ON STAGE</div>
                        <div style={styles.spinNameBox}>
                            <span className="font-display" style={styles.spinName}>{mockName}</span>
                        </div>
                        <div style={styles.monitorTimerBox}>
                            <span style={styles.spinTimerText}>
                                ⏱️ {spinSecondsLeft}s REMAINING
                            </span>
                            <div style={styles.progressBarBg}>
                                <div
                                    style={{
                                        ...styles.progressBarFill,
                                        width: `${Math.max(0, Math.min(100, (spinSecondsLeft / 30) * 100))}%`,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                )

            case 'result_declared':
                return (
                    <div style={styles.contentBox}>
                        <div style={{ fontSize: '2rem', animation: 'floatBob 3s infinite' }}>🏆</div>
                        <h4 className="font-display gold-text" style={{ fontSize: '1.2rem', margin: '0.3rem 0' }}>
                            WINNER DECLARED!
                        </h4>
                        {winner ? (
                            <div style={styles.winnerCard}>
                                <div style={styles.winnerName}>{winner.name}</div>
                                <div style={styles.winnerEmail}>{maskEmail(winner.email)}</div>
                            </div>
                        ) : (
                            <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Champion selected on stage</div>
                        )}
                    </div>
                )

            default:
                return <div style={{ color: '#94a3b8' }}>Status: {status}</div>
        }
    }

    return (
        <div className="glass-panel" style={styles.card}>
            {/* Header */}
            <div style={styles.header}>
                <div style={styles.titleGroup}>
                    <span style={styles.pulseLive} />
                    <div>
                        <h3 style={styles.title}>LIVE STAGE MONITOR</h3>
                        <span style={styles.subTitle}>Public Big Screen Real-Time View</span>
                    </div>
                </div>
                <div style={styles.statusBadge}>
                    {status.toUpperCase()}
                </div>
            </div>

            {/* Screen Viewport */}
            <div style={styles.screenFrame}>
                {renderStageContent()}
            </div>

            {/* Re-spin button when winner declared */}
            {status === 'result_declared' && (
                <div style={styles.quickBar}>
                    <div style={styles.quickBarText}>
                        📢 If winner is absent from the hall, click below to disqualify and re-spin immediately:
                    </div>
                    <button
                        onClick={onAbsentRespin}
                        disabled={isBusy}
                        className="btn-party"
                        style={styles.respinBtn}
                    >
                        🔁 Absent — Disqualify & Re-Spin
                    </button>
                </div>
            )}
        </div>
    )
}

const styles = {
    card: {
        padding: '1.4rem 1.2rem',
        borderRadius: '20px',
        border: '1px solid var(--border-glass, rgba(255, 255, 255, 0.1))',
        background: 'var(--bg-card, rgba(15, 14, 30, 0.85))',
        marginBottom: '1.5rem',
        boxSizing: 'border-box',
        width: '100%',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1rem',
        flexWrap: 'wrap',
        gap: '0.6rem',
    },
    titleGroup: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
    },
    pulseLive: {
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        background: '#ff007f',
        boxShadow: '0 0 10px #ff007f',
        animation: 'pulseGlow 1.5s infinite',
    },
    title: {
        fontSize: '0.95rem',
        fontWeight: 800,
        letterSpacing: '0.5px',
        color: '#fff',
        margin: 0,
    },
    subTitle: {
        fontSize: '0.72rem',
        color: '#94a3b8',
    },
    statusBadge: {
        fontSize: '0.72rem',
        fontWeight: 800,
        color: '#00f0ff',
        background: 'rgba(0, 240, 255, 0.15)',
        border: '1px solid rgba(0, 240, 255, 0.3)',
        padding: '0.25rem 0.65rem',
        borderRadius: '999px',
    },
    screenFrame: {
        background: 'radial-gradient(circle at 50% 30%, #181436 0%, #080712 100%)',
        border: '1.5px solid rgba(255, 215, 0, 0.35)',
        borderRadius: '16px',
        minHeight: '200px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.2rem',
        boxShadow: 'inset 0 0 30px rgba(0,0,0,0.8)',
        boxSizing: 'border-box',
        width: '100%',
    },
    contentBox: {
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    bigIcon: {
        fontSize: '2.2rem',
    },
    contentTitle: {
        margin: '0.3rem 0',
        fontSize: '1.15rem',
    },
    contentDesc: {
        color: '#94a3b8',
        fontSize: '0.82rem',
        maxWidth: '320px',
        lineHeight: 1.4,
    },
    spinBadge: {
        fontSize: '0.72rem',
        fontWeight: 800,
        color: '#ffae19',
        letterSpacing: '1px',
        marginBottom: '0.5rem',
    },
    spinNameBox: {
        background: 'rgba(10, 8, 24, 0.9)',
        border: '2px solid rgba(255, 215, 0, 0.5)',
        borderRadius: '12px',
        padding: '0.8rem 1.6rem',
        boxShadow: '0 0 20px rgba(255, 215, 0, 0.25)',
        minWidth: '200px',
        marginBottom: '0.6rem',
    },
    spinName: {
        fontSize: '1.4rem',
        fontWeight: 900,
        color: '#fff',
        textShadow: '0 0 15px #ffd700',
    },
    monitorTimerBox: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.35rem',
        width: '100%',
        maxWidth: '240px',
    },
    spinTimerText: {
        fontSize: '0.88rem',
        fontWeight: 900,
        color: '#ffd700',
        fontFamily: "'JetBrains Mono', monospace",
        letterSpacing: '0.5px',
    },
    progressBarBg: {
        width: '100%',
        height: '4px',
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '999px',
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        background: 'linear-gradient(90deg, #00f0ff, #ffd700, #ff007f)',
        borderRadius: '999px',
        transition: 'width 1s linear',
    },
    winnerCard: {
        background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 0, 128, 0.1))',
        border: '1px solid rgba(255, 215, 0, 0.5)',
        borderRadius: '12px',
        padding: '0.6rem 1.4rem',
        marginTop: '0.3rem',
    },
    winnerName: {
        fontSize: '1.25rem',
        fontWeight: 900,
        color: '#fff',
    },
    winnerEmail: {
        fontSize: '0.8rem',
        color: '#ffd700',
        fontFamily: "'JetBrains Mono', monospace",
    },
    quickBar: {
        marginTop: '1rem',
        padding: '1rem',
        background: 'rgba(255, 51, 102, 0.12)',
        border: '1px solid rgba(255, 51, 102, 0.3)',
        borderRadius: '14px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: '0.8rem',
        boxSizing: 'border-box',
        width: '100%',
    },
    quickBarText: {
        fontSize: '0.82rem',
        fontWeight: 700,
        color: '#ff6b8b',
        lineHeight: 1.4,
    },
    respinBtn: {
        background: 'linear-gradient(135deg, #f857a6, #ff5858)',
        color: '#fff',
        padding: '0.75rem 1.2rem',
        fontSize: '0.9rem',
        fontWeight: 800,
        width: '100%',
    },
}
