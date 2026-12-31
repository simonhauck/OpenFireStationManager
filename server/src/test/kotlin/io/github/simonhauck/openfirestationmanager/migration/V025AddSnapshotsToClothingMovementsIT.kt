package io.github.simonhauck.openfirestationmanager.migration

import io.github.simonhauck.openfirestationmanager.IntegrationTest
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.queryForList
import org.springframework.jdbc.core.queryForObject
import org.springframework.transaction.PlatformTransactionManager
import org.springframework.transaction.support.TransactionTemplate

/** Runs the migration against the previous schema with rows as older versions wrote them. */
class V025AddSnapshotsToClothingMovementsIT : IntegrationTest() {

    @Autowired private lateinit var jdbcTemplate: JdbcTemplate
    @Autowired private lateinit var transactionManager: PlatformTransactionManager

    private val migration = V025AddSnapshotsToClothingMovements()

    @Test
    fun `should backfill the current name of locations that still exist`() = onPreviousSchema {
        val movement =
            insertMovement(
                "RELOCATION",
                from = insertLocation("Pool"),
                to = insertLocation("Spind"),
            )

        migration.execute(jdbcTemplate)

        assertThat(namesOf(movement)).isEqualTo("Pool" to "Spind")
    }

    @Test
    fun `should name an empty target Gelöschter Standort unless it came from a reconciliation`() =
        onPreviousSchema {
            val source = insertLocation("Pool")
            val alwaysHadTarget =
                listOf("CHECKOUT", "RETURN", "RELOCATION", "MANUAL_CORRECTION").map {
                    insertMovement(it, from = source, to = null)
                }
            val placement = insertMovement("INITIAL_PLACEMENT", from = null, to = null)
            val reconciliation = insertMovement("INVENTORY_RECONCILIATION", source, to = null)

            migration.execute(jdbcTemplate)

            assertThat(alwaysHadTarget.map { namesOf(it) })
                .containsOnly("Pool" to "Gelöschter Standort")
            assertThat(namesOf(placement)).isEqualTo(null to "Gelöschter Standort")
            assertThat(namesOf(reconciliation)).isEqualTo("Pool" to "Unbekannt")
        }

    @Test
    fun `should name an empty source by what the reason still tells about it`() = onPreviousSchema {
        val target = insertLocation("Spind")
        val correction = insertMovement("MANUAL_CORRECTION", from = null, to = target)
        val placement = insertMovement("INITIAL_PLACEMENT", from = null, to = target)
        val ambiguous =
            listOf("CHECKOUT", "RETURN", "RELOCATION", "INVENTORY_RECONCILIATION").map {
                insertMovement(it, from = null, to = target)
            }

        migration.execute(jdbcTemplate)

        assertThat(namesOf(correction)).isEqualTo("Gelöschter Standort" to "Spind")
        assertThat(namesOf(placement)).isEqualTo(null to "Spind")
        assertThat(ambiguous.map { namesOf(it) }).containsOnly("Unbekannt" to "Spind")
    }

    @Test
    fun `should not backfill owners`() = onPreviousSchema {
        val memberId = insertReturningId("INSERT INTO members (name) VALUES ('Hans') RETURNING id")
        val locker = insertLocation("Spind", memberId)
        val movement = insertMovement("CHECKOUT", from = locker, to = locker)

        migration.execute(jdbcTemplate)

        val owners =
            jdbcTemplate.queryForMap(
                "SELECT from_member_id, to_member_id FROM clothing_movements WHERE id = ?",
                movement,
            )
        assertThat(owners.values).containsOnlyNulls()
    }

    @Test
    fun `should create the indexes for item and location lookups`() = onPreviousSchema {
        migration.execute(jdbcTemplate)

        val definitions =
            jdbcTemplate
                .queryForList<String>(
                    "SELECT indexdef FROM pg_indexes WHERE tablename = 'clothing_movements'",
                )
                .filterNotNull()
        assertThat(definitions)
            .anyMatch { it.endsWith("(item_id, id DESC)") }
            .anyMatch { it.endsWith("(from_location_id)") }
            .anyMatch { it.endsWith("(to_location_id)") }
    }

    /** Rolls everything back, so the shared test database keeps the current schema. */
    private fun onPreviousSchema(test: () -> Unit) {
        TransactionTemplate(transactionManager).executeWithoutResult { status ->
            status.setRollbackOnly()
            jdbcTemplate.execute(
                """
                ALTER TABLE clothing_movements
                DROP COLUMN from_location_name,
                DROP COLUMN to_location_name,
                DROP COLUMN from_member_id,
                DROP COLUMN to_member_id
                """
                    .trimIndent(),
            )
            jdbcTemplate.execute(
                """
                DROP INDEX clothing_movements_item_id_id_idx,
                    clothing_movements_from_location_id_idx,
                    clothing_movements_to_location_id_idx
                """
                    .trimIndent(),
            )
            test()
        }
    }

    private fun insertLocation(name: String, memberId: Long? = null): Long =
        insertReturningId(
            "INSERT INTO clothing_locations (name, comment, type, member_id) " +
                "VALUES (?, '', 'PERSONAL', ?) RETURNING id",
            name,
            memberId,
        )

    private fun insertMovement(reason: String, from: Long?, to: Long?): Long {
        val typeId =
            insertReturningId(
                "INSERT INTO clothing_types (name) VALUES (?) RETURNING id",
                "Type-${System.nanoTime()}",
            )
        val itemId =
            insertReturningId(
                "INSERT INTO clothing_items (type_id, size) VALUES (?, 'M') RETURNING id",
                typeId,
            )
        return insertReturningId(
            "INSERT INTO clothing_movements (item_id, from_location_id, to_location_id, reason) " +
                "VALUES (?, ?, ?, ?) RETURNING id",
            itemId,
            from,
            to,
            reason,
        )
    }

    private fun insertReturningId(sql: String, vararg args: Any?): Long =
        jdbcTemplate.queryForObject<Long>(sql, *args) ?: error("Insert did not return an id")

    private fun namesOf(movementId: Long): Pair<String?, String?> {
        val row =
            jdbcTemplate.queryForMap(
                "SELECT from_location_name, to_location_name FROM clothing_movements WHERE id = ?",
                movementId,
            )
        return row["from_location_name"] as String? to row["to_location_name"] as String?
    }
}
