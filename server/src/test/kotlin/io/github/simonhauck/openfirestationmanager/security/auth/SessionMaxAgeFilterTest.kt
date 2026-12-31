package io.github.simonhauck.openfirestationmanager.security.auth

import java.time.Duration
import java.time.Instant
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.Test
import org.springframework.mock.web.MockFilterChain
import org.springframework.mock.web.MockHttpServletRequest
import org.springframework.mock.web.MockHttpServletResponse
import org.springframework.mock.web.MockHttpSession
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken
import org.springframework.security.oauth2.core.oidc.OidcIdToken
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser

class SessionMaxAgeFilterTest {

    private val filter = SessionMaxAgeFilter(maxAge = Duration.ofHours(24))
    private val session = MockHttpSession()

    @AfterEach fun clearContext() = SecurityContextHolder.clearContext()

    @Test
    fun `ends a session whose sign-in is older than the maximum age`() {
        callAfterSignIn(age = Duration.ofHours(25), path = "/api/clothing/types")

        assertThat(session.isInvalid).isTrue
        assertThat(SecurityContextHolder.getContext().authentication).isNull()
    }

    @Test
    fun `keeps a younger session`() {
        callAfterSignIn(age = Duration.ofHours(23), path = "/api/clothing/types")

        assertThat(session.isInvalid).isFalse
        assertThat(SecurityContextHolder.getContext().authentication).isNotNull
    }

    @Test
    fun `keeps an old session for logout so the provider session can be ended`() {
        callAfterSignIn(age = Duration.ofHours(25), path = "/api/public/auth/logout")

        assertThat(session.isInvalid).isFalse
    }

    private fun callAfterSignIn(age: Duration, path: String) {
        val signedInAt = Instant.now().minus(age)
        val idToken =
            OidcIdToken("token", signedInAt, signedInAt.plusSeconds(300), mapOf("sub" to "alice"))
        SecurityContextHolder.getContext().authentication =
            OAuth2AuthenticationToken(
                DefaultOidcUser(emptyList(), idToken),
                emptyList(),
                "ofsm",
            )
        val request = MockHttpServletRequest("GET", path)
        request.setSession(session)

        filter.doFilter(request, MockHttpServletResponse(), MockFilterChain())
    }
}
