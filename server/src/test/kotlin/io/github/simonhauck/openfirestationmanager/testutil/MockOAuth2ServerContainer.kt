package io.github.simonhauck.openfirestationmanager.testutil

import org.testcontainers.containers.GenericContainer
import org.testcontainers.containers.wait.strategy.Wait
import org.testcontainers.utility.DockerImageName

/** OpenID Connect provider whose login form accepts any username and extra token claims. */
class MockOAuth2ServerContainer :
    GenericContainer<MockOAuth2ServerContainer>(DockerImageName.parse(IMAGE)) {

    init {
        withExposedPorts(PORT)
        waitingFor(Wait.forHttp("/isalive").forPort(PORT))
    }

    fun issuerUri(): String = "http://$host:${getMappedPort(PORT)}/$ISSUER_ID"

    private companion object {
        const val IMAGE = "ghcr.io/navikt/mock-oauth2-server:7.0.1"
        const val PORT = 8080
        const val ISSUER_ID = "default"
    }
}
