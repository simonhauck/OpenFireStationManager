package io.github.simonhauck.openfirestationmanager.testing

import io.github.simonhauck.openfirestationmanager.testutil.postForEntity
import io.github.simonhauck.openfirestationmanager.usermanagement.UserRole
import org.springframework.http.HttpHeaders
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.test.web.servlet.client.RestTestClient

@Component
class TestSessionControllerCalls(private val restTestClient: RestTestClient) {

    fun createSession(request: TestSessionRequest): ResponseEntity<Void> {
        return restTestClient.postForEntity<Void>("/api/test/session", request)
    }

    fun createSessionCookie(
        roles: List<UserRole>,
        username: String = "test-session-user",
        firstName: String = "Test",
        lastName: String = "User",
    ): String {
        val response =
            createSession(
                TestSessionRequest(
                    username = username,
                    firstName = firstName,
                    lastName = lastName,
                    roles = roles,
                ),
            )
        return extractAuthCookie(response) ?: error("No auth cookie returned for test session")
    }

    fun extractAuthCookie(response: ResponseEntity<*>): String? {
        return response.headers[HttpHeaders.SET_COOKIE]?.firstNotNullOfOrNull { setCookieHeader ->
            setCookieHeader.split("; ").find { cookiePart -> cookiePart.startsWith("OFSM_AUTH=") }
        }
    }
}
