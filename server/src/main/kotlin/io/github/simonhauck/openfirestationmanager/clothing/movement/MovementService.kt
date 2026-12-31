package io.github.simonhauck.openfirestationmanager.clothing.movement

import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocation
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocationRepository
import org.springframework.data.jdbc.core.mapping.AggregateReference
import org.springframework.stereotype.Service

/** An item leaving [fromLocationId] for [toLocationId]; `null` means it has no location. */
data class LocationChange(
    val itemId: Long,
    val fromLocationId: Long?,
    val toLocationId: Long?,
)

/** The only place that builds [ClothingMovement]s, so every one carries its snapshots. */
@Service
class MovementService(
    private val repository: ClothingMovementRepository,
    private val locationRepository: ClothingLocationRepository,
) {

    /**
     * Appends one movement per change and skips changes whose source and target are the same. Call
     * it in the transaction that changes the items, while all involved locations still exist.
     */
    fun recordMovements(
        changes: List<LocationChange>,
        reason: MovementReason,
        batchId: String? = null,
    ): List<ClothingMovement> {
        val actualChanges = changes.filter { it.fromLocationId != it.toLocationId }
        if (actualChanges.isEmpty()) return emptyList()

        val locationsById = loadLocations(actualChanges)
        val movements = actualChanges.map { change ->
            val from = change.fromLocationId?.let { locationsById.getValue(it) }
            val to = change.toLocationId?.let { locationsById.getValue(it) }
            ClothingMovement(
                itemId = AggregateReference.to(change.itemId),
                fromLocationId = from?.getIdAsReference(),
                fromLocationName = from?.name,
                fromMemberId = from?.memberId,
                toLocationId = to?.getIdAsReference(),
                toLocationName = to?.name,
                toMemberId = to?.memberId,
                reason = reason,
                batchId = batchId,
            )
        }
        return repository.saveAll(movements)
    }

    fun getMovementsForItem(itemId: Long): List<ClothingMovement> {
        return repository.findAllByItemId(AggregateReference.to(itemId))
    }

    private fun loadLocations(changes: List<LocationChange>): Map<Long, ClothingLocation> {
        val ids = changes.flatMap { listOfNotNull(it.fromLocationId, it.toLocationId) }.toSet()
        return locationRepository.findAllByIdIn(ids).associateBy { it.id }
    }
}
