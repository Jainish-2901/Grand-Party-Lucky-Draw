import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { sound } from '../utils/audioEngine'
import { getDeviceProfilesFromCookie, saveDeviceProfilesToCookie } from '../utils/cookieStorage'

export default function RegistrationForm() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [status, setStatus] = useState('idle') // idle | submitting | success | error
    const [errorMsg, setErrorMsg] = useState('')
    const [savedProfiles, setSavedProfiles] = useState([])
    const [activeProfileIndex, setActiveProfileIndex] = useState(0)

    // 1. Load profiles registered from this device from 1-day cookie on mount
    useEffect(() => {
        try {
            const profiles = getDeviceProfilesFromCookie()
            if (Array.isArray(profiles) && profiles.length > 0) {
                setSavedProfiles(profiles)
                setActiveProfileIndex(profiles.length - 1) // default to latest ticket
                setStatus('success')
            }
        } catch (e) {
            console.warn('Error reading cookie profiles:', e)
        }
    }, [])

    const saveProfilesToStorage = (updatedList) => {
        saveDeviceProfilesToCookie(updatedList)
    }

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
            // Auto transition state if closed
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
                const existingIndex = savedProfiles.findIndex((p) => p.email === cleanEmail)
                if (existingIndex !== -1) {
                    setActiveProfileIndex(existingIndex)
                } else {
                    const newEntry = { name: cleanName, email: cleanEmail, registeredAt: new Date().toISOString() }
                    const updated = [...savedProfiles, newEntry]
                    setSavedProfiles(updated)
                    saveProfilesToStorage(updated)
                    setActiveProfileIndex(updated.length - 1)
                }
                setStatus('success')
            } else {
                setStatus('error')
                setErrorMsg('Registration is currently closed or a connection error occurred.')
            }
        } else {
            sound.playSparkle()
            const newEntry = {
                name: cleanName,
                email: cleanEmail,
                id: data?.[0]?.id,
                registeredAt: new Date().toISOString(),
            }
            const updated = [...savedProfiles, newEntry]
            setSavedProfiles(updated)
            saveProfilesToStorage(updated)
            setActiveProfileIndex(updated.length - 1)
            setStatus('success')
        }
    }

    const handleRegisterAnother = () => {
        sound.playClick()
        setName('')
        setEmail('')
        setStatus('idle')
        setErrorMsg('')
    }

    const handleSelectProfile = (index) => {
        sound.playClick()
        setActiveProfileIndex(index)
    }

    // Success Screen: Displays the active ticket + profile switcher pills
    if (status === 'success') {
        const activeProfile = savedProfiles[activeProfileIndex] || { name, email }

        return (
            <div className="glass-panel gold-glow-border" style={styles.card}>
                <div style={styles.successBadge}>🎉</div>
                <h2 className="font-display gold-text" style={styles.successTitle}>
                    YOU'RE IN THE DRAW!
                </h2>

                {/* Profile Switcher (When multiple guests registered on this device) */}
                {savedProfiles.length > 1 && (
                    <div style={styles.profileSwitcherBox}>
                        <div style={styles.profileSwitcherLabel}>
                            👥 REGISTERED PASSES ON THIS DEVICE ({savedProfiles.length})
                        </div>
                        <div style={styles.profilePillsRow}>
                            {savedProfiles.map((p, idx) => {
                                const isSelected = idx === activeProfileIndex
                                return (
                                    <button
                                        key={idx}
                                        onClick={() => handleSelectProfile(idx)}
                                        style={{
                                            ...styles.profilePill,
                                            ...(isSelected ? styles.activeProfilePill : {}),
                                        }}
                                    >
                                        <span style={styles.pillIcon}>{isSelected ? '👑' : '👤'}</span>
                                        <span style={styles.pillName}>{p.name}</span>
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* Active Ticket Card */}
                <div style={styles.ticketBox}>
                    <div style={styles.ticketHeader}>
                        🎫 PASS #{activeProfileIndex + 1} OF {Math.max(1, savedProfiles.length)}
                    </div>
                    <div style={styles.participantName}>{activeProfile.name}</div>
                    <div style={styles.participantEmail}>{activeProfile.email}</div>
                    <div style={styles.ticketStatusPill}>🟢 TICKET LOCKED IN DRUM</div>
                </div>

                <p style={styles.successText}>
                    All registered passes on this device are active in the live drum. Watch the big screen when the spin starts!
                </p>

                <button
                    onClick={handleRegisterAnother}
                    style={styles.anotherBtn}
                >
                    + Register Another Guest Ticket
                </button>
            </div>
        )
    }

    // Entry Form Screen
    return (
        <div className="glass-panel neon-glow-border" style={styles.card}>
            {/* If user previously registered passes, let them go back to their tickets */}
            {savedProfiles.length > 0 && (
                <div style={styles.backBar}>
                    <button
                        onClick={() => {
                            sound.playClick()
                            setStatus('success')
                        }}
                        style={styles.backBtn}
                    >
                        ← View My Registered Passes ({savedProfiles.length})
                    </button>
                </div>
            )}

            <div style={styles.formHeader}>
                <span style={styles.headerIcon}>🎟️</span>
                <h2 className="font-display" style={styles.title}>
                    ENTER LUCKY DRAW
                </h2>
                <p style={styles.subtitle}>Enter guest details below to claim a lucky ticket</p>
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
    backBar: {
        marginBottom: '0.8rem',
        textAlign: 'left',
    },
    backBtn: {
        background: 'transparent',
        border: 'none',
        color: '#00f0ff',
        fontSize: '0.8rem',
        fontWeight: 700,
        cursor: 'pointer',
        padding: '0.2rem 0',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.3rem',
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
    profileSwitcherBox: {
        background: 'rgba(255, 255, 255, 0.04)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '14px',
        padding: '0.65rem 0.5rem',
        marginBottom: '0.8rem',
    },
    profileSwitcherLabel: {
        fontSize: '0.65rem',
        fontWeight: 800,
        letterSpacing: '1px',
        color: '#94a3b8',
        marginBottom: '0.4rem',
    },
    profilePillsRow: {
        display: 'flex',
        gap: '0.35rem',
        justifyContent: 'center',
        flexWrap: 'wrap',
    },
    profilePill: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.3rem',
        background: 'rgba(255, 255, 255, 0.06)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        color: '#cbd5e1',
        padding: '0.3rem 0.65rem',
        borderRadius: '999px',
        cursor: 'pointer',
        fontSize: '0.72rem',
        fontWeight: 700,
        transition: 'all 0.2s ease',
        touchAction: 'manipulation',
    },
    activeProfilePill: {
        background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.25), rgba(255, 107, 107, 0.15))',
        border: '1px solid rgba(255, 215, 0, 0.7)',
        color: '#ffd700',
        boxShadow: '0 0 12px rgba(255, 215, 0, 0.3)',
    },
    pillIcon: {
        fontSize: '0.75rem',
    },
    pillName: {
        maxWidth: '100px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
    },
    ticketBox: {
        background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.14), rgba(0, 240, 255, 0.08))',
        border: '1.5px dashed rgba(255, 215, 0, 0.5)',
        borderRadius: '16px',
        padding: '0.95rem 0.85rem',
        marginBottom: '0.85rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.25rem',
    },
    ticketHeader: {
        fontSize: '0.65rem',
        fontWeight: 800,
        letterSpacing: '1.5px',
        color: '#ffd700',
    },
    participantName: {
        fontSize: '1.15rem',
        fontWeight: 900,
        color: '#fff',
        wordBreak: 'break-word',
    },
    participantEmail: {
        fontSize: '0.75rem',
        color: '#cbd5e1',
        fontFamily: "'JetBrains Mono', monospace",
        wordBreak: 'break-all',
    },
    ticketStatusPill: {
        marginTop: '0.4rem',
        fontSize: '0.72rem',
        fontWeight: 800,
        color: '#00f260',
        background: 'rgba(0, 242, 96, 0.15)',
        border: '1px solid rgba(0, 242, 96, 0.35)',
        padding: '0.2rem 0.6rem',
        borderRadius: '999px',
    },
    successText: {
        fontSize: '0.82rem',
        color: 'var(--text-muted, #94a3b8)',
        lineHeight: 1.45,
        marginBottom: '1.2rem',
    },
    anotherBtn: {
        background: 'rgba(255, 255, 255, 0.06)',
        border: '1px solid rgba(255, 215, 0, 0.35)',
        color: '#ffd700',
        padding: '0.65rem 1.2rem',
        borderRadius: '10px',
        cursor: 'pointer',
        fontWeight: 600,
        fontSize: '0.82rem',
        minHeight: '42px',
        touchAction: 'manipulation',
    },
}