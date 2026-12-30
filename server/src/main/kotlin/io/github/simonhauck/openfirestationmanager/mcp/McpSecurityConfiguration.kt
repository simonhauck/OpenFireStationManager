package io.github.simonhauck.openfirestationmanager.mcp

import io.github.simonhauck.openfirestationmanager.security.auth.AuthProperties
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.core.annotation.Order
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpStatus
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.http.SessionCreationPolicy
import org.springframework.security.core.AuthenticationException
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator
import org.springframework.security.oauth2.core.OAuth2AuthenticationException
import org.springframework.security.oauth2.jwt.JwtDecoder
import org.springframework.security.oauth2.jwt.JwtDecoders
import org.springframework.security.oauth2.jwt.JwtValidators
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder
import org.springframework.security.oauth2.jwt.SupplierJwtDecoder
import org.springframework.security.web.AuthenticationEntryPoint
import org.springframework.security.web.SecurityFilterChain
import org.springframework.web.servlet.support.ServletUriComponentsBuilder

object McpPaths {
    const val ENDPOINT = "/mcp"

    /** RFC 9728 */
    const val METADATA = "/.well-known/oauth-protected-resource"

    const val METADATA_CHAIN_ORDER = 2
    const val ENDPOINT_CHAIN_ORDER = 3

    fun resourceUrl(request: HttpServletRequest): String = baseUrl(request) + ENDPOINT

    fun metadataUrl(request: HttpServletRequest): String = baseUrl(request) + METADATA + ENDPOINT

    private fun baseUrl(request: HttpServletRequest): String =
        ServletUriComponentsBuilder.fromContextPath(request).build().toUriString().trimEnd('/')
}

/**
 * `/mcp` accepts only bearer access tokens and never a session. The `401` points MCP clients to the
 * metadata from which they start the browser login.
 */
@Configuration
class McpSecurityConfiguration(
    private val authProperties: AuthProperties,
    @param:Value("\${spring.security.oauth2.client.provider.ofsm.issuer-uri}")
    private val issuerUri: String,
    @param:Value("\${spring.security.oauth2.client.registration.ofsm.client-id}")
    private val clientId: String,
) {

    @Bean
    @Order(McpPaths.METADATA_CHAIN_ORDER)
    fun mcpMetadataSecurityFilterChain(http: HttpSecurity): SecurityFilterChain =
        http
            .securityMatcher(McpPaths.METADATA, "${McpPaths.METADATA}/**")
            .csrf { it.disable() }
            .sessionManagement { it.sessionCreationPolicy(SessionCreationPolicy.STATELESS) }
            .requestCache { it.disable() }
            .logout { it.disable() }
            .authorizeHttpRequests { it.anyRequest().permitAll() }
            .build()

    @Bean
    @Order(McpPaths.ENDPOINT_CHAIN_ORDER)
    fun mcpSecurityFilterChain(http: HttpSecurity): SecurityFilterChain {
        val entryPoint = McpAuthenticationEntryPoint()
        return http
            .securityMatcher(McpPaths.ENDPOINT, "${McpPaths.ENDPOINT}/**")
            .csrf { it.disable() }
            .sessionManagement { it.sessionCreationPolicy(SessionCreationPolicy.STATELESS) }
            .requestCache { it.disable() }
            .logout { it.disable() }
            .oauth2ResourceServer {
                it.authenticationEntryPoint(entryPoint)
                it.jwt { jwt ->
                    jwt.decoder(mcpJwtDecoder())
                    jwt.jwtAuthenticationConverter(
                        McpJwtAuthenticationConverter(authProperties, clientId),
                    )
                }
            }
            .exceptionHandling { it.authenticationEntryPoint(entryPoint) }
            // Each tool checks the OFSM roles itself.
            .authorizeHttpRequests { it.anyRequest().authenticated() }
            .build()
    }

    /** Fetches the provider metadata on first use, not at startup. */
    private fun mcpJwtDecoder(): JwtDecoder = SupplierJwtDecoder {
        val decoder = JwtDecoders.fromIssuerLocation<NimbusJwtDecoder>(issuerUri)
        decoder.setJwtValidator(
            DelegatingOAuth2TokenValidator(
                JwtValidators.createDefaultWithIssuer(issuerUri),
                McpAudienceValidator(authProperties.mcp.acceptedAudiences),
            ),
        )
        decoder
    }
}

/** Adds the metadata URL (RFC 9728) and the token error (RFC 6750) to every `401`. */
class McpAuthenticationEntryPoint : AuthenticationEntryPoint {

    override fun commence(
        request: HttpServletRequest,
        response: HttpServletResponse,
        authException: AuthenticationException,
    ) {
        val parameters = linkedMapOf("resource_metadata" to McpPaths.metadataUrl(request))
        val error = (authException as? OAuth2AuthenticationException)?.error
        if (error != null) {
            parameters["error"] = error.errorCode
            error.description?.let { parameters["error_description"] = it }
        }
        val challenge =
            parameters.entries.joinToString(", ", prefix = "Bearer ") { (name, value) ->
                "$name=\"${value.replace("\\", "").replace("\"", "'")}\""
            }
        response.setHeader(HttpHeaders.WWW_AUTHENTICATE, challenge)
        response.status = HttpStatus.UNAUTHORIZED.value()
    }
}
