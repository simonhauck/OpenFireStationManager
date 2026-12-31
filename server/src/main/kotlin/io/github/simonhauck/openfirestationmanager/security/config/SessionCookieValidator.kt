package io.github.simonhauck.openfirestationmanager.security.config

import jakarta.servlet.http.HttpServletRequest
import java.util.UUID
import org.springframework.beans.factory.config.BeanPostProcessor
import org.springframework.session.web.http.CookieSerializer
import org.springframework.session.web.http.DefaultCookieSerializer
import org.springframework.stereotype.Component

/**
 * Ignores session cookies that do not hold a Spring Session ID (a UUID), so the visitor counts as
 * signed out. Cookies from releases before Spring Session have the same name, and some decode to a
 * zero byte, which PostgreSQL rejects with an error on every request.
 *
 * Wraps Spring Boot's serializer to keep the `server.servlet.session.cookie` settings.
 */
@Component
class SessionCookieValidator : BeanPostProcessor {
    override fun postProcessAfterInitialization(bean: Any, beanName: String): Any =
        if (bean is DefaultCookieSerializer) UuidCookieSerializer(bean) else bean
}

private class UuidCookieSerializer(private val delegate: CookieSerializer) :
    CookieSerializer by delegate {

    override fun readCookieValues(request: HttpServletRequest): List<String> =
        delegate.readCookieValues(request).filter { runCatching { UUID.fromString(it) }.isSuccess }
}
