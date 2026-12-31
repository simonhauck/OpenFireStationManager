package io.github.simonhauck.openfirestationmanager.mcp

import io.github.simonhauck.openfirestationmanager.security.auth.AuthProperties
import io.github.simonhauck.openfirestationmanager.security.auth.OfsmUserFactory
import io.github.simonhauck.openfirestationmanager.security.auth.RoleMapper
import org.springframework.core.convert.converter.Converter
import org.springframework.security.authentication.AbstractAuthenticationToken
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.oauth2.core.OAuth2Error
import org.springframework.security.oauth2.core.OAuth2ErrorCodes
import org.springframework.security.oauth2.core.OAuth2TokenValidator
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult
import org.springframework.security.oauth2.jwt.Jwt
import org.springframework.security.oauth2.server.resource.InvalidBearerTokenException
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken

/** Rejects access tokens issued for other applications. */
class McpAudienceValidator(private val acceptedAudiences: Collection<String>) :
    OAuth2TokenValidator<Jwt> {

    override fun validate(token: Jwt): OAuth2TokenValidatorResult {
        val audiences: List<String> = token.audience.orEmpty()
        if (audiences.any { it in acceptedAudiences }) return OAuth2TokenValidatorResult.success()

        return OAuth2TokenValidatorResult.failure(
            OAuth2Error(
                OAuth2ErrorCodes.INVALID_TOKEN,
                "The token was not issued for this resource (audience mismatch)",
                null,
            ),
        )
    }
}

/** Reads username and roles from the access token by the same rules as the browser login. */
class McpJwtAuthenticationConverter(private val authProperties: AuthProperties, clientId: String) :
    Converter<Jwt, AbstractAuthenticationToken> {

    private val roleMapper = RoleMapper(clientId, authProperties.roles.ofsmMapping)

    override fun convert(source: Jwt): AbstractAuthenticationToken {
        val authorities =
            roleMapper.map(source.claims).map {
                SimpleGrantedAuthority("${OfsmUserFactory.ROLE_PREFIX}${it.name}")
            }
        val name =
            source.getClaimAsString(authProperties.usernameClaim)
                ?: source.subject
                ?: throw InvalidBearerTokenException("The access token has no subject")
        return JwtAuthenticationToken(source, authorities, name)
    }
}
