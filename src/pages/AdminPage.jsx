import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { useEventState } from '../hooks/useEventState'
import { useCountdown } from '../hooks/useCountdown'
import AdminControls from '../components/AdminControls'
import WinnersLog from '../components/WinnersLog'
import ParticipantsList from '../components/ParticipantsList'
import LiveStageMonitor from '../components/LiveStageMonitor'
import ConfirmModal from '../components/ConfirmModal'
import { sound } from '../utils/audioEngine'
import FooterCredits from '../components/FooterCredits'

const logoImg = '/logo.png'

export default function AdminPage() {
    const [session, setSession] = useState(null)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loginError, setLoginError] = useState('')
    const [loading, setLoading] = useState(false)
    const [busy, setBusy] = useState(false)
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        confirmText: 'Yes, Proceed',
        isDanger: false,
        action: null,
    })

    const { eventState } = useEventState()

    // 60s Spin Countdown supervisor on Admin cockpit (Auto-declares winner in DB when countdown hits 0)
    const spinSecondsLeft = useCountdown(eventState?.status === 'spinning' ? eventState?.spin_ends_at : null)

    useEffect(() => {
        if (eventState?.status === 'spinning' && spinSecondsLeft === 0 && eventState?.spin_ends_at) {
            const end = new Date(eventState.spin_ends_at).getTime()
            if (Date.now() >= end - 500) {
                supabase
                    .from('event_state')
                    .update({ status: 'result_declared' })
                    .eq('id', 1)
                    .then(({ error }) => {
                        if (error) console.error('Error auto-declaring winner:', error.message)
                    })
            }
        }
    }, [eventState?.status, spinSecondsLeft, eventState?.spin_ends_at])

    // Registration Timer supervisor on Admin cockpit (Auto-locks registration in DB when timer hits 0)
    const regSecondsLeft = useCountdown(eventState?.status === 'registration_open' ? eventState?.registration_ends_at : null)

    useEffect(() => {
        if (eventState?.status === 'registration_open' && regSecondsLeft === 0 && eventState?.registration_ends_at) {
            const end = new Date(eventState.registration_ends_at).getTime()
            if (Date.now() >= end - 500) {
                supabase
                    .from('event_state')
                    .update({ status: 'registration_closed' })
                    .eq('id', 1)
                    .then(({ error }) => {
                        if (error) console.error('Error auto-closing registration:', error.message)
                    })
            }
        }
    }, [eventState?.status, regSecondsLeft, eventState?.registration_ends_at])

    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => setSession(data.session))
        const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session)
        })
        return () => listener.subscription.unsubscribe()
    }, [])

    const handleLogin = async (e) => {
        e.preventDefault()
        sound.playClick()
        setLoginError('')
        setLoading(true)
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) setLoginError(error.message)
        setLoading(false)
    }

    const handleLogout = async () => {
        sound.playClick()
        await supabase.auth.signOut()
    }

    // Direct Absent & Re-spin handler for LiveStageMonitor & AdminControls
    const handleAbsentRespin = async () => {
        sound.playClick()
        const currentWinnerId = eventState?.current_winner_id
        const currentRound = eventState?.round_number || 1

        if (!currentWinnerId) {
            alert('No winner currently selected to mark absent.')
            return
        }

        setConfirmModal({
            isOpen: true,
            title: 'Mark Absent & Re-Spin?',
            message: 'This will record the current winner as ABSENT in history, disqualify them from the drum, and immediately start a 30s spin for a new winner.',
            confirmText: 'Yes, Mark Absent & Spin',
            isDanger: true,
            action: async () => {
                setBusy(true)

                // 1. Direct insert into winners_log so history ALWAYS receives the absent entry
                const { error: logErr } = await supabase.from('winners_log').insert([{
                    participant_id: currentWinnerId,
                    round_number: currentRound,
                    outcome: 'absent',
                }])
                if (logErr) console.warn('winners_log direct insert error:', logErr.message)

                // 2. Disqualify old winner and reset has_won
                await supabase
                    .from('participants')
                    .update({ is_disqualified: true, has_won: false })
                    .eq('id', currentWinnerId)

                // 3. Pick a new random eligible participant
                const { data: eligible } = await supabase
                    .from('participants')
                    .select('id, name, email')
                    .eq('is_disqualified', false)
                    .eq('has_won', false)

                if (eligible && eligible.length > 0) {
                    const newWinner = eligible[Math.floor(Math.random() * eligible.length)]
                    
                    // Mark new winner
                    await supabase.from('participants').update({ has_won: true }).eq('id', newWinner.id)

                    // 4. Update event_state to spinning with 30s countdown
                    const spinEndsAt = new Date(Date.now() + 30 * 1000).toISOString()
                    await supabase.from('event_state').update({
                        current_winner_id: newWinner.id,
                        round_number: currentRound + 1,
                        status: 'spinning',
                        spin_ends_at: spinEndsAt,
                    }).eq('id', 1)
                } else {
                    alert('No eligible participants remaining in the drum!')
                }

                setBusy(false)
            }
        })
    }

    if (!session) {
        return (
            <div style={styles.loginContainer}>
                <div className="glass-panel gold-glow-border" style={styles.loginCard}>
                    <div style={styles.loginLogoWrapper}>
                        <img src={logoImg} alt="Logo" style={styles.loginLogo} />
                    </div>
                    <h2 className="font-display gold-text" style={styles.loginTitle}>
                        HOST COCKPIT
                    </h2>
                    <p style={styles.loginSubtitle}>Sign in to direct and control the lucky draw event</p>

                    <form onSubmit={handleLogin} style={styles.form}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>ADMIN EMAIL</label>
                            <input
                                type="email"
                                placeholder="host@domain.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                style={styles.input}
                                required
                            />
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>PASSWORD</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                style={styles.input}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-party btn-gold"
                            style={styles.loginBtn}
                            disabled={loading}
                        >
                            {loading ? 'Authenticating...' : '🚀 Enter Admin Cockpit'}
                        </button>

                        {loginError && (
                            <div style={styles.errorText}>
                                ⚠️ {loginError}
                            </div>
                        )}
                    </form>
                </div>
            </div>
        )
    }

    return (
        <div style={styles.adminPage}>
            {/* Global Confirmation Modal */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                confirmText={confirmModal.confirmText}
                isDanger={confirmModal.isDanger}
                onConfirm={async () => {
                    if (confirmModal.action) {
                        const act = confirmModal.action
                        setConfirmModal((prev) => ({ ...prev, isOpen: false }))
                        await act()
                    }
                }}
                onCancel={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
            />

            {/* Top Navigation Bar */}
            <header style={styles.topNav}>
                <div style={styles.brandGroup}>
                    <img src={logoImg} alt="Logo" style={styles.navLogo} />
                    <div>
                        <h1 className="font-display" style={styles.brandTitle}>COCKPIT</h1>
                        <span style={styles.brandSub}>Director Dashboard</span>
                    </div>
                </div>

                <div style={styles.navActions}>
                    <button
                        onClick={handleLogout}
                        style={styles.logoutBtn}
                    >
                        Sign Out
                    </button>
                </div>
            </header>

            {/* 2-Column Responsive Desktop Grid / Stacked Mobile Layout */}
            <main style={styles.contentContainer}>
                <div style={styles.twoColumnGrid}>
                    {/* Left Column: Stage Monitor + Event Sequence Controls */}
                    <div style={styles.column}>
                        <LiveStageMonitor
                            eventState={eventState}
                            onAbsentRespin={handleAbsentRespin}
                            isBusy={busy}
                        />
                        <AdminControls
                            eventState={eventState}
                            onAbsentRespinTrigger={handleAbsentRespin}
                        />
                    </div>

                    {/* Right Column: Live Registrations List + History Log */}
                    <div style={styles.column}>
                        <ParticipantsList currentWinnerId={eventState?.current_winner_id} />
                        <WinnersLog eventState={eventState} />
                    </div>
                </div>

                <FooterCredits />
            </main>
        </div>
    )
}

const styles = {
    loginContainer: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem 1rem',
        background: 'radial-gradient(circle at 50% 30%, #1a1738 0%, #080712 80%)',
        boxSizing: 'border-box',
    },
    loginCard: {
        width: '100%',
        maxWidth: '400px',
        padding: '2.2rem 1.4rem',
        textAlign: 'center',
        boxShadow: '0 25px 70px rgba(0, 0, 0, 0.8)',
        boxSizing: 'border-box',
    },
    loginLogoWrapper: {
        marginBottom: '0.8rem',
        display: 'flex',
        justifyContent: 'center',
    },
    loginLogo: {
        maxHeight: '65px',
        maxWidth: '160px',
        objectFit: 'contain',
        filter: 'drop-shadow(0 0 15px rgba(255, 215, 0, 0.4))',
    },
    loginTitle: {
        fontSize: 'clamp(1.5rem, 5vw, 1.8rem)',
        fontWeight: 900,
        marginBottom: '0.3rem',
    },
    loginSubtitle: {
        fontSize: '0.82rem',
        color: '#94a3b8',
        marginBottom: '1.5rem',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        textAlign: 'left',
        gap: '0.35rem',
    },
    label: {
        fontSize: '0.72rem',
        fontWeight: 800,
        letterSpacing: '1px',
        color: '#ffd700',
    },
    input: {
        padding: '0.85rem 1rem',
        fontSize: '16px',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        background: 'rgba(10, 8, 24, 0.8)',
        color: '#fff',
        outline: 'none',
        width: '100%',
        boxSizing: 'border-box',
    },
    loginBtn: {
        marginTop: '0.3rem',
        padding: '0.95rem',
        fontSize: '1rem',
    },
    errorText: {
        background: 'rgba(255, 51, 102, 0.15)',
        border: '1px solid rgba(255, 51, 102, 0.4)',
        color: '#ff6b8b',
        padding: '0.6rem',
        borderRadius: '10px',
        fontSize: '0.82rem',
    },
    adminPage: {
        minHeight: '100vh',
        background: '#070712',
        color: '#fff',
        paddingBottom: '3rem',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
    },
    topNav: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.8rem 1.4rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        background: 'rgba(15, 14, 30, 0.95)',
        backdropFilter: 'blur(10px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        gap: '0.6rem',
    },
    brandGroup: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
    },
    navLogo: {
        height: '28px',
        width: 'auto',
        objectFit: 'contain',
        borderRadius: '4px',
    },
    brandTitle: {
        fontSize: '1.1rem',
        fontWeight: 900,
        margin: 0,
        letterSpacing: '0.5px',
    },
    brandSub: {
        fontSize: '0.7rem',
        color: '#00f0ff',
        fontWeight: 700,
    },
    navActions: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
    },
    logoutBtn: {
        background: 'rgba(255, 255, 255, 0.08)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        color: '#cbd5e1',
        padding: '0.45rem 0.9rem',
        borderRadius: '10px',
        cursor: 'pointer',
        fontWeight: 600,
        fontSize: '0.82rem',
        minHeight: '36px',
    },
    contentContainer: {
        maxWidth: '1440px',
        margin: '1.2rem auto 0',
        padding: '0 1rem',
        boxSizing: 'border-box',
        width: '100%',
    },
    twoColumnGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 520px), 1fr))',
        gap: '1.5rem',
        alignItems: 'start',
        width: '100%',
    },
    column: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.2rem',
        minWidth: 0,
    },
}