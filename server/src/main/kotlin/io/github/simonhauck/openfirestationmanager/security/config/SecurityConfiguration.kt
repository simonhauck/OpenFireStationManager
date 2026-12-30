package io.github.simonhauck.openfirestationmanager.security.config

import io.github.simonhauck.openfirestationmanager.security.auth.AuthProperties
import io.github.simonhauck.openfirestationmanager.security.auth.LoginRedirect
import io.github.simonhauck.openfirestationmanager.security.auth.OfsmUserFactory
import io.github.simonhauck.openfirestationmanager.security.auth.ProviderLogoutUrlResolver
import io.github.simonhauck.openfirestationmanager.security.auth.SessionMaxAgeFilter
import io.github.simonhauck.openfirestationmanager.usermanagement.UserRole
import java.time.Duration
import org.springframework.boot.context.properties.EnableConfigurationProperties
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.http.HttpStatus
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.config.http.SessionCreationPolicy
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService
import org.springframework.security.oauth2.client.web.DefaultOAuth2AuthorizationRequestResolver
import org.springframework.security.oauth2.client.web.HttpSessionOAuth2AuthorizedClientRepository
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestCustomizers
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestRedirectFilter
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.security.web.DefaultRedirectStrategy
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.authentication.AuthenticationSuccessHandler
import org.springframework.security.web.authentication.HttpStatusEntryPoint
import org.springframework.security.web.authentication.SimpleUrlAuthenticationFailureHandler
import org.springframework.security.web.context.HttpSessionSecurityContextRepository
import org.springframework.security.web.context.SecurityContextHolderFilter
import org.springframework.security.web.context.SecurityContextRepository

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@EnableConfigurationProperties(AuthProperties::class)
class SecurityConfiguration {

    @Bean
    fun securityContextRepository(): SecurityContextRepository =
        HttpSessionSecurityContextRepository()

    @Bean
    fun providerLogoutUrlResolver(
        clientRegistrationRepository: ClientRegistrationRepository,
    ): ProviderLogoutUrlResolver = ProviderLogoutUrlResolver(clientRegistrationRepository)

    @Bean
    fun securityFilterChain(
        http: HttpSecurity,
        securityContextRepository: SecurityContextRepository,
        clientRegistrationRepository: ClientRegistrationRepository,
        ofsmUserFactory: OfsmUserFactory,
        authProperties: AuthProperties,
    ): SecurityFilterChain {
        return http
            .csrf { it.disable() }
            .sessionManagement {
                it.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                it.sessionFixation().changeSessionId()
            }
            // Otherwise every 401 would create a session.
            .requestCache { it.disable() }
            // Replaced by POST /api/public/auth/logout.
            .logout { it.disable() }
            .oauth2Login {
                // Client route that shows sign-in errors.
                it.loginPage("/login")
                it.authorizedClientRepository(HttpSessionOAuth2AuthorizedClientRepository())
                it.authorizationEndpoint { endpoint ->
                    endpoint.authorizationRequestResolver(
                        pkceAuthorizationRequestResolver(clientRegistrationRepository),
                    )
                }
                it.userInfoEndpoint { userInfo ->
                    userInfo.oidcUserService(ofsmOidcUserService(ofsmUserFactory))
                }
                it.successHandler(loginSuccessHandler(authProperties.session.idleTimeout))
                it.failureHandler(SimpleUrlAuthenticationFailureHandler(LOGIN_FAILURE_URL))
            }
            .exceptionHandling {
                it.authenticationEntryPoint(HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
            }
            .authorizeHttpRequests {
                it.requestMatchers("/privacy-policy").permitAll()
                it.requestMatchers("/api/public/**").permitAll()
                it.requestMatchers("/api/**")
                    .hasAnyRole(*UserRole.entries.map { role -> role.name }.toTypedArray())
                it.anyRequest().permitAll()
            }
            .securityContext { it.securityContextRepository(securityContextRepository) }
            .addFilterAfter(
                SessionMaxAgeFilter(authProperties.session.maxAge),
                SecurityContextHolderFilter::class.java,
            )
            .build()
    }

    private fun pkceAuthorizationRequestResolver(
        clientRegistrationRepository: ClientRegistrationRepository,
    ): DefaultOAuth2AuthorizationRequestResolver {
        val resolver =
            DefaultOAuth2AuthorizationRequestResolver(
                clientRegistrationRepository,
                OAuth2AuthorizationRequestRedirectFilter.DEFAULT_AUTHORIZATION_REQUEST_BASE_URI,
            )
        resolver.setAuthorizationRequestCustomizer(OAuth2AuthorizationRequestCustomizers.withPkce())
        return resolver
    }

    private fun ofsmOidcUserService(
        ofsmUserFactory: OfsmUserFactory,
    ): OAuth2UserService<OidcUserRequest, OidcUser> {
        val delegate = OidcUserService()
        return OAuth2UserService { userRequest ->
            ofsmUserFactory.fromProviderUser(delegate.loadUser(userRequest))
        }
    }

    private fun loginSuccessHandler(idleTimeout: Duration): AuthenticationSuccessHandler {
        val redirectStrategy = DefaultRedirectStrategy()
        return AuthenticationSuccessHandler { request, response, _ ->
            val session = request.getSession(false)
            val storedTarget = session?.getAttribute(LoginRedirect.SESSION_ATTRIBUTE) as? String
            session?.removeAttribute(LoginRedirect.SESSION_ATTRIBUTE)
            session?.maxInactiveInterval = idleTimeout.toSeconds().toInt()
            redirectStrategy.sendRedirect(request, response, LoginRedirect.sanitize(storedTarget))
        }
    }

    companion object {
        const val LOGIN_FAILURE_URL = "/login?error"
    }
}
