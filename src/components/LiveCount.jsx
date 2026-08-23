import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function LiveCount() {
    const [count, setCount] = useState(0)

    useEffect(() => {
        const fetchCount = async () => {
            const { count: total } = await supabase
                .from('participants')
                .select('*', { count: 'exact', head: true })
            setCount(total || 0)
        }

        fetchCount()

        const channel = supabase
            .channel('participants_count_channel')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'participants' },
                () => fetchCount()
            )
            .subscribe()

        return () => supabase.removeChannel(channel)
    }, [])

    return (
        <div style={styles.badge}>
            <div style={styles.pulseDot} />
            <span style={styles.icon}>👥</span>
            <span style={styles.countNumber}>{count}</span>
            <span style={styles.label}>GUESTS REGISTERED</span>
        </div>
    )
}

const styles = {
    badge: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.6rem',
        background: 'rgba(15, 14, 30, 0.7)',
        border: '1px solid rgba(0, 240, 255, 0.3)',
        padding: '0.5rem 1.2rem',
        borderRadius: '999px',
        boxShadow: '0 4px 20px rgba(0, 240, 255, 0.15)',
    },
    pulseDot: {
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        background: '#00f0ff',
        boxShadow: '0 0 10px #00f0ff',
        animation: 'pulseGlow 2s infinite',
    },
    icon: {
        fontSize: '1rem',
    },
    countNumber: {
        fontSize: '1.2rem',
        fontWeight: 900,
        color: '#00f0ff',
        fontFamily: "'JetBrains Mono', monospace",
    },
    label: {
        fontSize: '0.75rem',
        fontWeight: 700,
        letterSpacing: '1.2px',
        color: '#cbd5e1',
    },
}