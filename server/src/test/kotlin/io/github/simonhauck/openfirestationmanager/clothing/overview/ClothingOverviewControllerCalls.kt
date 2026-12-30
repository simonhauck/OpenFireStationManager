package io.github.simonhauck.openfirestationmanager.clothing.overview

import io.github.simonhauck.openfirestationmanager.testutil.exchange
import org.springframework.http.HttpEntity
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpMethod
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.test.web.servlet.client.RestTestClient

@Component
class ClothingOverviewControllerCalls(private val restTestClient: RestTestClient) {

    fun getSummariesByType(authCookie: String? = null): ResponseEntity<Array<ClothingTypeSummary>> {
        return restTestClient.exchange<Array<ClothingTypeSummary>>(
            "/api/clothing/overview/summary/type",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun getDashboardLocationSummaries(
        authCookie: String? = null,
    ): ResponseEntity<Array<ClothingLocationSummary>> {
        return restTestClient.exchange<Array<ClothingLocationSummary>>(
            "/api/clothing/overview/dashboard/location",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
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
