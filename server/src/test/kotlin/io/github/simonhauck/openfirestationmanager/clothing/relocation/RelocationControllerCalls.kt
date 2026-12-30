package io.github.simonhauck.openfirestationmanager.clothing.relocation

import io.github.simonhauck.openfirestationmanager.clothing.item.ClothingItem
import io.github.simonhauck.openfirestationmanager.testutil.postForEntity
import org.springframework.http.HttpEntity
import org.springframework.http.HttpHeaders
import org.springframework.http.ProblemDetail
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.test.web.servlet.client.RestTestClient

@Component
class RelocationControllerCalls(private val restTestClient: RestTestClient) {

    fun relocate(
        request: RelocationRequest,
        authCookie: String? = null,
    ): ResponseEntity<List<ClothingItem>> {
        return restTestClient.postForEntity<List<ClothingItem>>(
            "/api/clothing/relocation",
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun relocateExpectingError(
        request: RelocationRequest,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.postForEntity<ProblemDetail>(
            "/api/clothing/relocation",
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
