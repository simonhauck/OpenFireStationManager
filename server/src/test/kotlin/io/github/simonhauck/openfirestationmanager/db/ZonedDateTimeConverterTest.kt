package io.github.simonhauck.openfirestationmanager.db

import java.sql.JDBCType
import java.sql.Timestamp
import java.time.Instant
import java.time.OffsetDateTime
import java.time.ZoneId
import java.util.TimeZone
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test

class ZonedDateTimeConverterTest {

    private val instant = Instant.parse("2026-07-01T10:15:30Z")

    @Test
    fun `should write the instant with its offset`() {
        val value =
            ZonedDateTimeToTimestampConverter().convert(instant.atZone(ZoneId.of("Asia/Tokyo")))

        assertThat(value.jdbcType).isEqualTo(JDBCType.TIMESTAMP_WITH_TIMEZONE)
        assertThat(value.value).isEqualTo(OffsetDateTime.parse("2026-07-01T10:15:30Z"))
    }

    @Test
    fun `should read the instant independent of the JVM time zone`() {
        val originalTimeZone = TimeZone.getDefault()
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Tokyo"))
        try {
            val result = TimestampToZonedDateTimeConverter().convert(Timestamp.from(instant))

            assertThat(result.toInstant()).isEqualTo(instant)
        } finally {
            TimeZone.setDefault(originalTimeZone)
        }
    }
}
