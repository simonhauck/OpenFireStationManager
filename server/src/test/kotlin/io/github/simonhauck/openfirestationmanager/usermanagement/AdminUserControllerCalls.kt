package io.github.simonhauck.openfirestationmanager.usermanagement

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
class AdminUserControllerCalls(private val restTestClient: RestTestClient) {

    fun getAllUsers(authCookie: String? = null): ResponseEntity<Array<UserAccount>> {
        return restTestClient.exchange<Array<UserAccount>>(
            "/api/admin/users",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun getAllUsersExpectingError(authCookie: String? = null): ResponseEntity<ProblemDetail> {
        return restTestClient.exchange<ProblemDetail>(
            "/api/admin/users",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun getUserById(id: Long, authCookie: String? = null): ResponseEntity<UserAccount> {
        return restTestClient.exchange<UserAccount>(
            "/api/admin/users/$id",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun getUserByIdExpectingError(
        id: Long,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.exchange<ProblemDetail>(
            "/api/admin/users/$id",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    fun createUser(
        request: CreateUserRequest,
        authCookie: String? = null,
    ): ResponseEntity<UserAccount> {
        return restTestClient.postForEntity<UserAccount>(
            "/api/admin/users",
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun updateUser(
        id: Long,
        request: UpdateUserRequest,
        authCookie: String? = null,
    ): ResponseEntity<UserAccount> {
        return restTestClient.exchange<UserAccount>(
            "/api/admin/users/$id",
            HttpMethod.PATCH,
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun updateUserExpectingError(
        id: Long,
        request: UpdateUserRequest,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.exchange<ProblemDetail>(
            "/api/admin/users/$id",
            HttpMethod.PATCH,
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun createUserExpectingError(
        request: CreateUserRequest,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.postForEntity<ProblemDetail>(
            "/api/admin/users",
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun changePassword(
        id: Long,
        request: ChangePasswordRequest,
        authCookie: String? = null,
    ): ResponseEntity<UserAccount> {
        return restTestClient.exchange<UserAccount>(
            "/api/admin/users/$id/password",
            HttpMethod.PUT,
            HttpEntity(request, headersWithCookie(authCookie)),
        )
    }

    fun changePasswordExpectingError(
        id: Long,
        request: ChangePasswordRequest,
        authCookie: String? = null,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.exchange<ProblemDetail>(
            "/api/admin/users/$id/password",
            HttpMethod.PUT,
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
