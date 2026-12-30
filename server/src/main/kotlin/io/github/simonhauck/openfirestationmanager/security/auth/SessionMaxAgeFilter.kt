package io.github.simonhauck.openfirestationmanager.security.auth

import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import java.time.Duration
import java.time.Instant
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.web.filter.OncePerRequestFilter

/**
 * Ends sessions whose sign-in is older than [maxAge], even when they are in constant use. The
 * request continues unauthenticated, so the client sends the browser through the provider again.
 * That is where a disabled account is refused and current roles are read; everyone else returns
 * without a password prompt while the provider session is valid.
 */
class SessionMaxAgeFilter(private val maxAge: Duration) : OncePerRequestFilter() {

    /**
     * Only API calls are checked, so static files do not load the session. Logout is exempt because
     * it needs the ID token to end the provider session as well.
     */
    override fun shouldNotFilter(request: HttpServletRequest): Boolean =
        !request.requestURI.startsWith("/api/") || request.requestURI == LOGOUT_PATH

    override fun doFilterInternal(
        request: HttpServletRequest,
        response: HttpServletResponse,
        filterChain: FilterChain,
    ) {
        val user = SecurityContextHolder.getContext().authentication?.principal as? OidcUser
        val signedInAt = user?.idToken?.issuedAt
        if (signedInAt != null && signedInAt.plus(maxAge).isBefore(Instant.now())) {
            request.getSession(false)?.invalidate()
            SecurityContextHolder.clearContext()
        }
        filterChain.doFilter(request, response)
    }

    private companion object {
        const val LOGOUT_PATH = "/api/public/auth/logout"
    }
}
