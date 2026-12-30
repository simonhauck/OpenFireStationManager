package io.github.simonhauck.openfirestationmanager.member

import io.github.simonhauck.openfirestationmanager.testutil.exchange
import io.github.simonhauck.openfirestationmanager.testutil.postForEntity
import org.springframework.http.HttpEntity
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpMethod
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.test.web.servlet.client.RestTestClient

@Component
class MemberControllerCalls(private val restTestClient: RestTestClient) {

    fun getAllMembers(authCookie: String? = null): ResponseEntity<Array<Member>> {
        return restTestClient.exchange<Array<Member>>(
            "/api/members",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun getMemberById(id: Long, authCookie: String? = null): ResponseEntity<Member> {
        return restTestClient.exchange<Member>(
            "/api/members/$id",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun createMember(
        request: CreateOrUpdateMemberRequest,
        authCookie: String? = null,
    ): ResponseEntity<Member> {
        return restTestClient.postForEntity<Member>(
            "/api/members",
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun updateMember(
        id: Long,
        request: CreateOrUpdateMemberRequest,
        authCookie: String? = null,
    ): ResponseEntity<Member> {
        return restTestClient.exchange<Member>(
            "/api/members/$id",
            HttpMethod.PATCH,
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun deleteMember(id: Long, authCookie: String? = null): ResponseEntity<Void> {
        return restTestClient.exchange<Void>(
            "/api/members/$id",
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
