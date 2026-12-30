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
 * Ends sessions [maxAge] after sign-in, even while in use. The client then signs in again through
 * the provider, which refuses disabled accounts and returns the current roles.
 */
class SessionMaxAgeFilter(private val maxAge: Duration) : OncePerRequestFilter() {

    /** Skips static files. Logout still needs the ID token to end the provider session. */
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
