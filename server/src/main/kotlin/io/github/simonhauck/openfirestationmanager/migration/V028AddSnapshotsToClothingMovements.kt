package io.github.simonhauck.openfirestationmanager.migration

import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Component

/**
 * Stores the location names and owners with each movement, so history survives renaming and
 * deleting a location (ADR-0001).
 *
 * Names already lost are replaced by a placeholder. Where the code always set a location, an empty
 * reference can only mean that it was deleted; otherwise "no location" and "deleted" can no longer
 * be told apart. Owners are not backfilled, because today's owner may not be the former one.
 */
@Component
class V028AddSnapshotsToClothingMovements : DatabaseMigration {
    override val id = "V028__add_snapshots_to_clothing_movements"

    override fun execute(jdbcTemplate: JdbcTemplate) {
        addColumns(jdbcTemplate)
        backfillExistingLocations(jdbcTemplate)
        backfillLostLocations(jdbcTemplate)
        createIndexes(jdbcTemplate)
    }

    private fun addColumns(jdbcTemplate: JdbcTemplate) {
        jdbcTemplate.execute(
            """
            ALTER TABLE clothing_movements
            ADD COLUMN from_location_name VARCHAR(255),
            ADD COLUMN to_location_name VARCHAR(255),
            ADD COLUMN from_member_id BIGINT REFERENCES members(id) ON DELETE SET NULL,
            ADD COLUMN to_member_id BIGINT REFERENCES members(id) ON DELETE SET NULL
            """
                .trimIndent(),
        )
    }

    private fun backfillExistingLocations(jdbcTemplate: JdbcTemplate) {
        jdbcTemplate.execute(
            """
            UPDATE clothing_movements AS movement
            SET from_location_name = location.name
            FROM clothing_locations AS location
            WHERE location.id = movement.from_location_id
            """
                .trimIndent(),
        )
        jdbcTemplate.execute(
            """
            UPDATE clothing_movements AS movement
            SET to_location_name = location.name
            FROM clothing_locations AS location
            WHERE location.id = movement.to_location_id
            """
                .trimIndent(),
        )
    }

    private fun backfillLostLocations(jdbcTemplate: JdbcTemplate) {
        jdbcTemplate.execute(
            """
            UPDATE clothing_movements
            SET from_location_name = CASE reason
                WHEN 'MANUAL_CORRECTION' THEN 'Gelöschter Standort'
                ELSE 'Unbekannt'
            END
            WHERE from_location_id IS NULL
              AND reason <> 'INITIAL_PLACEMENT'
            """
                .trimIndent(),
        )
        jdbcTemplate.execute(
            """
            UPDATE clothing_movements
            SET to_location_name = CASE reason
                WHEN 'INVENTORY_RECONCILIATION' THEN 'Unbekannt'
                ELSE 'Gelöschter Standort'
            END
            WHERE to_location_id IS NULL
            """
                .trimIndent(),
        )
    }

    private fun createIndexes(jdbcTemplate: JdbcTemplate) {
        jdbcTemplate.execute(
            """
            CREATE INDEX clothing_movements_item_id_id_idx
            ON clothing_movements (item_id, id DESC)
            """
                .trimIndent(),
        )
        jdbcTemplate.execute(
            """
            CREATE INDEX clothing_movements_from_location_id_idx
            ON clothing_movements (from_location_id)
            """
                .trimIndent(),
        )
        jdbcTemplate.execute(
            """
            CREATE INDEX clothing_movements_to_location_id_idx
            ON clothing_movements (to_location_id)
            """
                .trimIndent(),
        )
    }
}
