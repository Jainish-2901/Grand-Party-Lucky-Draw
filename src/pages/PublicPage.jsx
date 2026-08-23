import { useEventState } from '../hooks/useEventState'
import WaitingScreen from '../components/WaitingScreen'
import RegistrationForm from '../components/RegistrationForm'
import RegistrationTimer from '../components/RegistrationTimer'
import LiveCount from '../components/LiveCount'
import SpinnerWheel from '../components/SpinnerWheel'
import WinnerReveal from '../components/WinnerReveal'
import PartyCanvas from '../components/PartyCanvas'
import StageControls from '../components/StageControls'
import FooterCredits from '../components/FooterCredits'

export default function PublicPage() {
    const { eventState, loading } = useEventState()

    if (loading) {
        return (
            <div style={loadingContainerStyle}>
                <div style={{ fontSize: '3.5rem', animation: 'spinSlow 3s linear infinite' }}>👑</div>
                <h2 className="font-display gold-text" style={{ marginTop: '1rem' }}>
                    INITIALIZING STAGE...
                </h2>
            </div>
        )
    }

    if (!eventState) {
        return (
            <div style={loadingContainerStyle}>
                <div style={{ fontSize: '3rem' }}>⚠️</div>
                <h2 style={{ color: '#ff3366', marginTop: '1rem' }}>Event not found</h2>
            </div>
        )
    }

    const getCanvasMode = () => {
        if (eventState.status === 'result_declared') return 'celebration'
        if (eventState.status === 'spinning') return 'spinning'
        return 'ambient'
    }

    const renderStageContent = () => {
        switch (eventState.status) {
            case 'waiting':
                return <WaitingScreen />

            case 'registration_open':
                return (
                    <div style={stageCenterStyle}>
                        <RegistrationTimer endsAt={eventState.registration_ends_at} />
                        <RegistrationForm />
                        <div style={{ marginTop: '1.5rem' }}>
                            <LiveCount />
                        </div>
                    </div>
                )

            case 'registration_closed':
                return (
                    <div style={stageCenterStyle}>
                        <div className="glass-panel neon-glow-border" style={closedCardStyle}>
                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔒</div>
                            <h1 className="font-display gold-text" style={{ fontSize: '2.8rem', marginBottom: '0.8rem' }}>
                                REGISTRATION CLOSED
                            </h1>
                            <p style={{ fontSize: '1.2rem', color: '#cbd5e1', maxWidth: '480px', lineHeight: 1.5, marginBottom: '2rem' }}>
                                All lucky tickets are registered and locked in the drum! Get ready for the spin...
                            </p>
                            <LiveCount />
                        </div>
                    </div>
                )

            case 'spinning':
                return <SpinnerWheel spinEndsAt={eventState.spin_ends_at} />

            case 'result_declared':
                return (
                    <WinnerReveal
                        winnerId={eventState.current_winner_id}
                        roundNumber={eventState.round_number || 1}
                    />
                )

            default:
                return (
                    <div style={stageCenterStyle}>
                        <h2>Status: {eventState.status}</h2>
                    </div>
                )
        }
    }

    return (
        <div style={mainPageStyle}>
            {/* Top Stage Bar */}
            <StageControls
                status={eventState.status}
                roundNumber={eventState.round_number}
            />

            {/* Dynamic Interactive Fireworks / Confetti / Party Ambient Canvas */}
            <PartyCanvas mode={getCanvasMode()} />

            {/* Stage Page Content */}
            {renderStageContent()}

            {/* Subtle Designer & Creator Credit Badge */}
            <FooterCredits />
        </div>
    )
}

const mainPageStyle = {
    position: 'relative',
    minHeight: '100vh',
    width: '100%',
    backgroundColor: '#070712',
    overflowX: 'hidden',
}

const stageCenterStyle = {
    position: 'relative',
    zIndex: 2,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    width: '100%',
    boxSizing: 'border-box',
    padding: '4.5rem 1rem 2rem',
    background: 'var(--bg-radial, radial-gradient(circle at 50% 35%, #181433 0%, #070712 85%))',
}

const closedCardStyle = {
    padding: '2.5rem 1.4rem',
    textAlign: 'center',
    maxWidth: '600px',
    width: '100%',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    boxShadow: '0 25px 70px rgba(0, 0, 0, 0.8)',
}

const loadingContainerStyle = {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#070712',
}