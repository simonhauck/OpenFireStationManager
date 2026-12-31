package io.github.simonhauck.openfirestationmanager.security.auth

import io.github.simonhauck.openfirestationmanager.usermanagement.UserRole

/**
 * Derives the OFSM roles from the provider's client roles, which Keycloak puts into
 * `resource_access.<clientId>.roles`. [mapping] lists the client roles that grant each OFSM role;
 * without it, the names must be equal.
 */
class RoleMapper(
    private val clientId: String,
    private val mapping: Map<UserRole, List<String>>? = null,
) {

    fun map(claims: Map<String, Any?>): Set<UserRole> {
        val clientRoles = clientRoles(claims)
        return expand(
            UserRole.entries.filter { role -> namesFor(role).any { it in clientRoles } },
        )
    }

    private fun namesFor(role: UserRole): List<String> =
        if (mapping == null) listOf(role.name) else mapping[role].orEmpty()

    private fun clientRoles(claims: Map<String, Any?>): Set<String> {
        val access = claims["resource_access"] as? Map<*, *>
        val client = access?.get(clientId) as? Map<*, *>
        val roles = client?.get("roles") as? Collection<*>
        return roles.orEmpty().filterIsInstance<String>().toSet()
    }

    companion object {
        /** `ADMIN` implies every role. */
        fun expand(roles: Collection<UserRole>): Set<UserRole> =
            if (UserRole.ADMIN in roles) UserRole.entries.toSet()
            else UserRole.entries.filter { it in roles }.toSet()
    }
}
