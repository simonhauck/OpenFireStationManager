package io.github.simonhauck.openfirestationmanager.db

import java.sql.ResultSet
import java.time.OffsetDateTime
import java.time.ZoneOffset
import java.time.ZonedDateTime

fun ResultSet.getNullableLong(column: String): Long? {
    val value = getLong(column)
    return if (wasNull()) null else value
}

/** Reads a non-null `TIMESTAMPTZ` column as the instant it stores, independent of the JVM zone. */
fun ResultSet.getUtcDateTime(column: String): ZonedDateTime =
    getObject(column, OffsetDateTime::class.java).atZoneSameInstant(ZoneOffset.UTC)
