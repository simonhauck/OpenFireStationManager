package io.github.simonhauck.openfirestationmanager.clothing.movement

import io.github.simonhauck.openfirestationmanager.db.getNullableLong
import io.github.simonhauck.openfirestationmanager.db.getUtcDateTime
import io.github.simonhauck.openfirestationmanager.member.Member
import java.sql.ResultSet
import org.springframework.data.jdbc.core.mapping.AggregateReference
import org.springframework.jdbc.core.RowMapper
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate
import org.springframework.stereotype.Repository

/** Conditions a movement has to meet; absent ones do not restrict the result. */
data class MovementFilter(val itemId: Long? = null)

private const val FROM_MOVEMENTS =
    """
            FROM clothing_movements movement
            JOIN clothing_items item ON item.id = movement.item_id
            JOIN clothing_types type ON type.id = item.type_id
    """

/** Read side of the movement log. Writing goes through [MovementService]. */
@Repository
class ClothingMovementLogRepository(private val jdbcTemplate: NamedParameterJdbcTemplate) {

    /** Sorted by id, which equals time order in an append-only log and is stable. */
    fun findPage(filter: MovementFilter, page: Int, size: Int): List<ClothingMovementEntry> =
        jdbcTemplate.query(
            """
            SELECT
                movement.*,
                item.size,
                item.barcode,
                item.manufacturer_barcode,
                type.name AS type_name
            $FROM_MOVEMENTS
            ${whereClause(filter)}
            ORDER BY movement.id DESC
            LIMIT :limit OFFSET :offset
            """
                .trimIndent(),
            parametersOf(filter) + mapOf("limit" to size, "offset" to (page - 1L) * size),
            rowMapper,
        )

    fun count(filter: MovementFilter): Long =
        jdbcTemplate.queryForObject(
            "SELECT COUNT(*) $FROM_MOVEMENTS ${whereClause(filter)}",
            parametersOf(filter),
            Long::class.java,
        ) ?: 0

    private fun whereClause(filter: MovementFilter): String {
        val conditions = listOfNotNull(filter.itemId?.let { "movement.item_id = :itemId" })
        return if (conditions.isEmpty()) "" else conditions.joinToString(" AND ", prefix = "WHERE ")
    }

    private fun parametersOf(filter: MovementFilter): Map<String, Any?> =
        mapOf("itemId" to filter.itemId)

    private val rowMapper = RowMapper { rs, _ ->
        ClothingMovementEntry(
            id = rs.getLong("id"),
            performedAt = rs.getUtcDateTime("created_at"),
            performedBy = rs.getString("created_by"),
            reason = MovementReason.valueOf(rs.getString("reason")),
            item =
                MovedClothingItem(
                    id = rs.getLong("item_id"),
                    typeName = rs.getString("type_name"),
                    size = rs.getString("size"),
                    barcode = rs.getString("barcode"),
                    manufacturerBarcode = rs.getString("manufacturer_barcode"),
                ),
            batchId = rs.getString("batch_id"),
            from = buildLocation(rs, "from"),
            to = buildLocation(rs, "to"),
        )
    }

    private fun buildLocation(rs: ResultSet, side: String): MovementLocation? {
        val name: String = rs.getString("${side}_location_name") ?: return null
        val memberId: AggregateReference<Member, Long>? =
            rs.getNullableLong("${side}_member_id")?.let { AggregateReference.to(it) }
        return MovementLocation(
            name = name,
            locationId = rs.getNullableLong("${side}_location_id"),
            memberId = memberId,
        )
    }
}
