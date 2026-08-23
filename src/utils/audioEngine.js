// Web Audio API Synthesizer - Bulletproof, Ultra-Reliable Party Audio Engine
class SoundEngine {
    constructor() {
        this.ctx = null
        this.isMuted = false // Default to unmuted
        this.volume = 0.9

        // Auto-unlock AudioContext on the very first user interaction
        if (typeof window !== 'undefined') {
            const unlockAudio = () => {
                this.init()
                window.removeEventListener('click', unlockAudio)
                window.removeEventListener('touchstart', unlockAudio)
                window.removeEventListener('pointerdown', unlockAudio)
                window.removeEventListener('keydown', unlockAudio)
            }
            window.addEventListener('click', unlockAudio, { passive: true })
            window.addEventListener('touchstart', unlockAudio, { passive: true })
            window.addEventListener('pointerdown', unlockAudio, { passive: true })
            window.addEventListener('keydown', unlockAudio, { passive: true })
        }
    }

    init() {
        try {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext
                if (AudioCtx) {
                    this.ctx = new AudioCtx()
                }
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume()
            }
        } catch (e) {
            console.warn('AudioContext init error:', e)
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted
        try {
            localStorage.setItem('party_sound_muted', this.isMuted ? 'true' : 'false')
        } catch (_) {}

        if (!this.isMuted) {
            this.init()
            this.playClick()
        }
        return this.isMuted
    }

    playClick() {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        try {
            const now = this.ctx.currentTime
            const osc = this.ctx.createOscillator()
            const gain = this.ctx.createGain()

            osc.type = 'sine'
            osc.frequency.setValueAtTime(900, now)
            osc.frequency.exponentialRampToValueAtTime(300, now + 0.06)

            gain.gain.setValueAtTime(0.35 * this.volume, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)

            osc.connect(gain)
            gain.connect(this.ctx.destination)

            osc.start(now)
            osc.stop(now + 0.06)
        } catch (e) {
            console.warn('playClick error:', e)
        }
    }

    playSpinTick(frequency = 600) {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        try {
            const now = this.ctx.currentTime
            const osc = this.ctx.createOscillator()
            const gain = this.ctx.createGain()

            osc.type = 'triangle'
            osc.frequency.setValueAtTime(Math.max(100, frequency), now)
            osc.frequency.exponentialRampToValueAtTime(100, now + 0.04)

            gain.gain.setValueAtTime(0.45 * this.volume, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04)

            osc.connect(gain)
            gain.connect(this.ctx.destination)

            osc.start(now)
            osc.stop(now + 0.04)
        } catch (e) {
            console.warn('playSpinTick error:', e)
        }
    }

    playCountdownBeep(isFinal = false) {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        try {
            const now = this.ctx.currentTime
            const osc = this.ctx.createOscillator()
            const gain = this.ctx.createGain()

            osc.type = isFinal ? 'sawtooth' : 'sine'
            const freq = isFinal ? 920 : 540
            osc.frequency.setValueAtTime(freq, now)

            const dur = isFinal ? 0.35 : 0.15
            gain.gain.setValueAtTime(isFinal ? 0.65 * this.volume : 0.4 * this.volume, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + dur)

            osc.connect(gain)
            gain.connect(this.ctx.destination)

            osc.start(now)
            osc.stop(now + dur)
        } catch (e) {
            console.warn('playCountdownBeep error:', e)
        }
    }

    playDrumRoll() {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        try {
            const bufferSize = Math.floor(this.ctx.sampleRate * 0.2)
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
            const output = buffer.getChannelData(0)
            for (let i = 0; i < bufferSize; i++) {
                output[i] = Math.random() * 2 - 1
            }

            const whiteNoise = this.ctx.createBufferSource()
            whiteNoise.buffer = buffer

            const filter = this.ctx.createBiquadFilter()
            filter.type = 'lowpass'
            filter.frequency.value = 800

            const gain = this.ctx.createGain()
            gain.gain.setValueAtTime(0.35 * this.volume, this.ctx.currentTime)
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2)

            whiteNoise.connect(filter)
            filter.connect(gain)
            gain.connect(this.ctx.destination)

            whiteNoise.start()
        } catch (e) {
            console.warn('playDrumRoll error:', e)
        }
    }

    // 🎊 Party Popper Pop & Confetti Burst
    playConfettiPop() {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        try {
            const now = this.ctx.currentTime

            // 1. Initial Explosive Pop Snap
            const popOsc = this.ctx.createOscillator()
            const popGain = this.ctx.createGain()
            popOsc.type = 'sine'
            popOsc.frequency.setValueAtTime(1400, now)
            popOsc.frequency.exponentialRampToValueAtTime(80, now + 0.08)

            popGain.gain.setValueAtTime(0.75 * this.volume, now)
            popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)

            popOsc.connect(popGain)
            popGain.connect(this.ctx.destination)
            popOsc.start(now)
            popOsc.stop(now + 0.08)

            // 2. High-Frequency Flutter Sparkles
            const shimmerOffsets = [0.03, 0.07, 0.12, 0.18]
            shimmerOffsets.forEach((offset, idx) => {
                const sTime = now + offset
                const shimOsc = this.ctx.createOscillator()
                const shimGain = this.ctx.createGain()

                shimOsc.type = 'sine'
                shimOsc.frequency.setValueAtTime(2400 + idx * 450, sTime)
                shimGain.gain.setValueAtTime(0.25 * this.volume, sTime)
                shimGain.gain.exponentialRampToValueAtTime(0.001, sTime + 0.06)

                shimOsc.connect(shimGain)
                shimGain.connect(this.ctx.destination)
                shimOsc.start(sTime)
                shimOsc.stop(sTime + 0.06)
            })
        } catch (e) {
            console.warn('playConfettiPop error:', e)
        }
    }

    // 🏆 Victory Fanfare
    playFanfare() {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        try {
            // First confetti popper pop immediately
            this.playConfettiPop()

            const notes = [
                { note: 523.25, time: 0.06, dur: 0.16 }, // C5
                { note: 659.25, time: 0.22, dur: 0.16 }, // E5
                { note: 783.99, time: 0.38, dur: 0.22 }, // G5
                { note: 1046.50, time: 0.60, dur: 0.75 }, // C6
                { note: 783.99, time: 1.35, dur: 0.16 }, // G5
                { note: 1046.50, time: 1.51, dur: 1.3 }, // C6 Hold
            ]

            notes.forEach(({ note, time, dur }) => {
                const now = this.ctx.currentTime + time
                const osc = this.ctx.createOscillator()
                const gain = this.ctx.createGain()

                osc.type = 'triangle'
                osc.frequency.setValueAtTime(note, now)

                gain.gain.setValueAtTime(0.5 * this.volume, now)
                gain.gain.exponentialRampToValueAtTime(0.001, now + dur)

                osc.connect(gain)
                gain.connect(this.ctx.destination)

                osc.start(now)
                osc.stop(now + dur)
            })

            // Second celebration popper burst during finale hold
            setTimeout(() => {
                this.playSparkle()
                this.playConfettiPop()
            }, 750)
        } catch (e) {
            console.warn('playFanfare error:', e)
        }
    }

    playSparkle() {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        try {
            const freqs = [1200, 1500, 1800, 2400, 3000]
            freqs.forEach((f, index) => {
                const now = this.ctx.currentTime + index * 0.08
                const osc = this.ctx.createOscillator()
                const gain = this.ctx.createGain()

                osc.type = 'sine'
                osc.frequency.setValueAtTime(f, now)

                gain.gain.setValueAtTime(0.22 * this.volume, now)
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)

                osc.connect(gain)
                gain.connect(this.ctx.destination)

                osc.start(now)
                osc.stop(now + 0.3)
            })
        } catch (e) {
            console.warn('playSparkle error:', e)
        }
    }
}

export const sound = new SoundEngine()
