package io.github.simonhauck.openfirestationmanager.security.auth

import io.github.simonhauck.openfirestationmanager.usermanagement.UserRole
import org.assertj.core.api.Assertions.assertThat
import org.assertj.core.api.Assertions.assertThatThrownBy
import org.junit.jupiter.api.Test

class RoleMapperTest {

    private val devMapping =
        mapOf(
            UserRole.ADMIN to listOf("ofsm-admin"),
            UserRole.KLEIDERWART to listOf("ofsm-kleiderwart", "kleiderkammer"),
            UserRole.USER to listOf("ofsm-user"),
        )

    private fun clientRoles(vararg roles: String): Map<String, Any?> =
        mapOf("resource_access" to mapOf("ofsm" to mapOf("roles" to roles.toList())))

    @Test
    fun `maps provider roles through the configured mapping and ignores unmapped roles`() {
        val roles =
            RoleMapper("ofsm", mapping = devMapping)
                .map(clientRoles("kleiderkammer", "ofsm-user", "offline_access", "KLEIDERWART"))

        assertThat(roles).containsExactly(UserRole.USER, UserRole.KLEIDERWART)
    }

    @Test
    fun `uses identity mapping when no mapping is configured`() {
        val roles = RoleMapper("ofsm").map(clientRoles("KLEIDERWART", "ofsm-admin"))

        assertThat(roles).containsExactly(UserRole.KLEIDERWART)
    }

    @Test
    fun `a configured mapping is authoritative and disables the identity mapping`() {
        val roles = RoleMapper("ofsm", mapping = devMapping).map(clientRoles("USER", "ADMIN"))

        assertThat(roles).isEmpty()
    }

    @Test
    fun `an OFSM role missing from a configured mapping is not granted`() {
        val mapping = mapOf(UserRole.USER to listOf("ofsm-user"))

        val roles =
            RoleMapper("ofsm", mapping = mapping).map(clientRoles("ofsm-user", "KLEIDERWART"))

        assertThat(roles).containsExactly(UserRole.USER)
    }

    @Test
    fun `admin is expanded to every role`() {
        val roles = RoleMapper("ofsm", mapping = devMapping).map(clientRoles("ofsm-admin"))

        assertThat(roles).containsExactlyElementsOf(UserRole.entries)
    }

    @Test
    fun `returns no roles when the claim is missing`() {
        val roles = RoleMapper("ofsm", mapping = devMapping).map(mapOf("sub" to "someone"))

        assertThat(roles).isEmpty()
    }

    @Test
    fun `ignores realm roles and roles of other clients`() {
        val claims =
            mapOf(
                "realm_access" to mapOf("roles" to listOf("ofsm-admin")),
                "resource_access" to mapOf("other" to mapOf("roles" to listOf("ofsm-admin"))),
            )

        assertThat(RoleMapper("ofsm", mapping = devMapping).map(claims)).isEmpty()
    }

    @Test
    fun `maps several provider roles to the same OFSM role`() {
        val mapper = RoleMapper("ofsm", mapping = devMapping)

        assertThat(mapper.map(clientRoles("ofsm-kleiderwart")))
            .containsExactly(UserRole.KLEIDERWART)
        assertThat(mapper.map(clientRoles("kleiderkammer"))).containsExactly(UserRole.KLEIDERWART)
        assertThat(mapper.map(clientRoles("ofsm-kleiderwart", "kleiderkammer")))
            .containsExactly(UserRole.KLEIDERWART)
    }

    @Test
    fun `one provider role may grant several OFSM roles`() {
        val mapping =
            mapOf(
                UserRole.USER to listOf("staff"),
                UserRole.KLEIDERWART to listOf("staff", "ofsm-kleiderwart"),
            )

        val roles = RoleMapper("ofsm", mapping = mapping).map(clientRoles("staff"))

        assertThat(roles).containsExactly(UserRole.USER, UserRole.KLEIDERWART)
    }

    @Test
    fun `matching is exact and case sensitive`() {
        val roles =
            RoleMapper("ofsm", mapping = devMapping)
                .map(clientRoles("OFSM-ADMIN", "ofsm-user ", "Ofsm-Kleiderwart"))

        assertThat(roles).isEmpty()
    }

    @Test
    fun `ignores non string claim values`() {
        val claims =
            mapOf(
                "resource_access" to
                    mapOf("ofsm" to mapOf("roles" to listOf(1, null, "ofsm-user"))),
            )

        assertThat(RoleMapper("ofsm", mapping = devMapping).map(claims))
            .containsExactly(UserRole.USER)
    }

    @Test
    fun `role properties reject an unknown mapping key`() {
        assertThatThrownBy { RoleProperties(mapping = mapOf("KLEIDERWAERT" to listOf("x"))) }
            .isInstanceOf(IllegalArgumentException::class.java)
            .hasMessageContaining("app.auth.roles.mapping")
            .hasMessageContaining("KLEIDERWAERT")
            .hasMessageContaining("ADMIN")
    }

    @Test
    fun `role properties accept mapping keys in any case`() {
        val properties = RoleProperties(mapping = mapOf("kleiderwart" to listOf("x")))

        assertThat(properties.ofsmMapping).containsOnlyKeys(UserRole.KLEIDERWART)
    }

    @Test
    fun `role properties resolve mapping keys to OFSM roles`() {
        val properties =
            RoleProperties(mapping = mapOf("ADMIN" to listOf("a"), "USER" to listOf("b")))

        assertThat(properties.ofsmMapping)
            .containsExactlyInAnyOrderEntriesOf(
                mapOf(UserRole.ADMIN to listOf("a"), UserRole.USER to listOf("b")),
            )
    }
}
