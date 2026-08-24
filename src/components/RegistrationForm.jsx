import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { sound } from '../utils/audioEngine'

const LOCAL_STORAGE_PASS_KEY = 'lucky_draw_registered_pass'

export default function RegistrationForm() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [status, setStatus] = useState('idle') // idle | submitting | success | error
    const [errorMsg, setErrorMsg] = useState('')
    const [registeredPass, setRegisteredPass] = useState(null)

    // 1. Check if this device already registered a ticket
    useEffect(() => {
        try {
            // Clean up any legacy multi-profile cookies
            document.cookie = 'lucky_draw_device_profiles=; max-age=0; path=/; SameSite=Lax'
            localStorage.removeItem('lucky_draw_device_profiles')

            const raw = localStorage.getItem(LOCAL_STORAGE_PASS_KEY)
            if (raw) {
                const parsed = JSON.parse(raw)
                if (parsed && parsed.name && parsed.email) {
                    setRegisteredPass(parsed)
                    setStatus('success')
                }
            }
        } catch (e) {
            console.warn('Error reading registered pass:', e)
        }
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()
        const cleanName = name.trim()
        const cleanEmail = email.trim().toLowerCase()

        if (!cleanName || !cleanEmail) return

        sound.playClick()
        setStatus('submitting')
        setErrorMsg('')

        // 1. Verify that registration window is actively OPEN and NOT expired
        const { data: stateData } = await supabase
            .from('event_state')
            .select('status, registration_ends_at')
            .eq('id', 1)
            .single()

        const isExpired = !stateData || stateData.status !== 'registration_open' || (stateData.registration_ends_at && new Date(stateData.registration_ends_at).getTime() <= Date.now())

        if (isExpired) {
            setStatus('error')
            setErrorMsg('⛔ Registration is CLOSED! The timer has expired and tickets are locked.')
            supabase.from('event_state').update({ status: 'registration_closed' }).eq('id', 1).then(() => {})
            return
        }

        const { data, error } = await supabase
            .from('participants')
            .insert([{ name: cleanName, email: cleanEmail }])
            .select()

        if (error) {
            if (error.code === '23505') {
                // Email is already registered in database
                const passData = {
                    name: cleanName,
                    email: cleanEmail,
                    registeredAt: new Date().toISOString(),
                }
                setRegisteredPass(passData)
                try {
                    localStorage.setItem(LOCAL_STORAGE_PASS_KEY, JSON.stringify(passData))
                } catch (_) {}
                setStatus('success')
            } else {
                setStatus('error')
                setErrorMsg('Registration is currently closed or a connection error occurred.')
            }
        } else {
            sound.playSparkle()
            const passData = {
                name: cleanName,
                email: cleanEmail,
                id: data?.[0]?.id,
                registeredAt: new Date().toISOString(),
            }
            setRegisteredPass(passData)
            try {
                localStorage.setItem(LOCAL_STORAGE_PASS_KEY, JSON.stringify(passData))
            } catch (_) {}
            setStatus('success')
        }
    }

    // Success Screen: Displays the user's single confirmed lucky ticket
    if (status === 'success' && registeredPass) {
        return (
            <div className="glass-panel gold-glow-border" style={styles.card}>
                <div style={styles.successBadge}>🎉</div>
                <h2 className="font-display gold-text" style={styles.successTitle}>
                    YOU'RE IN THE DRAW!
                </h2>

                {/* Confirmed Lucky Ticket Box */}
                <div style={styles.ticketBox}>
                    <div style={styles.ticketHeader}>
                        🎫 OFFICIAL LUCKY DRAW TICKET
                    </div>
                    <div style={styles.participantName}>{registeredPass.name}</div>
                    <div style={styles.participantEmail}>{registeredPass.email}</div>
                    <div style={styles.ticketStatusPill}>🟢 TICKET LOCKED IN DRUM</div>
                </div>

                <p style={styles.successText}>
                    Your ticket is locked in the live stage drum. Keep your eye on the main stage screen when the spin begins!
                </p>
            </div>
        )
    }

    // Entry Form Screen
    return (
        <div className="glass-panel neon-glow-border" style={styles.card}>
            <div style={styles.formHeader}>
                <span style={styles.headerIcon}>🎟️</span>
                <h2 className="font-display" style={styles.title}>
                    ENTER LUCKY DRAW
                </h2>
                <p style={styles.subtitle}>Enter your details below to claim your official lucky ticket</p>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
                <div style={styles.inputGroup}>
                    <label style={styles.label}>FULL NAME</label>
                    <input
                        type="text"
                        placeholder="e.g. Rahul Sharma"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        style={styles.input}
                        required
                        disabled={status === 'submitting'}
                    />
                </div>

                <div style={styles.inputGroup}>
                    <label style={styles.label}>EMAIL ADDRESS</label>
                    <input
                        type="email"
                        placeholder="e.g. rahul@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={styles.input}
                        required
                        disabled={status === 'submitting'}
                    />
                </div>

                <button
                    type="submit"
                    className="btn-party btn-gold"
                    style={styles.submitBtn}
                    disabled={status === 'submitting'}
                >
                    {status === 'submitting' ? (
                        <>⚡ Registering Ticket...</>
                    ) : (
                        <>🎰 Get Lucky Ticket</>
                    )}
                </button>

                {status === 'error' && (
                    <div style={styles.errorBanner}>
                        {errorMsg}
                    </div>
                )}
            </form>
        </div>
    )
}

const styles = {
    card: {
        width: '100%',
        maxWidth: '430px',
        padding: '2rem 1.4rem',
        textAlign: 'center',
        margin: '0 auto',
        boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
        boxSizing: 'border-box',
    },
    formHeader: {
        marginBottom: '1.4rem',
    },
    headerIcon: {
        fontSize: '2.2rem',
        display: 'inline-block',
        marginBottom: '0.3rem',
    },
    title: {
        fontSize: 'clamp(1.25rem, 4.2vw, 1.6rem)',
        fontWeight: 800,
        letterSpacing: '0.5px',
        color: 'var(--text-main, #fff)',
        marginBottom: '0.25rem',
    },
    subtitle: {
        fontSize: '0.78rem',
        color: 'var(--text-muted, #94a3b8)',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.9rem',
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        textAlign: 'left',
        gap: '0.3rem',
    },
    label: {
        fontSize: '0.68rem',
        fontWeight: 800,
        letterSpacing: '1px',
        color: '#ffd700',
    },
    input: {
        padding: '0.75rem 0.9rem',
        fontSize: '16px', // 16px prevents iOS auto-zoom
        borderRadius: '12px',
        border: '1px solid var(--border-glass, rgba(255, 255, 255, 0.15))',
        background: 'var(--bg-card-inner, rgba(10, 8, 24, 0.8))',
        color: 'var(--text-main, #fff)',
        outline: 'none',
        transition: 'all 0.2s ease',
        width: '100%',
        boxSizing: 'border-box',
    },
    submitBtn: {
        width: '100%',
        marginTop: '0.2rem',
        padding: '0.85rem',
        fontSize: '0.92rem',
    },
    errorBanner: {
        background: 'rgba(255, 51, 102, 0.15)',
        border: '1px solid rgba(255, 51, 102, 0.4)',
        color: '#ff6b8b',
        padding: '0.55rem',
        borderRadius: '10px',
        fontSize: '0.78rem',
        fontWeight: 600,
    },
    successBadge: {
        fontSize: '2.5rem',
        marginBottom: '0.2rem',
        animation: 'pulseGlow 2s infinite',
    },
    successTitle: {
        fontSize: 'clamp(1.2rem, 4.5vw, 1.55rem)',
        fontWeight: 900,
        marginBottom: '0.7rem',
    },
    ticketBox: {
        background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.14), rgba(0, 240, 255, 0.08))',
        border: '1.5px dashed rgba(255, 215, 0, 0.5)',
        borderRadius: '16px',
        padding: '1.2rem 1rem',
        marginBottom: '1rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.3rem',
    },
    ticketHeader: {
        fontSize: '0.65rem',
        fontWeight: 800,
        letterSpacing: '1.5px',
        color: '#ffd700',
    },
    participantName: {
        fontSize: '1.3rem',
        fontWeight: 900,
        color: '#fff',
        wordBreak: 'break-word',
    },
    participantEmail: {
        fontSize: '0.8rem',
        color: '#cbd5e1',
        fontFamily: "'JetBrains Mono', monospace",
        wordBreak: 'break-all',
    },
    ticketStatusPill: {
        marginTop: '0.4rem',
        background: 'rgba(0, 255, 136, 0.15)',
        border: '1px solid rgba(0, 255, 136, 0.4)',
        color: '#00ff88',
        fontSize: '0.68rem',
        fontWeight: 800,
        padding: '0.25rem 0.65rem',
        borderRadius: '999px',
        letterSpacing: '0.5px',
    },
    successText: {
        fontSize: '0.82rem',
        color: '#cbd5e1',
        lineHeight: 1.5,
        margin: '0.5rem 0 0',
    },
}