import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { sound } from '../utils/audioEngine'

export default function RegistrationForm() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [status, setStatus] = useState('idle') // idle | submitting | success | error
    const [errorMsg, setErrorMsg] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!name.trim() || !email.trim()) return

        sound.playClick()
        setStatus('submitting')

        const { error } = await supabase
            .from('participants')
            .insert([{ name: name.trim(), email: email.trim().toLowerCase() }])

        if (error) {
            setStatus('error')
            if (error.code === '23505') {
                setErrorMsg('⚠️ This email is already registered in the draw!')
            } else {
                setErrorMsg('Registration is currently closed or server error.')
            }
        } else {
            sound.playSparkle()
            setStatus('success')
        }
    }

    if (status === 'success') {
        return (
            <div className="glass-panel gold-glow-border" style={styles.card}>
                <div style={styles.successBadge}>🎉</div>
                <h2 className="font-display gold-text" style={styles.successTitle}>
                    YOU'RE IN THE DRAW!
                </h2>
                <div style={styles.participantName}>{name}</div>
                <p style={styles.successText}>
                    Your ticket is locked in! Keep an eye on the big screen when the spinning starts.
                </p>
                <button
                    onClick={() => {
                        sound.playClick()
                        setName('')
                        setEmail('')
                        setStatus('idle')
                    }}
                    style={styles.anotherBtn}
                >
                    + Register Another Guest
                </button>
            </div>
        )
    }

    return (
        <div className="glass-panel neon-glow-border" style={styles.card}>
            <div style={styles.formHeader}>
                <span style={styles.headerIcon}>🎟️</span>
                <h2 className="font-display" style={styles.title}>
                    ENTER LUCKY DRAW
                </h2>
                <p style={styles.subtitle}>Enter your details below to claim your lucky ticket</p>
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
                        <>⚡ Registering...</>
                    ) : (
                        <>🎰 Get My Lucky Ticket</>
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
        maxWidth: '420px',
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
        fontSize: 'clamp(1.4rem, 5vw, 1.8rem)',
        fontWeight: 800,
        letterSpacing: '0.5px',
        color: 'var(--text-main, #fff)',
        marginBottom: '0.3rem',
    },
    subtitle: {
        fontSize: '0.82rem',
        color: 'var(--text-muted, #94a3b8)',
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
        fontSize: '16px', // 16px prevents iOS browser auto-zoom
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
        marginTop: '0.3rem',
        padding: '0.95rem',
        fontSize: '1rem',
    },
    errorBanner: {
        background: 'rgba(255, 51, 102, 0.15)',
        border: '1px solid rgba(255, 51, 102, 0.4)',
        color: '#ff6b8b',
        padding: '0.65rem',
        borderRadius: '10px',
        fontSize: '0.82rem',
        fontWeight: 600,
    },
    successBadge: {
        fontSize: '3rem',
        marginBottom: '0.4rem',
        animation: 'pulseGlow 2s infinite',
    },
    successTitle: {
        fontSize: 'clamp(1.4rem, 5vw, 1.8rem)',
        fontWeight: 900,
        marginBottom: '0.6rem',
    },
    participantName: {
        fontSize: '1.2rem',
        fontWeight: 800,
        color: '#00f0ff',
        background: 'rgba(0, 240, 255, 0.1)',
        border: '1px dashed rgba(0, 240, 255, 0.3)',
        padding: '0.5rem 1rem',
        borderRadius: '12px',
        display: 'inline-block',
        marginBottom: '0.8rem',
        wordBreak: 'break-word',
    },
    successText: {
        fontSize: '0.88rem',
        color: 'var(--text-muted, #cbd5e1)',
        lineHeight: 1.4,
        marginBottom: '1.2rem',
    },
    anotherBtn: {
        background: 'transparent',
        border: '1px solid rgba(255, 215, 0, 0.4)',
        color: '#ffd700',
        padding: '0.65rem 1.2rem',
        borderRadius: '10px',
        cursor: 'pointer',
        fontWeight: 600,
        fontSize: '0.82rem',
        minHeight: '44px',
        touchAction: 'manipulation',
    },
}