package io.github.simonhauck.openfirestationmanager.clothing.item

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
class ClothingItemControllerCalls(private val restTestClient: RestTestClient) {

    fun getAllItems(authCookie: String? = null): ResponseEntity<Array<ResolvedClothingItem>> {
        return restTestClient.exchange<Array<ResolvedClothingItem>>(
            "/api/clothing/items",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun getAllItemsExpectingError(authCookie: String? = null): ResponseEntity<ProblemDetail> {
        return restTestClient.exchange<ProblemDetail>(
            "/api/clothing/items",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun getItemById(
        id: Long,
        authCookie: String? = null,
    ): ResponseEntity<ResolvedClothingItem> {
        return restTestClient.exchange<ResolvedClothingItem>(
            "/api/clothing/items/$id",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun getItemByIdExpectingError(
        id: Long,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.exchange<ProblemDetail>(
            "/api/clothing/items/$id",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun createItem(
        request: CreateOrUpdateClothingItemRequest,
        authCookie: String? = null,
    ): ResponseEntity<ClothingItem> {
        return restTestClient.postForEntity<ClothingItem>(
            "/api/clothing/items",
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun createBatchItems(
        request: BatchCreateClothingItemsRequest,
        authCookie: String? = null,
    ): ResponseEntity<Array<ClothingItem>> {
        return restTestClient.postForEntity<Array<ClothingItem>>(
            "/api/clothing/items/batch",
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun createItemExpectingError(
        request: CreateOrUpdateClothingItemRequest,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.postForEntity<ProblemDetail>(
            "/api/clothing/items",
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun updateItem(
        id: Long,
        request: CreateOrUpdateClothingItemRequest,
        authCookie: String? = null,
    ): ResponseEntity<ClothingItem> {
        return restTestClient.exchange<ClothingItem>(
            "/api/clothing/items/$id",
            HttpMethod.PATCH,
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun updateItemExpectingError(
        id: Long,
        request: CreateOrUpdateClothingItemRequest,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.exchange<ProblemDetail>(
            "/api/clothing/items/$id",
            HttpMethod.PATCH,
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun deleteItem(id: Long, authCookie: String? = null): ResponseEntity<Void> {
        return restTestClient.exchange<Void>(
            "/api/clothing/items/$id",
            HttpMethod.DELETE,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun deleteItemExpectingError(
        id: Long,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.exchange<ProblemDetail>(
            "/api/clothing/items/$id",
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
