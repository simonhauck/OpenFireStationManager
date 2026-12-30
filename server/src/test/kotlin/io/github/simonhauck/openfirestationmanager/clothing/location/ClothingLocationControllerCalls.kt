package io.github.simonhauck.openfirestationmanager.clothing.location

import io.github.simonhauck.openfirestationmanager.clothing.item.ResolvedClothingItem
import io.github.simonhauck.openfirestationmanager.testutil.exchange
import io.github.simonhauck.openfirestationmanager.testutil.postForEntity
import org.springframework.http.HttpEntity
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpMethod
import org.springframework.http.ProblemDetail
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.test.web.servlet.client.RestTestClient

@Component
class ClothingLocationControllerCalls(private val restTestClient: RestTestClient) {

    fun getAllLocations(authCookie: String? = null): ResponseEntity<Array<ClothingLocation>> {
        return restTestClient.exchange<Array<ClothingLocation>>(
            "/api/clothing/locations",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun getLocationById(id: Long, authCookie: String? = null): ResponseEntity<ClothingLocation> {
        return restTestClient.exchange<ClothingLocation>(
            "/api/clothing/locations/$id",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun getItems(
        id: Long,
        authCookie: String? = null,
    ): ResponseEntity<Array<ResolvedClothingItem>> {
        return restTestClient.exchange<Array<ResolvedClothingItem>>(
            "/api/clothing/locations/$id/items",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun getItemsExpectingError(
        id: Long,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.exchange<ProblemDetail>(
            "/api/clothing/locations/$id/items",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun createLocation(
        request: CreateClothingLocationRequest,
        authCookie: String? = null,
    ): ResponseEntity<ClothingLocation> {
        return restTestClient.postForEntity<ClothingLocation>(
            "/api/clothing/locations",
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun createLocationExpectingError(
        request: CreateClothingLocationRequest,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.postForEntity<ProblemDetail>(
            "/api/clothing/locations",
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun createBatchLocations(
        request: BatchCreateClothingLocationsRequest,
        authCookie: String? = null,
    ): ResponseEntity<Array<ClothingLocation>> {
        return restTestClient.postForEntity<Array<ClothingLocation>>(
            "/api/clothing/locations/batch",
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun updateLocation(
        id: Long,
        request: CreateClothingLocationRequest,
        authCookie: String? = null,
    ): ResponseEntity<ClothingLocation> {
        return restTestClient.exchange<ClothingLocation>(
            "/api/clothing/locations/$id",
            HttpMethod.PATCH,
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun updateLocationExpectingError(
        id: Long,
        request: CreateClothingLocationRequest,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.exchange<ProblemDetail>(
            "/api/clothing/locations/$id",
            HttpMethod.PATCH,
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun deleteLocation(id: Long, authCookie: String? = null): ResponseEntity<Void> {
        return restTestClient.exchange<Void>(
            "/api/clothing/locations/$id",
            HttpMethod.DELETE,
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
