import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { sound } from '../utils/audioEngine'

export default function ParticipantsList({ currentWinnerId }) {
    const [participants, setParticipants] = useState([])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)

    const fetchParticipants = async () => {
        const { data, error } = await supabase
            .from('participants')
            .select('*')
            .order('registered_at', { ascending: false })

        if (!error && data) {
            setParticipants(data)
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchParticipants()

        const channel = supabase
            .channel('participants_admin_list')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'participants' }, fetchParticipants)
            .subscribe()

        return () => supabase.removeChannel(channel)
    }, [])

    const toggleDisqualify = async (p) => {
        sound.playClick()
        const newStatus = !p.is_disqualified
        await supabase
            .from('participants')
            .update({ is_disqualified: newStatus })
            .eq('id', p.id)
        fetchParticipants()
    }

    const filtered = participants.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.email.toLowerCase().includes(search.toLowerCase())
    )

    const currentWinner = participants.find((p) => p.id === currentWinnerId)

    return (
        <div className="glass-panel" style={styles.card}>
            {/* Header */}
            <div style={styles.header}>
                <div style={styles.titleGroup}>
                    <span style={styles.icon}>📋</span>
                    <div>
                        <h3 style={styles.title}>LIVE REGISTERED GUESTS</h3>
                        <span style={styles.subTitle}>Total: {participants.length} Attendees</span>
                    </div>
                </div>

                <div style={styles.searchBox}>
                    <span style={styles.searchIcon}>🔍</span>
                    <input
                        type="text"
                        placeholder="Search name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={styles.searchInput}
                    />
                </div>
            </div>

            {/* Current Winner Spotlight Card */}
            {currentWinner && (
                <div style={styles.winnerSpotlight}>
                    <div style={styles.winnerBadge}>👑 CURRENT ROUND WINNER</div>
                    <div style={styles.winnerInfo}>
                        <div style={styles.winnerName}>{currentWinner.name}</div>
                        <div style={styles.winnerEmail}>{currentWinner.email}</div>
                    </div>
                </div>
            )}

            {/* List */}
            {loading ? (
                <div style={styles.empty}>Loading participants...</div>
            ) : filtered.length === 0 ? (
                <div style={styles.empty}>
                    {search ? 'No matching participants found.' : 'No participants registered yet.'}
                </div>
            ) : (
                <div style={styles.listContainer}>
                    {filtered.map((p, index) => {
                        const isWin = p.id === currentWinnerId || p.has_won
                        const isDisq = p.is_disqualified
                        const regTime = new Date(p.registered_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

                        return (
                            <div
                                key={p.id}
                                style={{
                                    ...styles.row,
                                    ...(isWin ? styles.winnerRow : {}),
                                    ...(isDisq ? styles.disqualifiedRow : {}),
                                }}
                            >
                                <div style={styles.leftCol}>
                                    <span style={styles.indexNum}>#{filtered.length - index}</span>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={styles.name}>{p.name}</div>
                                        <div style={styles.email}>
                                            <span style={styles.emailText}>{p.email}</span> • <span style={styles.time}>{regTime}</span>
                                        </div>
                                    </div>
                                </div>

                                <div style={styles.rightCol}>
                                    {isWin && (
                                        <span style={styles.wonBadge}>🏆 WINNER</span>
                                    )}
                                    {isDisq && (
                                        <span style={styles.disqBadge}>🚫 DISQUALIFIED</span>
                                    )}
                                    {!isWin && !isDisq && (
                                        <span style={styles.eligibleBadge}>🎟️ IN DRUM</span>
                                    )}

                                    <button
                                        onClick={() => toggleDisqualify(p)}
                                        style={isDisq ? styles.reinstateBtn : styles.disqBtn}
                                        title={isDisq ? 'Reinstate participant' : 'Disqualify participant'}
                                    >
                                        {isDisq ? 'Reinstate' : 'Disqualify'}
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

const styles = {
    card: {
        padding: '1.6rem 1.2rem',
        borderRadius: '20px',
        border: '1px solid var(--border-glass, rgba(255, 255, 255, 0.1))',
        background: 'var(--bg-card, rgba(15, 14, 30, 0.85))',
        marginBottom: '1.5rem',
        boxSizing: 'border-box',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.2rem',
        flexWrap: 'wrap',
        gap: '0.8rem',
    },
    titleGroup: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
    },
    icon: {
        fontSize: '1.4rem',
    },
    title: {
        fontSize: '1rem',
        fontWeight: 800,
        color: 'var(--text-main, #fff)',
        margin: 0,
    },
    subTitle: {
        fontSize: '0.75rem',
        color: '#ffae19',
        fontWeight: 700,
    },
    searchBox: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        width: '100%',
        maxWidth: '320px',
    },
    searchIcon: {
        position: 'absolute',
        left: '10px',
        fontSize: '0.8rem',
        color: '#94a3b8',
    },
    searchInput: {
        padding: '0.55rem 0.8rem 0.55rem 2rem',
        borderRadius: '10px',
        border: '1px solid var(--border-glass, rgba(255, 255, 255, 0.15))',
        background: 'var(--bg-card-inner, rgba(10, 8, 24, 0.8))',
        color: 'var(--text-main, #fff)',
        fontSize: '16px',
        outline: 'none',
        width: '100%',
        boxSizing: 'border-box',
    },
    winnerSpotlight: {
        background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.18), rgba(255, 0, 128, 0.1))',
        border: '1px solid rgba(255, 215, 0, 0.4)',
        borderRadius: '14px',
        padding: '0.9rem 1.1rem',
        marginBottom: '1.2rem',
        boxShadow: '0 0 20px rgba(255, 215, 0, 0.2)',
    },
    winnerBadge: {
        fontSize: '0.72rem',
        fontWeight: 800,
        letterSpacing: '1px',
        color: '#ffd700',
        marginBottom: '0.25rem',
    },
    winnerInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
        flexWrap: 'wrap',
    },
    winnerName: {
        fontSize: '1.15rem',
        fontWeight: 900,
        color: '#fff',
    },
    winnerEmail: {
        fontSize: '0.82rem',
        color: '#cbd5e1',
        fontFamily: "'JetBrains Mono', monospace",
        wordBreak: 'break-all',
    },
    listContainer: {
        maxHeight: '380px',
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        WebkitOverflowScrolling: 'touch',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        paddingRight: '0.2rem',
    },
    row: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.75rem 0.9rem',
        background: 'rgba(255, 255, 255, 0.04)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '12px',
        flexWrap: 'wrap',
        gap: '0.6rem',
    },
    winnerRow: {
        background: 'rgba(255, 215, 0, 0.12)',
        borderColor: 'rgba(255, 215, 0, 0.4)',
    },
    disqualifiedRow: {
        opacity: 0.6,
        background: 'rgba(255, 51, 102, 0.08)',
        borderColor: 'rgba(255, 51, 102, 0.25)',
    },
    leftCol: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
        flex: '1 1 200px',
        minWidth: 0,
    },
    indexNum: {
        fontSize: '0.75rem',
        fontWeight: 800,
        color: '#94a3b8',
        fontFamily: "'JetBrains Mono', monospace",
    },
    name: {
        fontSize: '0.9rem',
        fontWeight: 700,
        color: 'var(--text-main, #fff)',
        wordBreak: 'break-word',
    },
    email: {
        fontSize: '0.72rem',
        color: 'var(--text-muted, #94a3b8)',
        marginTop: '0.1rem',
        wordBreak: 'break-all',
    },
    emailText: {
        wordBreak: 'break-all',
    },
    time: {
        fontSize: '0.68rem',
        color: '#64748b',
    },
    rightCol: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        flexWrap: 'wrap',
    },
    wonBadge: {
        fontSize: '0.68rem',
        fontWeight: 800,
        color: '#ffd700',
        background: 'rgba(255, 215, 0, 0.2)',
        border: '1px solid rgba(255, 215, 0, 0.4)',
        padding: '0.25rem 0.5rem',
        borderRadius: '999px',
    },
    disqBadge: {
        fontSize: '0.68rem',
        fontWeight: 800,
        color: '#ff3366',
        background: 'rgba(255, 51, 102, 0.15)',
        border: '1px solid rgba(255, 51, 102, 0.3)',
        padding: '0.25rem 0.5rem',
        borderRadius: '999px',
    },
    eligibleBadge: {
        fontSize: '0.68rem',
        fontWeight: 800,
        color: '#00f0ff',
        background: 'rgba(0, 240, 255, 0.12)',
        border: '1px solid rgba(0, 240, 255, 0.3)',
        padding: '0.25rem 0.5rem',
        borderRadius: '999px',
    },
    disqBtn: {
        background: 'transparent',
        border: '1px solid rgba(255, 51, 102, 0.35)',
        color: '#ff6b8b',
        padding: '0.3rem 0.6rem',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '0.72rem',
        fontWeight: 600,
        minHeight: '32px',
        touchAction: 'manipulation',
    },
    reinstateBtn: {
        background: 'transparent',
        border: '1px solid rgba(0, 240, 255, 0.35)',
        color: '#00f0ff',
        padding: '0.3rem 0.6rem',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '0.72rem',
        fontWeight: 600,
        minHeight: '32px',
        touchAction: 'manipulation',
    },
    empty: {
        textAlign: 'center',
        padding: '2rem 1rem',
        color: '#94a3b8',
        fontSize: '0.88rem',
    },
}
