package io.github.simonhauck.openfirestationmanager.testutil

import org.springframework.http.HttpEntity
import org.springframework.http.HttpMethod
import org.springframework.http.ResponseEntity
import org.springframework.test.web.servlet.client.RestTestClient
import org.springframework.test.web.servlet.client.returnResult

/**
 * Sends [request] and returns the decoded response without asserting on the status, so that tests
 * can inspect successful and failed responses alike.
 */
inline fun <reified T : Any> RestTestClient.exchange(
    url: String,
    method: HttpMethod,
    request: HttpEntity<*> = HttpEntity.EMPTY,
): ResponseEntity<T> {
    val spec = method(method).uri(url).headers { it.addAll(request.headers) }
    request.body?.let { spec.body(it) }

    val result = spec.exchange().returnResult<T>()
    return ResponseEntity.status(result.status)
        .headers(result.responseHeaders)
        .body(result.responseBody)
}

/** Posts [request], which is either a plain body or an [HttpEntity] carrying body and headers. */
inline fun <reified T : Any> RestTestClient.postForEntity(
    url: String,
    request: Any,
): ResponseEntity<T> =
    exchange(url, HttpMethod.POST, request as? HttpEntity<*> ?: HttpEntity(request))

inline fun <reified T : Any> RestTestClient.getForEntity(url: String): ResponseEntity<T> =
    exchange(url, HttpMethod.GET)
