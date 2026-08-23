// Web Audio API Synthesizer - Zero external dependencies, pure high-fidelity party sounds!
class SoundEngine {
    constructor() {
        this.ctx = null
        this.isMuted = localStorage.getItem('party_sound_muted') === 'true'
        this.volume = 0.8
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext
            if (AudioContext) {
                this.ctx = new AudioContext()
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume()
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted
        localStorage.setItem('party_sound_muted', this.isMuted)
        if (!this.isMuted) {
            this.playClick()
        }
        return this.isMuted
    }

    playClick() {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(800, this.ctx.currentTime)
        osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.05)

        gain.gain.setValueAtTime(0.3 * this.volume, this.ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05)

        osc.connect(gain)
        gain.connect(this.ctx.destination)

        osc.start()
        osc.stop(this.ctx.currentTime + 0.05)
    }

    playSpinTick(frequency = 580) {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        const now = this.ctx.currentTime

        osc.type = 'triangle'
        osc.frequency.setValueAtTime(frequency, now)
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.04)

        gain.gain.setValueAtTime(0.4 * this.volume, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04)

        osc.connect(gain)
        gain.connect(this.ctx.destination)

        osc.start(now)
        osc.stop(now + 0.04)
    }

    playCountdownBeep(isFinal = false) {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        const now = this.ctx.currentTime
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()

        osc.type = isFinal ? 'sawtooth' : 'sine'
        const freq = isFinal ? 880 : 520
        osc.frequency.setValueAtTime(freq, now)

        gain.gain.setValueAtTime(isFinal ? 0.6 * this.volume : 0.35 * this.volume, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + (isFinal ? 0.4 : 0.15))

        osc.connect(gain)
        gain.connect(this.ctx.destination)

        osc.start(now)
        osc.stop(now + (isFinal ? 0.4 : 0.15))
    }

    playDrumRoll() {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        // Fast randomized noise buffer for drum roll rumble
        const bufferSize = this.ctx.sampleRate * 0.2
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
        gain.gain.setValueAtTime(0.3 * this.volume, this.ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2)

        whiteNoise.connect(filter)
        filter.connect(gain)
        gain.connect(this.ctx.destination)

        whiteNoise.start()
    }

    playFanfare() {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        const notes = [
            { note: 523.25, time: 0, dur: 0.15 },     // C5
            { note: 659.25, time: 0.15, dur: 0.15 },  // E5
            { note: 783.99, time: 0.3, dur: 0.2 },    // G5
            { note: 1046.50, time: 0.5, dur: 0.7 },   // C6 (High hold)
            { note: 783.99, time: 1.2, dur: 0.15 },   // G5
            { note: 1046.50, time: 1.35, dur: 1.2 },  // C6 grand finale
        ]

        notes.forEach(({ note, time, dur }) => {
            const now = this.ctx.currentTime + time
            const osc = this.ctx.createOscillator()
            const gain = this.ctx.createGain()

            osc.type = 'triangle'
            osc.frequency.setValueAtTime(note, now)

            gain.gain.setValueAtTime(0.45 * this.volume, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + dur)

            osc.connect(gain)
            gain.connect(this.ctx.destination)

            osc.start(now)
            osc.stop(now + dur)
        })

        // Add celebratory sparkle bell chord on top
        setTimeout(() => {
            this.playSparkle()
        }, 600)
    }

    playSparkle() {
        if (this.isMuted) return
        this.init()
        if (!this.ctx) return

        const freqs = [1200, 1500, 1800, 2400, 3000]
        freqs.forEach((f, index) => {
            const now = this.ctx.currentTime + index * 0.08
            const osc = this.ctx.createOscillator()
            const gain = this.ctx.createGain()

            osc.type = 'sine'
            osc.frequency.setValueAtTime(f, now)

            gain.gain.setValueAtTime(0.2 * this.volume, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)

            osc.connect(gain)
            gain.connect(this.ctx.destination)

            osc.start(now)
            osc.stop(now + 0.3)
        })
    }
}

export const sound = new SoundEngine()
