// High-Accuracy Hardware & Browser Device Fingerprinting Engine
// Generates a deterministic hash that remains identical across Normal and Incognito/Private tabs on the same device.

export async function getDeviceFingerprint() {
    try {
        const components = []

        // 1. Screen & Display Metrics
        if (typeof window !== 'undefined' && window.screen) {
            components.push(`screen:${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}`)
            components.push(`dpr:${window.devicePixelRatio || 1}`)
        }

        // 2. Hardware Architecture & Concurrency
        if (typeof navigator !== 'undefined') {
            components.push(`cores:${navigator.hardwareConcurrency || 4}`)
            components.push(`mem:${navigator.deviceMemory || 4}`)
            components.push(`platform:${navigator.platform || ''}`)
            components.push(`lang:${navigator.language || ''}`)
        }

        // 3. Timezone & Locale
        try {
            const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
            const offset = new Date().getTimezoneOffset()
            components.push(`tz:${tz}_${offset}`)
        } catch (_) {}

        // 4. WebGL GPU Graphics Engine (Unmasked Renderer & Vendor)
        try {
            const canvas = document.createElement('canvas')
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
            if (gl) {
                const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
                if (debugInfo) {
                    const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || ''
                    const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || ''
                    components.push(`gpu:${vendor}_${renderer}`)
                }
            }
        } catch (_) {}

        // 5. Canvas 2D Hardware Rasterization Signature
        try {
            const canvas = document.createElement('canvas')
            canvas.width = 240
            canvas.height = 60
            const ctx = canvas.getContext('2d')
            if (ctx) {
                ctx.textBaseline = 'top'
                ctx.font = "14px 'Arial', 'Helvetica', sans-serif"
                ctx.textBaseline = 'alphabetic'
                ctx.fillStyle = '#f60'
                ctx.fillRect(125, 1, 62, 20)
                ctx.fillStyle = '#069'
                ctx.fillText('GrandParty#Jackpot2026 🎰👑', 2, 15)
                ctx.fillStyle = 'rgba(102, 204, 0, 0.7)'
                ctx.fillText('GrandParty#Jackpot2026 🎰👑', 4, 17)
                components.push(`canvas:${canvas.toDataURL()}`)
            }
        } catch (_) {}

        // Combine all hardware fingerprints
        const rawFingerprint = components.join('###')

        // Generate SHA-256 Hash
        const msgUint8 = new TextEncoder().encode(rawFingerprint)
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8)
        const hashArray = Array.from(new Uint8Array(hashBuffer))
        const hexHash = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')

        return `fp_${hexHash.slice(0, 24)}`
    } catch (e) {
        console.warn('Device fingerprint fallback:', e)
        return 'fp_generic_device'
    }
}
