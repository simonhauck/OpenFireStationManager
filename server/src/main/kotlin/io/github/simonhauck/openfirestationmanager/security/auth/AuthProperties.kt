package io.github.simonhauck.openfirestationmanager.security.auth

import io.github.simonhauck.openfirestationmanager.usermanagement.UserRole
import java.time.Duration
import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties("app.auth")
data class AuthProperties(
    /** Claim used as username, also in audit fields. Falls back to `sub`. */
    val usernameClaim: String = "preferred_username",
    val roles: RoleProperties = RoleProperties(),
    val session: SessionProperties = SessionProperties(),
    val mcp: McpAuthProperties = McpAuthProperties(),
)

data class SessionProperties(
    val idleTimeout: Duration = Duration.ofHours(12),
    /** Ends the session even while it is in use. See [SessionMaxAgeFilter]. */
    val maxAge: Duration = Duration.ofHours(24),
) {
    init {
        require(idleTimeout.isPositive) { "app.auth.session.idle-timeout must be positive" }
        require(maxAge.isPositive) { "app.auth.session.max-age must be positive" }
    }
}

data class McpAuthProperties(
    /** Never add the browser client's ID: its ID tokens would then pass as access tokens. */
    val acceptedAudiences: List<String> = listOf(DEFAULT_AUDIENCE),
) {
    init {
        require(acceptedAudiences.any { it.isNotBlank() }) {
            "app.auth.mcp.accepted-audiences must contain at least one audience " +
                "(default: $DEFAULT_AUDIENCE)"
        }
    }

    companion object {
        const val DEFAULT_AUDIENCE = "ofsm-mcp"
    }
}

data class RoleProperties(
    /**
     * OFSM role to the client roles that grant it. Keys are matched case-insensitively because
     * environment variables lose their case.
     */
    val mapping: Map<String, List<String>>? = null,
) {

    val ofsmMapping: Map<UserRole, List<String>>? = mapping?.mapKeys { (key, _) ->
        UserRole.entries.firstOrNull { it.name.equals(key, ignoreCase = true) }
            ?: throw IllegalArgumentException(
                "app.auth.roles.mapping contains the unknown OFSM role '$key'; " +
                    "valid keys are ${UserRole.entries.joinToString { it.name }}",
            )
    }
}
