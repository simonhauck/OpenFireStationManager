package io.github.simonhauck.openfirestationmanager.db

import java.sql.JDBCType
import java.sql.Timestamp
import java.time.ZoneOffset
import java.time.ZonedDateTime
import org.springframework.core.convert.converter.Converter
import org.springframework.data.convert.ReadingConverter
import org.springframework.data.convert.WritingConverter
import org.springframework.data.jdbc.core.mapping.JdbcValue
import org.springframework.stereotype.Component

/** Sends the offset along, so the stored instant does not depend on the time zone of the JVM. */
@Component
@WritingConverter
class ZonedDateTimeToTimestampConverter :
    Converter<ZonedDateTime, JdbcValue>, SpringDataJdbcConverter {
    override fun convert(source: ZonedDateTime): JdbcValue =
        JdbcValue.of(
            source.withZoneSameInstant(ZoneOffset.UTC).toOffsetDateTime(),
            JDBCType.TIMESTAMP_WITH_TIMEZONE,
        )
}

@Component
@ReadingConverter
class TimestampToZonedDateTimeConverter :
    Converter<Timestamp, ZonedDateTime>, SpringDataJdbcConverter {

    override fun convert(source: Timestamp): ZonedDateTime =
        source.toInstant().atZone(ZoneOffset.UTC)
}
