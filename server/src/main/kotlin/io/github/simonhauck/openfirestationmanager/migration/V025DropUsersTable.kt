package io.github.simonhauck.openfirestationmanager.migration

import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Component

@Component
class V025DropUsersTable : DatabaseMigration {
    override val id = "V025__drop_users_table"

    override fun execute(jdbcTemplate: JdbcTemplate) {
        jdbcTemplate.execute("DROP TABLE IF EXISTS users")
    }
}
