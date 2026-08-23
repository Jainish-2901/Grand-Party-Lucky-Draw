import { useEffect, useRef } from 'react'
import { sound } from '../utils/audioEngine'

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
        const partyColors = ['#ff007f', '#00f0ff', '#ffe600', '#7928ca', '#00ff88', '#ff3366', '#ffffff', '#ff6b8b']

        // 1. Ambient Sparkle Particles
        const initAmbient = () => {
            const count = 35
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    radius: Math.random() * 2.5 + 1,
                    color: goldColors[Math.floor(Math.random() * goldColors.length)],
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5 - 0.2,
                    alpha: Math.random() * 0.7 + 0.2,
                    alphaSpeed: (Math.random() * 0.02 + 0.005) * (Math.random() > 0.5 ? 1 : -1),
                })
            }
        }

        // 2. Confetti initializer (bursts & rain showers)
        const addConfettiBurst = (count = 80, originX = width / 2, originY = height * 0.3, withSound = false) => {
            if (withSound) {
                sound.playConfettiPop()
            }
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2
                const speed = Math.random() * 12 + 4
                confettiPieces.push({
                    x: originX,
                    y: originY,
                    w: Math.random() * 10 + 5,
                    h: Math.random() * 7 + 4,
                    color: partyColors[Math.floor(Math.random() * partyColors.length)],
                    vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 2,
                    vy: Math.sin(angle) * speed - 4,
                    rotation: Math.random() * 360,
                    rotationSpeed: (Math.random() - 0.5) * 10,
                    gravity: 0.22,
                    drag: 0.97,
                    life: 1,
                    decay: Math.random() * 0.005 + 0.002,
                })
            }
        }

        // Confetti Rain from the top edge across full width
        const addConfettiRain = (count = 15) => {
            for (let i = 0; i < count; i++) {
                confettiPieces.push({
                    x: Math.random() * width,
                    y: -10 - Math.random() * 40,
                    w: Math.random() * 10 + 6,
                    h: Math.random() * 8 + 4,
                    color: partyColors[Math.floor(Math.random() * partyColors.length)],
                    vx: (Math.random() - 0.5) * 3,
                    vy: Math.random() * 3 + 2,
                    rotation: Math.random() * 360,
                    rotationSpeed: (Math.random() - 0.5) * 8,
                    gravity: 0.15,
                    drag: 0.98,
                    life: 1,
                    decay: Math.random() * 0.004 + 0.002,
                })
            }
        }

        // 3. Firework Rocket Launch
        const launchFirework = () => {
            const startX = Math.random() * (width * 0.8) + width * 0.1
            const targetY = Math.random() * (height * 0.35) + height * 0.08
            fireworks.push({
                x: startX,
                y: height,
                targetY: targetY,
                vx: (Math.random() - 0.5) * 2.5,
                vy: -(Math.random() * 4 + 11),
                color: partyColors[Math.floor(Math.random() * partyColors.length)],
                trail: [],
                exploded: false,
            })
        }

        initAmbient()

        if (mode === 'celebration') {
            // Instant massive confetti burst across the entire screen from top to center
            addConfettiBurst(120, width * 0.2, height * 0.25, true)
            addConfettiBurst(120, width * 0.8, height * 0.25)
            addConfettiBurst(150, width * 0.5, height * 0.2)
            addConfettiRain(40)
            launchFirework()
            launchFirework()
        }

        let fireworkTimer = 0

        const render = () => {
            ctx.clearRect(0, 0, width, height)

            // 1. Render Ambient Floating Sparkles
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
                ctx.shadowBlur = 8
                ctx.fill()
                ctx.restore()
            })

            // 2. Mode: Celebration (Continuous Fireworks + Confetti Raining over full screen)
            if (mode === 'celebration') {
                fireworkTimer++

                // Continuous top confetti rain
                if (fireworkTimer % 12 === 0) {
                    addConfettiRain(6)
                }

                // Periodic fireworks rockets
                if (fireworkTimer % 45 === 0) {
                    launchFirework()
                }
                if (fireworkTimer % 90 === 0) {
                    addConfettiBurst(50, Math.random() * width, Math.random() * (height * 0.35), true)
                }

                // Update & Render Fireworks
                for (let i = fireworks.length - 1; i >= 0; i--) {
                    const fw = fireworks[i]
                    if (!fw.exploded) {
                        fw.trail.push({ x: fw.x, y: fw.y })
                        if (fw.trail.length > 5) fw.trail.shift()

                        fw.x += fw.vx
                        fw.y += fw.vy
                        fw.vy += 0.08

                        // Draw firework rocket trail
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
                            sound.playFireworkBurst()
                            addConfettiBurst(70, fw.x, fw.y)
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

                    if (c.life <= 0 || c.y > height + 40) {
                        confettiPieces.splice(i, 1)
                        continue
                    }

                    ctx.save()
                    ctx.globalAlpha = Math.max(0, Math.min(1, c.life))
                    ctx.translate(c.x, c.y)
                    ctx.rotate((c.rotation * Math.PI) / 180)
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
                zIndex: 99,
            }}
        />
    )
}
