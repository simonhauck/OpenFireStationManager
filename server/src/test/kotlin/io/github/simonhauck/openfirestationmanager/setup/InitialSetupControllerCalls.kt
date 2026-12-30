package io.github.simonhauck.openfirestationmanager.setup

import io.github.simonhauck.openfirestationmanager.testutil.postForEntity
import io.github.simonhauck.openfirestationmanager.usermanagement.UserAccount
import org.springframework.http.ProblemDetail
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.test.web.servlet.client.RestTestClient

@Component
class InitialSetupControllerCalls(private val restTestClient: RestTestClient) {

    fun createInitialAdmin(request: InitialAdminSetupRequest): ResponseEntity<UserAccount> {
        return restTestClient.postForEntity<UserAccount>(
            "/api/public/setup/initial-admin",
            request,
        )
    }

    fun createInitialAdminExpectingProblem(
        request: InitialAdminSetupRequest,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.postForEntity<ProblemDetail>(
            "/api/public/setup/initial-admin",
            request,
        )
    }
}
