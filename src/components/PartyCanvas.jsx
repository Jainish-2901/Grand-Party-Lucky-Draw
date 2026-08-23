import { useEffect, useRef } from 'react'

export default function PartyCanvas({ mode = 'ambient' }) {
    const canvasRef = useRef(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        let animationFrameId
        let width = (canvas.width = window.innerWidth)
        let height = (canvas.height = window.innerHeight)

        const handleResize = () => {
            if (!canvas) return
            width = canvas.width = window.innerWidth
            height = canvas.height = window.innerHeight
        }
        window.addEventListener('resize', handleResize)

        // Particles system
        const particles = []
        const fireworks = []
        const confettiPieces = []

        // Colors
        const goldColors = ['#ffd700', '#ffae19', '#fff3a8', '#ff8c00', '#ffe600']
        const partyColors = ['#ff007f', '#00f0ff', '#ffe600', '#7928ca', '#00ff88', '#ff3366', '#ffffff']

        // 1. Ambient Particles
        const initAmbient = () => {
            const count = 45
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    radius: Math.random() * 3 + 1,
                    color: goldColors[Math.floor(Math.random() * goldColors.length)],
                    vx: (Math.random() - 0.5) * 0.6,
                    vy: (Math.random() - 0.5) * 0.6 - 0.3,
                    alpha: Math.random() * 0.7 + 0.2,
                    alphaSpeed: (Math.random() * 0.02 + 0.005) * (Math.random() > 0.5 ? 1 : -1),
                })
            }
        }

        // 2. Confetti initializer
        const addConfettiBurst = (count = 120, originX = width / 2, originY = height / 2) => {
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2
                const speed = Math.random() * 14 + 6
                confettiPieces.push({
                    x: originX,
                    y: originY,
                    w: Math.random() * 12 + 6,
                    h: Math.random() * 8 + 4,
                    color: partyColors[Math.floor(Math.random() * partyColors.length)],
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 5,
                    rotation: Math.random() * 360,
                    rotationSpeed: (Math.random() - 0.5) * 12,
                    gravity: 0.28,
                    drag: 0.96,
                    life: 1,
                    decay: Math.random() * 0.006 + 0.003,
                })
            }
        }

        // 3. Firework Rocket
        const launchFirework = () => {
            const startX = Math.random() * (width * 0.8) + width * 0.1
            const targetY = Math.random() * (height * 0.45) + height * 0.1
            fireworks.push({
                x: startX,
                y: height,
                targetY: targetY,
                vx: (Math.random() - 0.5) * 3,
                vy: -(Math.random() * 5 + 13),
                color: partyColors[Math.floor(Math.random() * partyColors.length)],
                trail: [],
                exploded: false,
            })
        }

        initAmbient()

        if (mode === 'celebration') {
            // Initial blast from left and right
            addConfettiBurst(150, width * 0.2, height * 0.6)
            addConfettiBurst(150, width * 0.8, height * 0.6)
            addConfettiBurst(200, width * 0.5, height * 0.4)
            launchFirework()
            launchFirework()
        }

        let fireworkTimer = 0

        const render = () => {
            ctx.clearRect(0, 0, width, height)

            // Render Ambient / Sparkles
            particles.forEach((p) => {
                p.x += p.vx
                p.y += p.vy
                p.alpha += p.alphaSpeed
                if (p.alpha > 0.85 || p.alpha < 0.15) p.alphaSpeed *= -1

                if (p.x < 0) p.x = width
                if (p.x > width) p.x = 0
                if (p.y < 0) p.y = height
                if (p.y > height) p.y = 0

                ctx.save()
                ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha))
                ctx.beginPath()
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
                ctx.fillStyle = p.color
                ctx.shadowColor = p.color
                ctx.shadowBlur = 10
                ctx.fill()
                ctx.restore()
            })

            // Mode: Spinning (Speed streaks)
            if (mode === 'spinning') {
                ctx.save()
                ctx.strokeStyle = 'rgba(255, 215, 0, 0.12)'
                ctx.lineWidth = 2
                for (let i = 0; i < 8; i++) {
                    const y = (Date.now() * 0.8 + i * (height / 8)) % height
                    ctx.beginPath()
                    ctx.moveTo(0, y)
                    ctx.lineTo(width, y)
                    ctx.stroke()
                }
                ctx.restore()
            }

            // Mode: Celebration (Fireworks + Confetti)
            if (mode === 'celebration') {
                fireworkTimer++
                if (fireworkTimer % 45 === 0) {
                    launchFirework()
                }
                if (fireworkTimer % 90 === 0) {
                    addConfettiBurst(70, Math.random() * width, Math.random() * (height * 0.5))
                }

                // Update & Render Fireworks
                for (let i = fireworks.length - 1; i >= 0; i--) {
                    const fw = fireworks[i]
                    if (!fw.exploded) {
                        fw.trail.push({ x: fw.x, y: fw.y })
                        if (fw.trail.length > 5) fw.trail.shift()

                        fw.x += fw.vx
                        fw.y += fw.vy
                        fw.vy += 0.1 // gravity drag on rocket

                        // Draw trail
                        ctx.beginPath()
                        ctx.strokeStyle = fw.color
                        ctx.lineWidth = 3
                        ctx.moveTo(fw.trail[0]?.x || fw.x, fw.trail[0]?.y || fw.y)
                        for (let t = 1; t < fw.trail.length; t++) {
                            ctx.lineTo(fw.trail[t].x, fw.trail[t].y)
                        }
                        ctx.stroke()

                        if (fw.y <= fw.targetY || fw.vy >= 0) {
                            fw.exploded = true
                            addConfettiBurst(80, fw.x, fw.y)
                            fireworks.splice(i, 1)
                        }
                    }
                }

                // Update & Render Confetti
                for (let i = confettiPieces.length - 1; i >= 0; i--) {
                    const c = confettiPieces[i]
                    c.vx *= c.drag
                    c.vy *= c.drag
                    c.vy += c.gravity
                    c.x += c.vx
                    c.y += c.vy
                    c.rotation += c.rotationSpeed
                    c.life -= c.decay

                    if (c.life <= 0 || c.y > height + 20) {
                        confettiPieces.splice(i, 1)
                        continue
                    }

                    ctx.save()
                    ctx.translate(c.x, c.y)
                    ctx.rotate((c.rotation * Math.PI) / 180)
                    ctx.globalAlpha = Math.max(0, c.life)
                    ctx.fillStyle = c.color
                    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h)
                    ctx.restore()
                }
            }

            animationFrameId = requestAnimationFrame(render)
        }

        render()

        return () => {
            window.removeEventListener('resize', handleResize)
            cancelAnimationFrame(animationFrameId)
        }
    }, [mode])

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                pointerEvents: 'none',
                zIndex: 1,
            }}
        />
    )
}
