package io.github.simonhauck.openfirestationmanager.clothing.checkout

import io.github.simonhauck.openfirestationmanager.testutil.postForEntity
import org.springframework.http.HttpEntity
import org.springframework.http.HttpHeaders
import org.springframework.http.ProblemDetail
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.test.web.servlet.client.RestTestClient

@Component
class CheckoutControllerCalls(private val restTestClient: RestTestClient) {

    fun checkout(
        request: CheckoutRequest,
        authCookie: String? = null,
    ): ResponseEntity<CheckoutResponse> {
        return restTestClient.postForEntity<CheckoutResponse>(
            "/api/clothing/checkouts",
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun checkoutExpectingError(
        request: CheckoutRequest,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.postForEntity<ProblemDetail>(
            "/api/clothing/checkouts",
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    private fun headersWithCookie(authCookie: String?): HttpHeaders {
        val headers = HttpHeaders()
        if (authCookie != null) {
            headers.add(HttpHeaders.COOKIE, authCookie)
        }
        return headers
    }
}
