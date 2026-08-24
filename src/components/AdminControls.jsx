import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { sound } from '../utils/audioEngine'
import ConfirmModal from './ConfirmModal'

export default function AdminControls({ eventState, onAbsentRespinTrigger }) {
    const [busy, setBusy] = useState(false)
    const [actionMessage, setActionMessage] = useState('')
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        confirmText: 'Yes, Proceed',
        isDanger: false,
        action: null,
    })

    const showFeedback = (msg) => {
        setActionMessage(msg)
        setTimeout(() => setActionMessage(''), 4000)
    }

    const openConfirm = (title, message, action, isDanger = false, confirmText = 'Yes, Proceed') => {
        sound.playClick()
        setConfirmModal({
            isOpen: true,
            title,
            message,
            confirmText,
            isDanger,
            action,
        })
    }

    const closeConfirm = () => {
        setConfirmModal((prev) => ({ ...prev, isOpen: false }))
    }

    const handleModalConfirm = async () => {
        if (confirmModal.action) {
            closeConfirm()
            await confirmModal.action()
        }
    }

    // --- Action 1: Start Registration (Manual Host Control) ---
    const executeStartRegistration = async () => {
        setBusy(true)
        const { error } = await supabase
            .from('event_state')
            .update({ status: 'registration_open', registration_ends_at: null })
            .eq('id', 1)
        if (error) alert(error.message)
        else showFeedback('🟢 Registration opened! Guests can now scan and register.')
        setBusy(false)
    }

    // --- Action 2: Lock Registration ---
    const executeCloseRegistration = async () => {
        setBusy(true)
        const { error } = await supabase
            .from('event_state')
            .update({ status: 'registration_closed' })
            .eq('id', 1)
        if (error) alert(error.message)
        else showFeedback('🔒 Registration locked!')
        setBusy(false)
    }

    // --- Action 3: Start Spin Wheel (Picks winner immediately, auto-reveals on timer finish) ---
    const executeStartSpin = async () => {
        setBusy(true)
        let { error } = await supabase.rpc('pick_winner')

        if (error) {
            console.warn('RPC pick_winner failed, using client fallback:', error.message)
            const { data: eligible } = await supabase
                .from('participants')
                .select('id, name, email')
                .eq('is_disqualified', false)
                .eq('has_won', false)

            if (!eligible || eligible.length === 0) {
                alert('No eligible participants found in database!')
                setBusy(false)
                return
            }

            const randomIndex = Math.floor(Math.random() * eligible.length)
            const winner = eligible[randomIndex]

            await supabase.from('participants').update({ has_won: false }).eq('has_won', true)
            await supabase.from('participants').update({ has_won: true }).eq('id', winner.id)
            await supabase.from('event_state').update({ current_winner_id: winner.id }).eq('id', 1)
        }

        const spinEndsAt = new Date(Date.now() + 30 * 1000).toISOString() // 30s
        await supabase
            .from('event_state')
            .update({ status: 'spinning', spin_ends_at: spinEndsAt })
            .eq('id', 1)

        showFeedback('🎰 Spinning drum rolling! Will auto-reveal winner in 30s.')
        setBusy(false)
    }

    // --- Action 4: Absent & Re-spin (Disqualifies previous winner & re-spins) ---
    const executeMarkAbsentRespin = async () => {
        setBusy(true)
        const currentWinnerId = eventState?.current_winner_id
        const currentRound = eventState?.round_number || 1

        if (!currentWinnerId) {
            alert('No winner currently selected to mark absent.')
            setBusy(false)
            return
        }

        // 1. Direct insert into winners_log so history ALWAYS records absent
        const { error: logErr } = await supabase.from('winners_log').insert([{
            participant_id: currentWinnerId,
            round_number: currentRound,
            outcome: 'absent',
        }])
        if (logErr) console.warn('winners_log insert warning:', logErr.message)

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
            const winner = eligible[Math.floor(Math.random() * eligible.length)]
            await supabase.from('participants').update({ has_won: true }).eq('id', winner.id)

            const spinEndsAt = new Date(Date.now() + 30 * 1000).toISOString()
            await supabase.from('event_state').update({
                current_winner_id: winner.id,
                round_number: currentRound + 1,
                status: 'spinning',
                spin_ends_at: spinEndsAt,
            }).eq('id', 1)

            showFeedback('🔁 Previous winner marked absent in history! Rolling new 30s spin.')
        } else {
            alert('No eligible participants remaining in the drum!')
        }

        setBusy(false)
    }

    // --- Action 5: Reset Event ---
    const executeResetEvent = async () => {
        setBusy(true)
        await supabase
            .from('participants')
            .update({ has_won: false, is_disqualified: false })
            .neq('id', '00000000-0000-0000-0000-000000000000')

        await supabase
            .from('event_state')
            .update({
                status: 'waiting',
                registration_ends_at: null,
                spin_ends_at: null,
                current_winner_id: null,
                round_number: 1,
            })
            .eq('id', 1)

        showFeedback('♻️ Event reset to initial state.')
        setBusy(false)
    }

    const status = eventState?.status || 'waiting'

    return (
        <div className="glass-panel" style={styles.card}>
            {/* Modal for all action confirmations */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                confirmText={confirmModal.confirmText}
                isDanger={confirmModal.isDanger}
                onConfirm={handleModalConfirm}
                onCancel={closeConfirm}
            />

            {/* Status Header */}
            <div style={styles.statusHeader}>
                <div>
                    <span style={styles.statusLabel}>CURRENT STATUS</span>
                    <div style={styles.statusValue}>{status.toUpperCase()}</div>
                </div>
                <div style={styles.roundBadge}>
                    ROUND #{eventState?.round_number || 1}
                </div>
            </div>

            {actionMessage && (
                <div style={styles.actionBanner}>
                    {actionMessage}
                </div>
            )}

            {/* Step Sequence Workflow */}
            <div style={styles.sectionTitle}>🎯 EVENT SEQUENCE STEPS</div>
            <div style={styles.stepGrid}>
                {/* Step 1 */}
                <button
                    style={{
                        ...styles.workflowBtn,
                        ...(status === 'waiting' ? styles.activeStep : {}),
                    }}
                    disabled={busy}
                    onClick={() =>
                        openConfirm(
                            'Open Registration?',
                            'This will unlock the registration form so guests can scan QR and register their tickets. When ready, click Step 2 to manually lock.',
                            executeStartRegistration
                        )
                    }
                >
                    <span style={styles.btnStepNum}>STEP 1</span>
                    <span style={styles.btnTitle}>🟢 Open Registration</span>
                    <span style={styles.btnDesc}>Allows guests to fill name & email</span>
                </button>

                {/* Step 2 */}
                <button
                    style={{
                        ...styles.workflowBtn,
                        ...(status === 'registration_open' ? styles.activeStep : {}),
                    }}
                    disabled={busy}
                    onClick={() =>
                        openConfirm(
                            'Lock Registration?',
                            'This will freeze registrations so no new entries can be added before the spin.',
                            executeCloseRegistration
                        )
                    }
                >
                    <span style={styles.btnStepNum}>STEP 2</span>
                    <span style={styles.btnTitle}>🔒 Lock Registration</span>
                    <span style={styles.btnDesc}>Freezes attendee entries</span>
                </button>

                {/* Step 3 */}
                <button
                    style={{
                        ...styles.workflowBtn,
                        ...styles.btnHighlight,
                        ...(status === 'registration_closed' ? styles.activeStep : {}),
                    }}
                    disabled={busy}
                    onClick={() =>
                        openConfirm(
                            'Start Spin Wheel?',
                            'The drum will shuffle for 30 seconds with sound and then automatically reveal the grand winner on screen!',
                            executeStartSpin
                        )
                    }
                >
                    <span style={styles.btnStepNum}>STEP 3</span>
                    <span style={styles.btnTitle}>🎰 Start Spin (Auto Reveal)</span>
                    <span style={styles.btnDesc}>30s spin + automatic fireworks reveal</span>
                </button>
            </div>

            {/* Winner Verification & Absent Re-spin */}
            <div style={styles.sectionTitle}>🏆 WINNER STAGE VERIFICATION</div>
            <div style={styles.verificationBox}>
                <div style={styles.verifText}>
                    If the selected winner is not present in the room, mark them absent to remove them from the pool and immediately re-spin:
                </div>
                <button
                    style={styles.respinBtn}
                    disabled={busy || status !== 'result_declared'}
                    onClick={() =>
                        openConfirm(
                            'Mark Absent & Re-Spin?',
                            'This will disqualify the current winner, remove them from winning, and immediately start a new 30s spin.',
                            executeMarkAbsentRespin,
                            true,
                            'Yes, Re-Spin Now'
                        )
                    }
                >
                    🔁 Mark Absent & Re-Spin
                </button>
            </div>

            {/* Audio Testing */}
            <div style={styles.sectionTitle}>🔊 STAGE SOUND CHECK</div>
            <div style={styles.soundCheckGrid}>
                <button
                    style={styles.audioTestBtn}
                    onClick={() => sound.playSpinTick(600)}
                >
                    🎵 Spin Tick
                </button>
                <button
                    style={styles.audioTestBtn}
                    onClick={() => sound.playCountdownBeep(true)}
                >
                    ⏱️ Beep
                </button>
                <button
                    style={styles.audioTestBtn}
                    onClick={() => sound.playFanfare()}
                >
                    🎺 Fanfare
                </button>
            </div>

            {/* Danger Zone: Reset Everything */}
            <div style={styles.dangerSection}>
                <button
                    style={styles.resetBtn}
                    disabled={busy}
                    onClick={() =>
                        openConfirm(
                            'Reset All Rounds & Event?',
                            'This will wipe all winner records, reinstate disqualified users, and return to Round 1 Waiting state.',
                            executeResetEvent,
                            true,
                            'Yes, Reset All'
                        )
                    }
                >
                    ♻️ Reset All Rounds & Participants
                </button>
            </div>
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
        width: '100%',
    },
    statusHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(255, 215, 0, 0.08)',
        border: '1px solid rgba(255, 215, 0, 0.3)',
        borderRadius: '14px',
        padding: '1rem 1.2rem',
        marginBottom: '1.2rem',
        flexWrap: 'wrap',
        gap: '0.6rem',
    },
    statusLabel: {
        fontSize: '0.72rem',
        fontWeight: 800,
        letterSpacing: '1px',
        color: '#ffae19',
    },
    statusValue: {
        fontSize: '1.25rem',
        fontWeight: 900,
        color: '#ffd700',
        fontFamily: "'JetBrains Mono', monospace",
        marginTop: '0.15rem',
    },
    roundBadge: {
        fontSize: '0.85rem',
        fontWeight: 800,
        background: 'rgba(121, 40, 202, 0.4)',
        border: '1px solid rgba(121, 40, 202, 0.7)',
        color: '#d8b4fe',
        padding: '0.4rem 0.8rem',
        borderRadius: '10px',
    },
    actionBanner: {
        background: 'rgba(0, 240, 255, 0.15)',
        border: '1px solid rgba(0, 240, 255, 0.4)',
        color: '#00f0ff',
        padding: '0.65rem 1rem',
        borderRadius: '12px',
        fontSize: '0.85rem',
        fontWeight: 700,
        marginBottom: '1.2rem',
        textAlign: 'center',
    },
    sectionTitle: {
        fontSize: '0.75rem',
        fontWeight: 800,
        letterSpacing: '1.5px',
        color: 'var(--text-muted, #94a3b8)',
        marginBottom: '0.8rem',
        marginTop: '1rem',
    },
    stepGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '0.8rem',
        marginBottom: '1.2rem',
    },
    workflowBtn: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        padding: '1rem',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '14px',
        color: 'var(--text-main, #fff)',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all 0.2s ease',
        minHeight: '80px',
        boxSizing: 'border-box',
        width: '100%',
        touchAction: 'manipulation',
    },
    activeStep: {
        background: 'rgba(255, 215, 0, 0.15)',
        borderColor: '#ffd700',
        boxShadow: '0 0 15px rgba(255, 215, 0, 0.2)',
    },
    btnHighlight: {
        background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.15), rgba(255, 0, 128, 0.15))',
    },
    btnStepNum: {
        fontSize: '0.65rem',
        fontWeight: 800,
        letterSpacing: '1px',
        color: '#ffae19',
        marginBottom: '0.15rem',
    },
    btnTitle: {
        fontSize: '0.9rem',
        fontWeight: 800,
        marginBottom: '0.2rem',
    },
    btnDesc: {
        fontSize: '0.75rem',
        color: 'var(--text-muted, #94a3b8)',
        lineHeight: 1.3,
    },
    verificationBox: {
        padding: '1rem',
        background: 'rgba(255, 51, 102, 0.08)',
        border: '1px solid rgba(255, 51, 102, 0.3)',
        borderRadius: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.8rem',
        marginBottom: '1.2rem',
        boxSizing: 'border-box',
        width: '100%',
    },
    verifText: {
        fontSize: '0.82rem',
        color: 'var(--text-main, #fff)',
        lineHeight: 1.4,
    },
    respinBtn: {
        padding: '0.8rem 1.2rem',
        borderRadius: '12px',
        border: 'none',
        background: 'linear-gradient(135deg, #f857a6, #ff5858)',
        color: '#fff',
        fontWeight: 800,
        fontSize: '0.9rem',
        cursor: 'pointer',
        boxShadow: '0 4px 15px rgba(248, 87, 166, 0.3)',
        width: '100%',
        minHeight: '46px',
        touchAction: 'manipulation',
    },
    soundCheckGrid: {
        display: 'flex',
        gap: '0.6rem',
        flexWrap: 'wrap',
        marginBottom: '1.2rem',
    },
    audioTestBtn: {
        background: 'rgba(0, 240, 255, 0.1)',
        border: '1px solid rgba(0, 240, 255, 0.3)',
        color: '#00f0ff',
        padding: '0.55rem 0.85rem',
        borderRadius: '10px',
        cursor: 'pointer',
        fontSize: '0.78rem',
        fontWeight: 700,
        flex: '1 1 90px',
        minHeight: '38px',
        touchAction: 'manipulation',
    },
    dangerSection: {
        marginTop: '1.2rem',
        paddingTop: '1.2rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        textAlign: 'center',
    },
    resetBtn: {
        background: 'rgba(255, 51, 102, 0.12)',
        border: '1px solid rgba(255, 51, 102, 0.3)',
        color: '#ff6b8b',
        padding: '0.75rem 1.2rem',
        borderRadius: '10px',
        cursor: 'pointer',
        fontSize: '0.82rem',
        fontWeight: 700,
        width: '100%',
        minHeight: '44px',
        touchAction: 'manipulation',
    },
}