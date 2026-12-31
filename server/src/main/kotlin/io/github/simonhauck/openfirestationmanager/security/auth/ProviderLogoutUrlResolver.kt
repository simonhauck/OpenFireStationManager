package io.github.simonhauck.openfirestationmanager.security.auth

import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.security.core.Authentication
import org.springframework.security.oauth2.client.oidc.web.logout.OidcClientInitiatedLogoutSuccessHandler
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository

/**
 * Resolves the provider's logout URL, which leads back to the given path. Callers who were not
 * signed in through the provider go to that path directly.
 */
class ProviderLogoutUrlResolver(
    private val clientRegistrationRepository: ClientRegistrationRepository,
) {

    fun resolve(
        request: HttpServletRequest,
        response: HttpServletResponse,
        authentication: Authentication?,
        returnTo: String,
    ): String =
        LogoutHandler(clientRegistrationRepository, returnTo)
            .targetUrl(request, response, authentication)

    private class LogoutHandler(
        clientRegistrationRepository: ClientRegistrationRepository,
        returnTo: String,
    ) : OidcClientInitiatedLogoutSuccessHandler(clientRegistrationRepository) {

        init {
            // Spring expands {placeholders} in this value, so the path must not contain any.
            val path = returnTo.replace("{", "%7B").replace("}", "%7D")
            setPostLogoutRedirectUri("{baseUrl}$path")
            setDefaultTargetUrl(path)
        }

        fun targetUrl(
            request: HttpServletRequest,
            response: HttpServletResponse,
            authentication: Authentication?,
        ): String = determineTargetUrl(request, response, authentication)
    }
}
