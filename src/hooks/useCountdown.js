import { useState, useEffect } from 'react'

export function useCountdown(endsAt) {
    const getRemaining = (target) => {
        if (!target) return 0
        const end = new Date(target).getTime()
        const now = Date.now()
        return Math.max(0, Math.floor((end - now) / 1000))
    }

    const [secondsLeft, setSecondsLeft] = useState(() => getRemaining(endsAt))

    useEffect(() => {
        if (!endsAt) {
            setSecondsLeft(0)
            return
        }

        // Set initial calculated remaining time immediately
        const initial = getRemaining(endsAt)
        setSecondsLeft(initial)

        const interval = setInterval(() => {
            const remaining = getRemaining(endsAt)
            setSecondsLeft(remaining)
            if (remaining <= 0) {
                clearInterval(interval)
            }
        }, 1000)

        return () => clearInterval(interval)
    }, [endsAt])

    return secondsLeft
}