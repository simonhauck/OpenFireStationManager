package io.github.simonhauck.openfirestationmanager.migration

import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.queryForObject
import org.springframework.stereotype.Component

/**
 * Usernames come from the OpenID Connect provider, which allows longer names than the 100
 * characters of the former local accounts. Without this, signing in or saving fails for such users.
 */
@Component
class V027WidenUsernameColumns : DatabaseMigration {
    override val id = "V027__widen_username_columns"

    override fun execute(jdbcTemplate: JdbcTemplate) {
        // PostgreSQL refuses to change the type of a column that a view selects.
        val viewDefinition =
            jdbcTemplate.queryForObject<String>("SELECT pg_get_viewdef('$VIEW'::regclass)")
        jdbcTemplate.execute("DROP VIEW $VIEW")

        AUDITED_TABLES.forEach { table ->
            jdbcTemplate.execute(
                """
                ALTER TABLE $table
                ALTER COLUMN created_by TYPE VARCHAR(255),
                ALTER COLUMN last_modified_by TYPE VARCHAR(255)
                """
                    .trimIndent(),
            )
        }
        jdbcTemplate.execute(
            "ALTER TABLE spring_session ALTER COLUMN principal_name TYPE VARCHAR(255)",
        )

        jdbcTemplate.execute("CREATE VIEW $VIEW AS $viewDefinition")
    }

    private companion object {
        const val VIEW = "resolved_clothing_item_view"
        val AUDITED_TABLES =
            listOf(
                "clothing_types",
                "clothing_type_images",
                "clothing_items",
                "clothing_locations",
                "clothing_movements",
                "members",
                "impressum",
                "privacy_policy",
            )
    }
}
