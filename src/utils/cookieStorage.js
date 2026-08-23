// 1-Day Cookie & Storage Manager for Multi-Account Device Profiles
const COOKIE_NAME = 'lucky_draw_device_profiles'
const ONE_DAY_MS = 24 * 60 * 60 * 1000 // 86,400,000 ms (24 hours)

/**
 * Get valid registered profiles from browser cookie (auto-purges entries older than 24 hours)
 */
export function getDeviceProfilesFromCookie() {
    try {
        let rawData = null

        // 1. Read from document.cookie
        const match = document.cookie.match(new RegExp('(^|;\\s*)' + COOKIE_NAME + '=([^;]*)'))
        if (match && match[2]) {
            rawData = decodeURIComponent(match[2])
        }

        // 2. Fallback to localStorage if cookie was blocked or empty
        if (!rawData) {
            rawData = localStorage.getItem(COOKIE_NAME)
        }

        if (!rawData) return []

        const parsed = JSON.parse(rawData)
        if (!Array.isArray(parsed)) return []

        const now = Date.now()

        // 3. Filter only profiles registered within the last 24 hours
        const validProfiles = parsed.filter((p) => {
            if (!p || !p.registeredAt) return true
            const age = now - new Date(p.registeredAt).getTime()
            return age < ONE_DAY_MS
        })

        // If some expired profiles were purged, save the cleaned list back
        if (validProfiles.length !== parsed.length) {
            saveDeviceProfilesToCookie(validProfiles)
        }

        return validProfiles
    } catch (e) {
        console.warn('Error reading device profiles from cookie:', e)
        return []
    }
}

/**
 * Save registered profiles to cookie with strict 1-day (86,400s) expiration
 */
export function saveDeviceProfilesToCookie(profilesList) {
    try {
        if (!Array.isArray(profilesList) || profilesList.length === 0) {
            // Delete cookie if list is empty
            document.cookie = `${COOKIE_NAME}=; max-age=0; path=/; SameSite=Lax`
            localStorage.removeItem(COOKIE_NAME)
            return
        }

        const jsonStr = JSON.stringify(profilesList)
        const encoded = encodeURIComponent(jsonStr)

        // Set Cookie with 24 hours (86400 seconds) max-age
        document.cookie = `${COOKIE_NAME}=${encoded}; max-age=86400; path=/; SameSite=Lax`

        // Also mirror to localStorage as backup
        localStorage.setItem(COOKIE_NAME, jsonStr)
    } catch (e) {
        console.warn('Error saving device profiles to cookie:', e)
    }
}
