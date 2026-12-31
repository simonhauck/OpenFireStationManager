package io.github.simonhauck.openfirestationmanager.common

import jakarta.servlet.http.HttpServletRequest
import org.springdoc.core.properties.SwaggerUiConfigProperties
import org.springdoc.core.properties.SwaggerUiOAuthProperties
import org.springdoc.core.providers.ObjectMapperProvider
import org.springdoc.webmvc.ui.SwaggerIndexPageTransformer
import org.springdoc.webmvc.ui.SwaggerIndexTransformer
import org.springdoc.webmvc.ui.SwaggerWelcomeCommon
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.core.io.ClassPathResource
import org.springframework.core.io.Resource
import org.springframework.web.servlet.resource.ResourceTransformerChain
import org.springframework.web.servlet.resource.TransformedResource

@Configuration
class SwaggerUiConfiguration {

    @Bean
    fun swaggerIndexTransformer(
        swaggerUiConfig: SwaggerUiConfigProperties,
        swaggerUiOAuthProperties: SwaggerUiOAuthProperties,
        swaggerWelcomeCommon: SwaggerWelcomeCommon,
        objectMapperProvider: ObjectMapperProvider,
    ): SwaggerIndexTransformer =
        ProviderLoginTransformer(
            swaggerUiConfig,
            swaggerUiOAuthProperties,
            swaggerWelcomeCommon,
            objectMapperProvider,
        )
}

/** Adds `swagger-ui-login-plugin.js` to the script that starts Swagger UI. */
private class ProviderLoginTransformer(
    swaggerUiConfig: SwaggerUiConfigProperties,
    swaggerUiOAuthProperties: SwaggerUiOAuthProperties,
    swaggerWelcomeCommon: SwaggerWelcomeCommon,
    objectMapperProvider: ObjectMapperProvider,
) :
    SwaggerIndexPageTransformer(
        swaggerUiConfig,
        swaggerUiOAuthProperties,
        swaggerWelcomeCommon,
        objectMapperProvider,
    ) {

    override fun transform(
        request: HttpServletRequest,
        resource: Resource,
        transformerChain: ResourceTransformerChain,
    ): Resource {
        val transformed = super.transform(request, resource, transformerChain)
        if (resource.filename != "swagger-initializer.js") return transformed

        val script = transformed.inputStream.use { it.readBytes().decodeToString() }
        val scriptWithPlugin =
            loginPlugin + script.replace("plugins: [", "plugins: [ProviderLoginPlugin,")
        return TransformedResource(transformed, scriptWithPlugin.encodeToByteArray())
    }

    private val loginPlugin =
        ClassPathResource("swagger-ui-login-plugin.js").getContentAsString(Charsets.UTF_8)
}
