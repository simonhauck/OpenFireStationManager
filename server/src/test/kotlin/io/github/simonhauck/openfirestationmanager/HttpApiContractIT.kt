package io.github.simonhauck.openfirestationmanager

import io.github.simonhauck.openfirestationmanager.testutil.ResourceLoader
import io.github.simonhauck.openfirestationmanager.testutil.getForEntity
import java.io.File
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.test.web.servlet.client.RestTestClient
import tools.jackson.databind.JsonNode
import tools.jackson.databind.json.JsonMapper
import tools.jackson.databind.node.ObjectNode

class HttpApiContractIT : IntegrationTest() {

    @Autowired private lateinit var restTestClient: RestTestClient

    @Autowired private lateinit var objectMapper: JsonMapper

    private val resourceLoader = ResourceLoader(javaClass)

    @Test
    fun `should match the http api definition specified in the API file`() {
        val actual = restTestClient.getForEntity<String>("/schema.json").body
        val expected = resourceLoader.readFromClassLoader("open-api-contract.json")

        val actualJson = objectMapper.readTree(actual) as ObjectNode
        val expectedJson = objectMapper.readTree(expected) as ObjectNode

        actualJson.remove("servers")
        expectedJson.remove("servers")

        runCatching { assertThat(actualJson.toString()).isEqualTo(expectedJson.toString()) }
            .onFailure { checkIfApiShouldBeUpdated(actualJson, it) }
    }

    private fun checkIfApiShouldBeUpdated(actual: JsonNode, throwable: Throwable) {
        if (System.getenv("UPDATE_SNAPSHOT") != "true") throw throwable

        val openApiPath = File("src/main/resources/open-api-contract.json")
        openApiPath.writeText(actual.toPrettyString())
    }
}
