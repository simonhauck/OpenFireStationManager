package io.github.simonhauck.openfirestationmanager.clothing.movement

import io.github.simonhauck.openfirestationmanager.testutil.exchange
import org.springframework.http.HttpEntity
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpMethod
import org.springframework.http.ProblemDetail
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.test.web.servlet.client.RestTestClient

@Component
class ClothingMovementControllerCalls(private val restTestClient: RestTestClient) {

    /** [query] is the raw query string, for example `page=2&size=10`. */
    fun listMovements(
        query: String = "",
        authCookie: String? = null,
    ): ResponseEntity<ClothingMovementPage> =
        restTestClient.exchange(
            "/api/clothing/movements?$query",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )

    fun listMovementsAsJson(query: String, authCookie: String? = null): ResponseEntity<String> =
        restTestClient.exchange(
            "/api/clothing/movements?$query",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )

    fun listMovementsExpectingError(authCookie: String? = null): ResponseEntity<ProblemDetail> =
        restTestClient.exchange(
            "/api/clothing/movements",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )

    private fun headersWithCookie(authCookie: String?): HttpHeaders {
        val headers = HttpHeaders()
        if (authCookie != null) {
            headers.add(HttpHeaders.COOKIE, authCookie)
        }
        return headers
    }
}
