package io.github.simonhauck.openfirestationmanager.security.auth

/** The path to return to after login or logout. Only relative paths, to prevent open redirects. */
object LoginRedirect {
    const val SESSION_ATTRIBUTE = "OFSM_LOGIN_REDIRECT"

    const val FALLBACK = "/dashboard"

    fun sanitize(target: String?, fallback: String = FALLBACK): String {
        if (target.isNullOrEmpty()) return fallback
        if (!target.startsWith("/") || target.startsWith("//")) return fallback
        if (target.any { it == '\\' || it.isISOControl() || it.isWhitespace() }) return fallback
        return target
    }
}
