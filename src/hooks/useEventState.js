import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export function useEventState() {
    const [eventState, setEventState] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // 1. Initial fetch
        const fetchState = async () => {
            const { data, error } = await supabase
                .from('event_state')
                .select('*')
                .eq('id', 1)
                .single()

            if (!error) setEventState(data)
            setLoading(false)
        }

        fetchState()

        // 2. Realtime subscription
        const channel = supabase
            .channel('event_state_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'event_state',
                    filter: 'id=eq.1',
                },
                (payload) => {
                    setEventState(payload.new)
                }
            )
            .subscribe()

        // 3. Cleanup on unmount
        return () => {
            supabase.removeChannel(channel)
        }
    }, [])

    return { eventState, loading }
}