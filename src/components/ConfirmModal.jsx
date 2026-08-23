import { useEffect } from 'react'
import { createPortal } from 'react-dom'

export default function ConfirmModal({
    isOpen,
    title,
    message,
    confirmText = 'Yes, Proceed',
    cancelText = 'Cancel',
    onConfirm,
    onCancel,
    isDanger = false,
}) {
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isOpen) onCancel()
        }
        if (isOpen) {
            document.body.style.overflow = 'hidden'
            window.addEventListener('keydown', handleKeyDown)
        }
        return () => {
            document.body.style.overflow = 'unset'
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [isOpen, onCancel])

    if (!isOpen) return null

    const modalContent = (
        <div style={styles.overlay} onClick={onCancel}>
            <div
                className="glass-panel"
                style={styles.modal}
                onClick={(e) => e.stopPropagation()}
            >
                <div style={styles.icon}>{isDanger ? '⚠️' : '🎯'}</div>
                <h3 className="font-display" style={styles.title}>{title}</h3>
                <p style={styles.message}>{message}</p>

                <div style={styles.buttonRow}>
                    <button
                        onClick={onCancel}
                        style={styles.cancelBtn}
                    >
                        {cancelText}
                    </button>
                    <button
                        onClick={onConfirm}
                        className="btn-party"
                        style={{
                            ...(isDanger ? styles.dangerBtn : styles.confirmBtn),
                        }}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    )

    return createPortal(modalContent, document.body)
}

const styles = {
    overlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.82)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        zIndex: 999999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.2rem',
        boxSizing: 'border-box',
        margin: 0,
    },
    modal: {
        width: '100%',
        maxWidth: '420px',
        padding: '2.2rem 1.6rem',
        textAlign: 'center',
        boxShadow: '0 30px 80px rgba(0,0,0,0.9), 0 0 40px rgba(255, 215, 0, 0.25)',
        boxSizing: 'border-box',
        borderRadius: '20px',
        border: '1px solid rgba(255, 215, 0, 0.35)',
        background: '#121024',
        animation: 'pulseGlow 3s infinite',
        maxHeight: '90vh',
        overflowY: 'auto',
    },
    icon: {
        fontSize: '2.4rem',
        marginBottom: '0.4rem',
    },
    title: {
        fontSize: 'clamp(1.3rem, 5vw, 1.6rem)',
        fontWeight: 800,
        color: '#ffd700',
        marginBottom: '0.6rem',
        lineHeight: 1.2,
    },
    message: {
        fontSize: '0.92rem',
        color: '#cbd5e1',
        lineHeight: 1.5,
        marginBottom: '1.6rem',
    },
    buttonRow: {
        display: 'flex',
        gap: '0.8rem',
        justifyContent: 'center',
        flexWrap: 'wrap',
    },
    cancelBtn: {
        padding: '0.8rem 1.2rem',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        background: 'rgba(255, 255, 255, 0.08)',
        color: '#fff',
        cursor: 'pointer',
        fontWeight: 600,
        fontSize: '0.9rem',
        minHeight: '44px',
        flex: '1 1 120px',
    },
    confirmBtn: {
        background: 'linear-gradient(135deg, #ffd700, #ffae19)',
        color: '#12100e',
        fontWeight: 800,
        padding: '0.8rem 1.4rem',
        fontSize: '0.9rem',
        minHeight: '44px',
        flex: '1 1 140px',
    },
    dangerBtn: {
        background: 'linear-gradient(135deg, #ff0844, #ffb199)',
        color: '#ffffff',
        fontWeight: 800,
        padding: '0.8rem 1.4rem',
        fontSize: '0.9rem',
        minHeight: '44px',
        flex: '1 1 140px',
    },
}
