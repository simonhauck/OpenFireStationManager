package io.github.simonhauck.openfirestationmanager.legal.privacypolicy

import io.github.simonhauck.openfirestationmanager.testutil.getForEntity
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.test.web.servlet.client.RestTestClient

@Component
class PrivacyPolicyPublicControllerCalls(private val restTestClient: RestTestClient) {

    fun getPrivacyPolicy(): ResponseEntity<ByteArray> {
        return restTestClient.getForEntity<ByteArray>("/privacy-policy")
    }
}
