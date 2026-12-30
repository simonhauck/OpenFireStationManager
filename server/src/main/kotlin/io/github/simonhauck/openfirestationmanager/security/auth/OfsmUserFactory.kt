package io.github.simonhauck.openfirestationmanager.security.auth

import io.github.simonhauck.openfirestationmanager.usermanagement.UserRole
import org.springframework.beans.factory.annotation.Value
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.oauth2.core.oidc.IdTokenClaimNames
import org.springframework.security.oauth2.core.oidc.OidcIdToken
import org.springframework.security.oauth2.core.oidc.OidcUserInfo
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.stereotype.Component

/** Builds the principal of a session, for the OIDC login and the test-only session endpoint. */
@Component
class OfsmUserFactory(
    private val authProperties: AuthProperties,
    @Value("\${spring.security.oauth2.client.registration.ofsm.client-id}") clientId: String,
) {

    private val roleMapper = RoleMapper(clientId, authProperties.roles.ofsmMapping)

    fun fromProviderUser(providerUser: OidcUser): OidcUser =
        create(providerUser.idToken, providerUser.userInfo, roleMapper.map(providerUser.claims))

    fun create(
        idToken: OidcIdToken,
        userInfo: OidcUserInfo?,
        roles: Collection<UserRole>,
    ): OidcUser {
        val authorities =
            RoleMapper.expand(roles).map { SimpleGrantedAuthority("$ROLE_PREFIX${it.name}") }
        val claims = idToken.claims + userInfo?.claims.orEmpty()
        val nameAttributeKey =
            if (claims[authProperties.usernameClaim] != null) authProperties.usernameClaim
            else IdTokenClaimNames.SUB
        return DefaultOidcUser(authorities, idToken, userInfo, nameAttributeKey)
    }

    companion object {
        const val ROLE_PREFIX = "ROLE_"
    }
}
