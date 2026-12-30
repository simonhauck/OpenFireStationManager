package io.github.simonhauck.openfirestationmanager.common

import java.net.URI
import org.springframework.context.annotation.Configuration
import org.springframework.http.HttpRequest
import org.springframework.http.ProblemDetail
import org.springframework.web.ErrorResponse
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer

/**
 * Fills [ProblemDetail.instance] with the path of the failed request, as documented in the API
 * contract. Spring Framework stopped doing this on its own in 7.1.
 */
@Configuration
class ProblemDetailConfiguration : WebMvcConfigurer {

    override fun addErrorResponseInterceptors(
        interceptors: MutableList<ErrorResponse.Interceptor>,
    ) {
        interceptors.add(RequestPathInstanceInterceptor())
    }
}

private class RequestPathInstanceInterceptor : ErrorResponse.Interceptor {

    override fun handleError(detail: ProblemDetail, errorResponse: ErrorResponse?) = Unit

    override fun handleError(
        detail: ProblemDetail,
        errorResponse: ErrorResponse?,
        request: HttpRequest,
    ) {
        if (detail.instance == null) {
            detail.instance = URI.create(request.uri.rawPath)
        }
    }
}
