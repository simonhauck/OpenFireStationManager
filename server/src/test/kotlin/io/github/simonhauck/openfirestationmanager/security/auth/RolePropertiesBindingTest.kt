package io.github.simonhauck.openfirestationmanager.security.auth

import io.github.simonhauck.openfirestationmanager.usermanagement.UserRole
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.boot.context.properties.EnableConfigurationProperties
import org.springframework.boot.test.context.ConfigDataApplicationContextInitializer
import org.springframework.boot.test.context.runner.ApplicationContextRunner

class RolePropertiesBindingTest {

    @Test
    fun `reads comma-separated client roles from the environment variable`() {
        ApplicationContextRunner()
            .withInitializer(ConfigDataApplicationContextInitializer())
            .withPropertyValues("OIDC_ROLE_KLEIDERWART=kleiderkammer,geraetewart")
            .withUserConfiguration(Config::class.java)
            .run { context ->
                val mapping = context.getBean(AuthProperties::class.java).roles.ofsmMapping

                assertThat(mapping?.get(UserRole.KLEIDERWART))
                    .containsExactly("kleiderkammer", "geraetewart")
                assertThat(mapping?.get(UserRole.ADMIN)).containsExactly("ofsm-admin")
            }
    }

    @EnableConfigurationProperties(AuthProperties::class) private class Config
}
