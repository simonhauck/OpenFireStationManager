package io.github.simonhauck.openfirestationmanager.security.auth

import io.github.simonhauck.openfirestationmanager.IntegrationTest
import io.github.simonhauck.openfirestationmanager.clothing.type.CreateOrUpdateClothingTypeRequest
import io.github.simonhauck.openfirestationmanager.clothing.type.ProtectiveClothingTypeControllerCalls
import io.github.simonhauck.openfirestationmanager.usermanagement.UserRole
import java.net.URI
import java.net.URLDecoder
import java.net.URLEncoder
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.nio.charset.StandardCharsets
import java.time.Duration
import java.util.Base64
import java.util.UUID
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.beans.factory.annotation.Value
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.queryForObject
import org.springframework.web.util.UriComponentsBuilder

/** Follows every redirect of the real login flow against [MockOAuth2ServerContainer]. */
class OidcLoginIT : IntegrationTest() {

    @Value("\${local.server.port}") private var port: Int = 0

    @Autowired private lateinit var authControllerCalls: AuthControllerCalls
    @Autowired private lateinit var jdbcTemplate: JdbcTemplate
    @Autowired private lateinit var typeCalls: ProtectiveClothingTypeControllerCalls

    private val client: HttpClient =
        HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .followRedirects(HttpClient.Redirect.NEVER)
            .build()

    private val adminClaims =
        """
        {
          "preferred_username": "alice.admin",
          "given_name": "Alice",
          "family_name": "Admin",
          "email": "alice@example.org",
          "resource_access": { "ofsm": { "roles": ["ofsm-admin", "offline_access"] } }
        }
        """
            .trimIndent()

    @Test
    fun `login returns to the requested page and me reports the mapped roles`() {
        val result = signIn(redirect = "/pool-clothing/checkout", claims = adminClaims)

        assertThat(result.finalLocation).isEqualTo("/pool-clothing/checkout")

        val me = authControllerCalls.me(result.cookie).body
        assertThat(me?.authenticated).isTrue
        assertThat(me?.user)
            .isEqualTo(
                CurrentUser(
                    username = "alice.admin",
                    firstName = "Alice",
                    lastName = "Admin",
                    email = "alice@example.org",
                    roles = UserRole.entries.toList(),
                ),
            )
    }

    @Test
    fun `a provider role is mapped to the OFSM role through the configured non identity mapping`() {
        val claims =
            """
            {
              "preferred_username": "kim.kleiderwart",
              "resource_access": { "ofsm": { "roles": ["ofsm-kleiderwart", "offline_access"] } }
            }
            """
                .trimIndent()

        val cookie = signIn(redirect = "/dashboard", claims = claims).cookie

        assertThat(authControllerCalls.me(cookie).body?.user?.roles)
            .containsExactly(UserRole.KLEIDERWART)
    }

    @Test
    fun `provider roles that are not mapped grant no OFSM role`() {
        val claims =
            """
            {
              "preferred_username": "uli.unmapped",
              "resource_access": { "ofsm": { "roles": ["KLEIDERWART", "ADMIN"] } }
            }
            """
                .trimIndent()

        val cookie = signIn(redirect = "/dashboard", claims = claims).cookie

        assertThat(authControllerCalls.me(cookie).body?.user?.roles).isEmpty()
    }

    @Test
    fun `login ignores open redirect targets and returns to the dashboard`() {
        val result = signIn(redirect = "//evil.example", claims = adminClaims)

        assertThat(result.finalLocation).isEqualTo("/dashboard")
    }

    @Test
    fun `entities saved in an oidc session are audited with the provider username`() {
        val cookie = signIn(redirect = "/dashboard", claims = adminClaims).cookie

        val created =
            typeCalls
                .createType(
                    CreateOrUpdateClothingTypeRequest(name = "Audit-${UUID.randomUUID()}"),
                    authCookie = cookie,
                )
                .body

        assertThat(created?.metaData?.createdBy).isEqualTo("alice.admin")
        assertThat(created?.metaData?.lastModifiedBy).isEqualTo("alice.admin")
    }

    @Test
    fun `logout ends the session and redirects to the provider's end session endpoint`() {
        val cookie = signIn(redirect = "/dashboard", claims = adminClaims).cookie

        val logout = send(appRequest("/api/public/auth/logout", cookie).POST(noBody()).build())

        assertThat(logout.statusCode()).isEqualTo(302)
        val location = logout.location()
        assertThat(location).startsWith("${oidcProvider.issuerUri()}/endsession?")
        val query = UriComponentsBuilder.fromUriString(location).build().queryParams
        assertThat(query.getFirst("id_token_hint")).isNotBlank()
        assertThat(decode(query.getFirst("post_logout_redirect_uri")))
            .isEqualTo("http://localhost:$port/")

        assertThat(authControllerCalls.me(cookie).body?.authenticated).isFalse
    }

    @Test
    fun `logout returns to the requested page`() {
        assertThat(postLogoutRedirectFor("/swagger-ui/index.html"))
            .isEqualTo("http://localhost:$port/swagger-ui/index.html")
    }

    @Test
    fun `logout ignores open redirect targets and returns to the root`() {
        assertThat(postLogoutRedirectFor("//evil.example")).isEqualTo("http://localhost:$port/")
        assertThat(postLogoutRedirectFor("https://evil.example"))
            .isEqualTo("http://localhost:$port/")
    }

    @Test
    fun `logout accepts a path with placeholder characters`() {
        assertThat(postLogoutRedirectFor("/{unknown}")).startsWith("http://localhost:$port/%")
    }

    @Test
    fun `logout without a session goes straight to the requested page`() {
        val logout =
            send(
                appRequest("/api/public/auth/logout?redirect=/swagger-ui/index.html")
                    .POST(noBody())
                    .build(),
            )

        assertThat(logout.location().withoutAppOrigin()).isEqualTo("/swagger-ui/index.html")
    }

    private fun postLogoutRedirectFor(redirect: String): String? {
        val cookie = signIn(redirect = "/dashboard", claims = adminClaims).cookie
        val logout =
            send(
                appRequest("/api/public/auth/logout?redirect=${encode(redirect)}", cookie)
                    .POST(noBody())
                    .build(),
            )
        val query = UriComponentsBuilder.fromUriString(logout.location()).build().queryParams
        return decode(query.getFirst("post_logout_redirect_uri"))
    }

    @Test
    fun `a session is kept only briefly until the user has signed in`() {
        val entry = send(appRequest("/api/public/auth/login").build())
        val pendingCookie = entry.sessionCookie() ?: error("No session was started")
        val signedInCookie = signIn(redirect = "/dashboard", claims = adminClaims).cookie

        assertThat(idleTimeoutOf(pendingCookie)).isEqualTo(Duration.ofMinutes(30))
        assertThat(idleTimeoutOf(signedInCookie)).isEqualTo(Duration.ofHours(12))
    }

    @Test
    fun `a user with a long username can sign in and save`() {
        val username = "u".repeat(255)
        val claims = adminClaims.replace("alice.admin", username)
        val cookie = signIn(redirect = "/dashboard", claims = claims).cookie

        val created =
            typeCalls
                .createType(
                    CreateOrUpdateClothingTypeRequest(name = "Audit-${UUID.randomUUID()}"),
                    authCookie = cookie,
                )
                .body

        assertThat(created?.metaData?.createdBy).isEqualTo(username)
    }

    @Test
    fun `a failed login redirects to the login error page`() {
        val callback =
            send(appRequest("/login/oauth2/code/ofsm?code=unknown&state=unknown").build())

        assertThat(callback.statusCode()).isEqualTo(302)
        assertThat(callback.location().withoutAppOrigin()).isEqualTo("/login?error")
    }

    private fun idleTimeoutOf(cookie: String): Duration {
        val sessionId = String(Base64.getDecoder().decode(cookie.removePrefix("OFSM_AUTH=")))
        val seconds =
            jdbcTemplate.queryForObject<Long>(
                "SELECT max_inactive_interval FROM spring_session WHERE session_id = ?",
                sessionId,
            )
        return Duration.ofSeconds(checkNotNull(seconds))
    }

    private data class SignInResult(val finalLocation: String, val cookie: String)

    private fun signIn(redirect: String, claims: String): SignInResult {
        val entry = send(appRequest("/api/public/auth/login?redirect=${encode(redirect)}").build())
        assertThat(entry.statusCode()).isEqualTo(302)
        var cookie = entry.sessionCookie() ?: error("Login entry point did not start a session")

        val authorizationRequest = send(appRequest(entry.location(), cookie).build())
        assertThat(authorizationRequest.statusCode()).isEqualTo(302)
        cookie = authorizationRequest.sessionCookie() ?: cookie
        val providerLoginUrl = authorizationRequest.location()
        assertThat(providerLoginUrl).startsWith(oidcProvider.issuerUri())
        assertThat(providerLoginUrl).contains("code_challenge=")

        val providerLogin =
            send(
                HttpRequest.newBuilder(URI.create(providerLoginUrl))
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(
                        HttpRequest.BodyPublishers.ofString(
                            "username=alice&claims=${encode(claims)}",
                        ),
                    )
                    .build(),
            )
        assertThat(providerLogin.statusCode()).isEqualTo(302)

        val callback = send(appRequest(providerLogin.location(), cookie).build())
        assertThat(callback.statusCode()).isEqualTo(302)
        cookie = callback.sessionCookie() ?: cookie

        return SignInResult(finalLocation = callback.location().withoutAppOrigin(), cookie = cookie)
    }

    private fun appRequest(pathOrUrl: String, cookie: String? = null): HttpRequest.Builder {
        val uri = URI.create("http://localhost:$port/").resolve(pathOrUrl)
        val builder = HttpRequest.newBuilder(uri)
        if (cookie != null) builder.header("Cookie", cookie)
        return builder
    }

    private fun send(request: HttpRequest): HttpResponse<String> =
        client.send(request, HttpResponse.BodyHandlers.ofString())

    private fun noBody(): HttpRequest.BodyPublisher = HttpRequest.BodyPublishers.noBody()

    private fun HttpResponse<*>.location(): String =
        headers().firstValue("Location").orElseThrow { AssertionError("No Location header") }

    /** Other origins are kept, so that an open redirect fails the assertion. */
    private fun String.withoutAppOrigin(): String = removePrefix("http://localhost:$port")

    private fun HttpResponse<*>.sessionCookie(): String? =
        headers()
            .allValues("Set-Cookie")
            .map { it.substringBefore(";") }
            .firstOrNull { it.startsWith("OFSM_AUTH=") }

    private fun encode(value: String): String = URLEncoder.encode(value, StandardCharsets.UTF_8)

    private fun decode(value: String?): String? = value?.let {
        URLDecoder.decode(it, StandardCharsets.UTF_8)
    }
}
