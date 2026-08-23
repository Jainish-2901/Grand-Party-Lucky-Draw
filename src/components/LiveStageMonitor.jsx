import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import RegistrationTimer from './RegistrationTimer'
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

    // Fast name shuffle simulation for monitor when spinning
    useEffect(() => {
        if (status !== 'spinning') return
        const namesList = ['Rahul S.', 'Priya V.', 'Amit K.', 'Anjali M.', 'Karan T.', 'Sneha R.', 'Vikram P.']
        const interval = setInterval(() => {
            setMockName(namesList[Math.floor(Math.random() * namesList.length)])
        }, 120)
        return () => clearInterval(interval)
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
                        <RegistrationTimer endsAt={eventState.registration_ends_at} />
                        <h4 style={{ color: '#00f0ff', margin: '0.2rem 0', fontSize: '0.95rem' }}>GUESTS ENTERING TICKETS</h4>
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
                        <p style={{ color: '#ffd700', fontSize: '0.82rem', marginTop: '0.6rem', fontWeight: 700 }}>
                            ⏱️ 60s countdown active on big screen
                        </p>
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
        minHeight: '190px',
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
    },
    spinName: {
        fontSize: '1.4rem',
        fontWeight: 900,
        color: '#fff',
        textShadow: '0 0 15px #ffd700',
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
