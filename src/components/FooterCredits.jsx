export default function FooterCredits() {
    return (
        <footer style={styles.footer}>
            <div style={styles.container}>
                {/* 1. Designer / Creator Section */}
                <div style={styles.section}>
                    <div style={styles.badgeLabel}>
                        ✨ Designed & Crafted by <strong style={styles.highlightName}>Jainish Dabgar</strong>
                    </div>
                    <div style={styles.linksRow}>
                        {/* LinkedIn */}
                        <a
                            href="https://www.linkedin.com/in/jainish-dabgar-87474a320/"
                            target="_blank"
                            rel="noreferrer"
                            style={styles.link}
                            title="Jainish Dabgar - LinkedIn"
                        >
                            <svg style={styles.svgIcon} viewBox="0 0 24 24" fill="currentColor">
                                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c.99 0 1.8-.81 1.8-1.8 0-.99-.81-1.8-1.8-1.8-.99 0-1.8.81-1.8 1.8 0 .99.81 1.8 1.8 1.8m1.39 9.74v-8.37H5.07v8.37h2.78z" />
                            </svg>
                            LinkedIn
                        </a>

                        {/* Instagram */}
                        <a
                            href="https://www.instagram.com/dabgar_jainish_2901/"
                            target="_blank"
                            rel="noreferrer"
                            style={styles.link}
                            title="Jainish Dabgar - Instagram"
                        >
                            <svg style={styles.svgIcon} viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                            </svg>
                            Instagram
                        </a>

                        {/* GitHub */}
                        <a
                            href="https://github.com/Jainish-2901"
                            target="_blank"
                            rel="noreferrer"
                            style={styles.link}
                            title="Jainish Dabgar - GitHub"
                        >
                            <svg style={styles.svgIcon} viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                            </svg>
                            GitHub
                        </a>

                        {/* Email */}
                        <a
                            href="mailto:jainishdabgar2901@gmail.com"
                            style={styles.link}
                            title="Send Email"
                        >
                            <svg style={styles.svgIcon} viewBox="0 0 24 24" fill="currentColor">
                                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                            </svg>
                            Email
                        </a>

                        {/* Portfolio */}
                        <a
                            href="https://jainishdabgar.vercel.app/"
                            target="_blank"
                            rel="noreferrer"
                            style={styles.link}
                            title="Jainish Dabgar - Portfolio"
                        >
                            <svg style={styles.svgIcon} viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                            </svg>
                            Portfolio
                        </a>
                    </div>
                </div>

                {/* Divider Line */}
                <div style={styles.divider} />

                {/* 2. CodeBuilders Community Section */}
                <div style={styles.section}>
                    <div style={styles.badgeLabel}>
                        🚀 Community Partner <strong style={styles.communityName}>CodeBuilders Community</strong>
                    </div>
                    <div style={styles.linksRow}>
                        {/* CodeBuilders LinkedIn */}
                        <a
                            href="https://www.linkedin.com/in/code-builders-bca-74b131355"
                            target="_blank"
                            rel="noreferrer"
                            style={styles.communityLink}
                            title="CodeBuilders - LinkedIn"
                        >
                            <svg style={styles.communityIcon} viewBox="0 0 24 24" fill="currentColor">
                                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c.99 0 1.8-.81 1.8-1.8 0-.99-.81-1.8-1.8-1.8-.99 0-1.8.81-1.8 1.8 0 .99.81 1.8 1.8 1.8m1.39 9.74v-8.37H5.07v8.37h2.78z" />
                            </svg>
                            LinkedIn
                        </a>

                        {/* CodeBuilders Instagram */}
                        <a
                            href="https://www.instagram.com/codebuilders.bca"
                            target="_blank"
                            rel="noreferrer"
                            style={styles.communityLink}
                            title="CodeBuilders - Instagram"
                        >
                            <svg style={styles.communityIcon} viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                            </svg>
                            Instagram
                        </a>

                        {/* CodeBuilders Website */}
                        <a
                            href="https://www.codebuilders.co.in/"
                            target="_blank"
                            rel="noreferrer"
                            style={styles.communityLink}
                            title="CodeBuilders - Official Website"
                        >
                            <svg style={styles.communityIcon} viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                            </svg>
                            Website
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    )
}

const styles = {
    footer: {
        width: '100%',
        padding: '1.2rem 0.8rem 1.6rem',
        marginTop: 'auto',
        position: 'relative',
        zIndex: 10,
        boxSizing: 'border-box',
        textAlign: 'center',
    },
    container: {
        maxWidth: '840px',
        margin: '0 auto',
        padding: '0.85rem 1.2rem',
        background: 'linear-gradient(180deg, rgba(15, 14, 30, 0.92) 0%, rgba(8, 7, 20, 0.96) 100%)',
        border: '1px solid rgba(255, 215, 0, 0.28)',
        borderRadius: '20px',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.75rem',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.7)',
    },
    section: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.45rem',
        width: '100%',
    },
    badgeLabel: {
        fontSize: '0.78rem',
        color: '#94a3b8',
        display: 'flex',
        alignItems: 'center',
        gap: '0.35rem',
        flexWrap: 'wrap',
        justifyContent: 'center',
    },
    highlightName: {
        color: '#ffd700',
        fontWeight: 800,
        letterSpacing: '0.4px',
    },
    communityName: {
        color: '#00f0ff',
        fontWeight: 800,
        letterSpacing: '0.4px',
    },
    divider: {
        width: '100%',
        height: '1px',
        background: 'linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.2), rgba(0, 240, 255, 0.2), transparent)',
        margin: '0.2rem 0',
    },
    linksRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.45rem',
        flexWrap: 'wrap',
    },
    link: {
        color: '#cbd5e1',
        textDecoration: 'none',
        fontSize: '0.72rem',
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.32rem',
        padding: '0.25rem 0.55rem',
        borderRadius: '8px',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        transition: 'all 0.2s ease',
    },
    communityLink: {
        color: '#e2e8f0',
        textDecoration: 'none',
        fontSize: '0.72rem',
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.32rem',
        padding: '0.25rem 0.55rem',
        borderRadius: '8px',
        background: 'rgba(0, 240, 255, 0.08)',
        border: '1px solid rgba(0, 240, 255, 0.25)',
        transition: 'all 0.2s ease',
    },
    svgIcon: {
        width: '13px',
        height: '13px',
        display: 'inline-block',
        verticalAlign: 'middle',
        color: '#ffd700',
    },
    communityIcon: {
        width: '13px',
        height: '13px',
        display: 'inline-block',
        verticalAlign: 'middle',
        color: '#00f0ff',
    },
}
