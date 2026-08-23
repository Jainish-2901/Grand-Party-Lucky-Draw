import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function WinnersLog({ eventState }) {
    const [logs, setLogs] = useState([])
    const [participantCount, setParticipantCount] = useState(0)
    const [currentWinner, setCurrentWinner] = useState(null)

    const fetchLogsAndCounts = async () => {
        try {
            // 1. Fetch total participants count
            const { count } = await supabase
                .from('participants')
                .select('id', { count: 'exact' })
            if (count !== null && count !== undefined) {
                setParticipantCount(count)
            }

            // 2. Fetch winners_log directly (avoids PostgREST join relationship errors)
            const { data: logsData, error: logsError } = await supabase
                .from('winners_log')
                .select('*')
                .order('created_at', { ascending: false })

            if (logsError) {
                console.warn('Error fetching winners_log:', logsError.message)
                return
            }

            if (logsData && logsData.length > 0) {
                const participantIds = [...new Set(logsData.map((l) => l.participant_id).filter(Boolean))]
                
                let partsMap = {}
                if (participantIds.length > 0) {
                    const { data: partsData } = await supabase
                        .from('participants')
                        .select('id, name, email')
                        .in('id', participantIds)

                    partsMap = (partsData || []).reduce((acc, p) => {
                        acc[p.id] = p
                        return acc
                    }, {})
                }

                const merged = logsData.map((log) => ({
                    ...log,
                    participants: partsMap[log.participant_id] || { name: 'Unknown Participant', email: '' },
                }))
                setLogs(merged)
            } else {
                setLogs([])
            }
        } catch (err) {
            console.error('fetchLogsAndCounts error:', err)
        }
    }

    // Fetch active winner if present in eventState
    useEffect(() => {
        const winnerId = eventState?.current_winner_id
        if (winnerId) {
            supabase
                .from('participants')
                .select('name, email')
                .eq('id', winnerId)
                .single()
                .then(({ data }) => {
                    if (data) setCurrentWinner(data)
                })
        } else {
            setCurrentWinner(null)
        }
    }, [eventState?.current_winner_id])

    useEffect(() => {
        fetchLogsAndCounts()

        const channel = supabase
            .channel('winners_log_sync_channel')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'winners_log' }, fetchLogsAndCounts)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'participants' }, fetchLogsAndCounts)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'event_state' }, fetchLogsAndCounts)
            .subscribe()

        return () => supabase.removeChannel(channel)
    }, [])

    const isResultDeclared = eventState?.status === 'result_declared'

    return (
        <div className="glass-panel" style={styles.card}>
            <div style={styles.header}>
                <div style={styles.titleGroup}>
                    <span style={styles.icon}>📜</span>
                    <div>
                        <h3 style={styles.title}>WINNERS HISTORY & AUDIT</h3>
                        <span style={styles.subTitle}>Round logs and event records</span>
                    </div>
                </div>
                <div style={styles.statBadge}>
                    Total Registered: <strong>{participantCount}</strong>
                </div>
            </div>

            {/* Current Active Round Winner Pill */}
            {isResultDeclared && currentWinner && (
                <div style={styles.activeWinnerBox}>
                    <div style={styles.activeLabel}>👑 CURRENT ROUND #{eventState.round_number || 1} WINNER</div>
                    <div style={styles.activeInfo}>
                        <span style={styles.activeName}>{currentWinner.name}</span>
                        <span style={styles.activeEmail}>({currentWinner.email})</span>
                        <span style={styles.pendingBadge}>⚡ ACTIVE ON STAGE</span>
                    </div>
                </div>
            )}

            {logs.length === 0 && !currentWinner ? (
                <div style={styles.emptyState}>
                    <span>🎲</span> No winners drawn yet. Start with Step 1 & 3 when ready!
                </div>
            ) : (
                <div style={styles.list}>
                    {logs.map((log, i) => {
                        const isConfirmed = log.outcome === 'confirmed'
                        const isAbsent = log.outcome === 'absent'
                        const time = new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

                        return (
                            <div key={log.id || i} style={styles.logItem}>
                                <div style={styles.roundCol}>
                                    <span style={styles.roundPill}>ROUND #{log.round_number}</span>
                                    <span style={styles.timeText}>{time}</span>
                                </div>

                                <div style={styles.nameCol}>
                                    <div style={styles.winnerName}>{log.participants?.name || 'Winner Selected'}</div>
                                    <div style={styles.winnerEmail}>{log.participants?.email || ''}</div>
                                </div>

                                <div style={{
                                    ...styles.statusBadge,
                                    background: isConfirmed ? 'rgba(0, 242, 96, 0.15)' : 'rgba(255, 51, 102, 0.15)',
                                    borderColor: isConfirmed ? 'rgba(0, 242, 96, 0.4)' : 'rgba(255, 51, 102, 0.4)',
                                    color: isConfirmed ? '#00f260' : '#ff3366',
                                }}>
                                    {isConfirmed ? '🏆 CONFIRMED' : isAbsent ? '❌ ABSENT' : log.outcome?.toUpperCase()}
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
        boxSizing: 'border-box',
        width: '100%',
        marginBottom: '1.5rem',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.2rem',
        flexWrap: 'wrap',
        gap: '0.6rem',
    },
    titleGroup: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
    },
    icon: {
        fontSize: '1.3rem',
    },
    title: {
        fontSize: '0.95rem',
        fontWeight: 800,
        letterSpacing: '0.5px',
        color: 'var(--text-main, #fff)',
        margin: 0,
    },
    subTitle: {
        fontSize: '0.72rem',
        color: '#94a3b8',
    },
    statBadge: {
        fontSize: '0.78rem',
        color: '#ffd700',
        background: 'rgba(255, 215, 0, 0.1)',
        border: '1px solid rgba(255, 215, 0, 0.3)',
        padding: '0.3rem 0.75rem',
        borderRadius: '999px',
    },
    activeWinnerBox: {
        background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.18), rgba(0, 240, 255, 0.1))',
        border: '1px solid rgba(255, 215, 0, 0.4)',
        borderRadius: '12px',
        padding: '0.8rem 1rem',
        marginBottom: '1rem',
    },
    activeLabel: {
        fontSize: '0.7rem',
        fontWeight: 800,
        color: '#ffd700',
        letterSpacing: '1px',
        marginBottom: '0.2rem',
    },
    activeInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        flexWrap: 'wrap',
    },
    activeName: {
        fontSize: '1rem',
        fontWeight: 900,
        color: '#fff',
    },
    activeEmail: {
        fontSize: '0.78rem',
        color: '#cbd5e1',
        fontFamily: "'JetBrains Mono', monospace",
    },
    pendingBadge: {
        fontSize: '0.68rem',
        fontWeight: 800,
        color: '#00f0ff',
        background: 'rgba(0, 240, 255, 0.2)',
        border: '1px solid rgba(0, 240, 255, 0.4)',
        padding: '0.15rem 0.5rem',
        borderRadius: '999px',
    },
    emptyState: {
        textAlign: 'center',
        padding: '2rem 1rem',
        color: 'var(--text-muted, #94a3b8)',
        fontSize: '0.88rem',
    },
    list: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.6rem',
        maxHeight: '380px',
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        WebkitOverflowScrolling: 'touch',
    },
    logItem: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.85rem 1rem',
        background: 'rgba(255, 255, 255, 0.04)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '12px',
        gap: '0.6rem',
        flexWrap: 'wrap',
    },
    roundCol: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.15rem',
    },
    roundPill: {
        fontSize: '0.7rem',
        fontWeight: 800,
        color: '#00f0ff',
    },
    timeText: {
        fontSize: '0.68rem',
        color: '#64748b',
    },
    nameCol: {
        flex: '1 1 160px',
        minWidth: 0,
    },
    winnerName: {
        fontSize: '0.95rem',
        fontWeight: 800,
        color: 'var(--text-main, #fff)',
        wordBreak: 'break-word',
    },
    winnerEmail: {
        fontSize: '0.75rem',
        color: 'var(--text-muted, #94a3b8)',
        wordBreak: 'break-all',
    },
    statusBadge: {
        fontSize: '0.72rem',
        fontWeight: 800,
        padding: '0.35rem 0.7rem',
        borderRadius: '999px',
        border: '1px solid',
    },
}