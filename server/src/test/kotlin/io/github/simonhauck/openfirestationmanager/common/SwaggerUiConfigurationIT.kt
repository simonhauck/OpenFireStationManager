package io.github.simonhauck.openfirestationmanager.common

import io.github.simonhauck.openfirestationmanager.IntegrationTest
import io.github.simonhauck.openfirestationmanager.testutil.getForEntity
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.test.web.servlet.client.RestTestClient

class SwaggerUiConfigurationIT : IntegrationTest() {

    @Autowired private lateinit var restTestClient: RestTestClient

    @Test
    fun `swagger ui should start with the provider login plugin`() {
        val script = restTestClient.getForEntity<String>("/swagger-ui/swagger-initializer.js").body

        assertThat(script)
            .contains("const ProviderLoginPlugin =")
            .contains("plugins: [ProviderLoginPlugin,")
            .contains("/schema.json/swagger-config")
    }
}
