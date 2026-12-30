package io.github.simonhauck.openfirestationmanager.security.auth

/** The path to return to after login. Only relative paths, to prevent open redirects. */
object LoginRedirect {
    const val SESSION_ATTRIBUTE = "OFSM_LOGIN_REDIRECT"

    const val FALLBACK = "/dashboard"

    fun sanitize(target: String?): String {
        if (target.isNullOrEmpty()) return FALLBACK
        if (!target.startsWith("/") || target.startsWith("//")) return FALLBACK
        if (target.any { it == '\\' || it.isISOControl() || it.isWhitespace() }) return FALLBACK
        return target
    }
}
