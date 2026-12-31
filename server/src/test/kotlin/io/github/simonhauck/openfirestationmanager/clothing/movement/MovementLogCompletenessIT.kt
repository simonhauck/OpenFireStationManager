package io.github.simonhauck.openfirestationmanager.clothing.movement

import io.github.simonhauck.openfirestationmanager.IntegrationTest
import io.github.simonhauck.openfirestationmanager.clothing.ClothingTestFixtures
import io.github.simonhauck.openfirestationmanager.clothing.checkout.CheckoutControllerCalls
import io.github.simonhauck.openfirestationmanager.clothing.checkout.CheckoutRequest
import io.github.simonhauck.openfirestationmanager.clothing.inventoryreconciliation.InventoryReconciliationControllerCalls
import io.github.simonhauck.openfirestationmanager.clothing.inventoryreconciliation.InventoryReconciliationPreviewRequest
import io.github.simonhauck.openfirestationmanager.clothing.item.BatchCreateClothingItemsRequest
import io.github.simonhauck.openfirestationmanager.clothing.item.ClothingItem
import io.github.simonhauck.openfirestationmanager.clothing.item.ClothingItemControllerCalls
import io.github.simonhauck.openfirestationmanager.clothing.item.ClothingItemRepository
import io.github.simonhauck.openfirestationmanager.clothing.item.CreateOrUpdateClothingItemRequest
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocation
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocationControllerCalls
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocationService
import io.github.simonhauck.openfirestationmanager.clothing.location.LocationType
import io.github.simonhauck.openfirestationmanager.clothing.relocation.RelocationControllerCalls
import io.github.simonhauck.openfirestationmanager.clothing.relocation.RelocationRequest
import io.github.simonhauck.openfirestationmanager.member.MemberControllerCalls
import org.assertj.core.api.Assertions.assertThat
import org.assertj.core.api.Assertions.assertThatThrownBy
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.jdbc.core.mapping.AggregateReference
import org.springframework.http.HttpStatus
import org.springframework.jdbc.core.JdbcTemplate

/** Pins ADR-0001: every change of an item's location is recorded, and keeps its meaning. */
class MovementLogCompletenessIT : IntegrationTest() {

    @Autowired private lateinit var fixtures: ClothingTestFixtures
    @Autowired private lateinit var itemCalls: ClothingItemControllerCalls
    @Autowired private lateinit var locationCalls: ClothingLocationControllerCalls
    @Autowired private lateinit var memberCalls: MemberControllerCalls
    @Autowired private lateinit var checkoutCalls: CheckoutControllerCalls
    @Autowired private lateinit var relocationCalls: RelocationControllerCalls
    @Autowired private lateinit var reconciliationCalls: InventoryReconciliationControllerCalls
    @Autowired private lateinit var locationService: ClothingLocationService
    @Autowired private lateinit var movementService: MovementService
    @Autowired private lateinit var itemRepository: ClothingItemRepository
    @Autowired private lateinit var jdbcTemplate: JdbcTemplate

    @Test
    fun `clearing the location writes a MANUAL_CORRECTION without a target`() {
        val source = createLocation()
        val item = createItem(source)

        fixtures.changeItemLocation(validCookieHeader, item, null)

        val latest = latestMovement(item)
        assertThat(latest.reason).isEqualTo(MovementReason.MANUAL_CORRECTION)
        assertThat(latest.fromLocationId?.id).isEqualTo(source.id)
        assertThat(latest.fromLocationName).isEqualTo(source.name)
        assertThat(latest.toLocationId).isNull()
        assertThat(latest.toLocationName).isNull()
    }

    @Test
    fun `deleting a location writes one LOCATION_DELETED movement per item in one batch`() {
        val location = createLocation()
        val items = listOf(createItem(location), createItem(location))

        locationCalls.deleteLocation(location.id, validCookieHeader)

        val latest = items.map { latestMovement(it) }
        assertThat(latest).allSatisfy {
            assertThat(it.reason).isEqualTo(MovementReason.LOCATION_DELETED)
            assertThat(it.fromLocationId).isNull()
            assertThat(it.fromLocationName).isEqualTo(location.name)
            assertThat(it.toLocationId).isNull()
            assertThat(it.toLocationName).isNull()
            assertThat(it.batchId).isNotNull()
        }
        assertThat(latest.map { it.batchId }.toSet()).hasSize(1)
        assertThat(items).allSatisfy { assertThat(movementsOf(it)).hasSize(2) }
    }

    @Test
    fun `a failing location delete writes no movement`() {
        val location = createLocation()
        val item = createItem(location)
        rejectDeletesOf(location)

        try {
            assertThatThrownBy { locationService.deleteLocation(location.id) }
                .hasStackTraceContaining("delete rejected by test")
        } finally {
            jdbcTemplate.execute("DROP TRIGGER reject_delete ON clothing_locations")
            jdbcTemplate.execute("DROP FUNCTION reject_delete()")
        }

        assertThat(movementsOf(item).map { it.reason })
            .containsExactly(MovementReason.INITIAL_PLACEMENT)
        assertThat(currentLocationId(item)).isEqualTo(location.id)
    }

    @Test
    fun `movements keep the name a location had at the time after a rename and a delete`() {
        val location = createLocation()
        val item = createItem(location)

        fixtures.updateLocation(validCookieHeader, location, name = "${location.name}-renamed")
        locationCalls.deleteLocation(location.id, validCookieHeader)

        val (placement, deletion) = movementsOf(item)
        assertThat(placement.toLocationId).isNull()
        assertThat(placement.toLocationName).isEqualTo(location.name)
        assertThat(deletion.fromLocationName).isEqualTo("${location.name}-renamed")
    }

    @Test
    fun `movements keep the owner from the time of the move until that member is deleted`() {
        val formerOwner = fixtures.createMember(validCookieHeader)
        val newOwner = fixtures.createMember(validCookieHeader)
        val locker =
            fixtures.createLocation(validCookieHeader, LocationType.PERSONAL, owner = formerOwner)
        val pool = createLocation()
        val item = createItem(pool)
        checkout(item, locker)

        fixtures.updateLocation(validCookieHeader, locker, owner = newOwner)
        relocate(item, pool)

        val (_, checkout, relocation) = movementsOf(item)
        assertThat(checkout.fromMemberId).isNull()
        assertThat(checkout.toMemberId?.id).isEqualTo(formerOwner.id)
        assertThat(relocation.fromMemberId?.id).isEqualTo(newOwner.id)

        memberCalls.deleteMember(formerOwner.id, validCookieHeader)

        val afterDelete = movementsOf(item)[1]
        assertThat(afterDelete.toMemberId).isNull()
        assertThat(afterDelete.toLocationName).isEqualTo(locker.name)
    }

    @Test
    fun `moving an item to its current location writes no movement`() {
        val locker = fixtures.createLocation(validCookieHeader, LocationType.PERSONAL)
        val item = createItem(locker)

        relocate(item, locker)
        checkout(item, locker)
        fixtures.changeItemLocation(validCookieHeader, item, locker)

        assertThat(movementsOf(item)).hasSize(1)
        assertThat(currentLocationId(item)).isEqualTo(locker.id)
    }

    @Test
    fun `the latest movement always points to the current location`() {
        val pool = createLocation()
        val laundry = fixtures.createLocation(validCookieHeader, LocationType.WAESCHE)
        val locker = fixtures.createLocation(validCookieHeader, LocationType.PERSONAL)
        val storage = fixtures.createLocation(validCookieHeader, LocationType.OTHER)

        val item = createItem(pool)
        assertCacheMatchesLog(item, pool, MovementReason.INITIAL_PLACEMENT)

        val batchItem = createBatchItem(pool)
        assertCacheMatchesLog(batchItem, pool, MovementReason.INITIAL_PLACEMENT)

        checkout(item, locker)
        assertCacheMatchesLog(item, locker, MovementReason.CHECKOUT)

        returnTo(item, laundry)
        assertCacheMatchesLog(item, laundry, MovementReason.RETURN)

        returnTo(item, pool)
        assertCacheMatchesLog(item, pool, MovementReason.RETURN)

        relocate(item, storage)
        assertCacheMatchesLog(item, storage, MovementReason.RELOCATION)

        reconcile(pool, listOf(item))
        assertCacheMatchesLog(item, pool, MovementReason.INVENTORY_RECONCILIATION)
        assertCacheMatchesLog(batchItem, null, MovementReason.INVENTORY_RECONCILIATION)

        fixtures.changeItemLocation(validCookieHeader, batchItem, pool)
        assertCacheMatchesLog(batchItem, pool, MovementReason.INITIAL_PLACEMENT)

        fixtures.changeItemLocation(validCookieHeader, item, storage)
        assertCacheMatchesLog(item, storage, MovementReason.MANUAL_CORRECTION)

        fixtures.changeItemLocation(validCookieHeader, item, null)
        assertCacheMatchesLog(item, null, MovementReason.MANUAL_CORRECTION)

        locationCalls.deleteLocation(pool.id, validCookieHeader)
        assertCacheMatchesLog(batchItem, null, MovementReason.LOCATION_DELETED)
    }

    private fun assertCacheMatchesLog(
        item: ClothingItem,
        expectedLocation: ClothingLocation?,
        expectedReason: MovementReason,
    ) {
        val latest = latestMovement(item)
        assertThat(latest.reason).isEqualTo(expectedReason)
        assertThat(latest.toLocationId?.id).isEqualTo(expectedLocation?.id)
        assertThat(latest.toLocationName).isEqualTo(expectedLocation?.name)
        assertThat(currentLocationId(item)).isEqualTo(expectedLocation?.id)
    }

    private fun createLocation() = fixtures.createLocation(validCookieHeader)

    private fun createItem(location: ClothingLocation) =
        fixtures.createItem(validCookieHeader, fixtures.createType(validCookieHeader), location)

    private fun createBatchItem(location: ClothingLocation): ClothingItem =
        itemCalls
            .createBatchItems(
                BatchCreateClothingItemsRequest(
                    listOf(
                        CreateOrUpdateClothingItemRequest(
                            typeId = fixtures.createType(validCookieHeader).id,
                            size = "M",
                            locationId = AggregateReference.to(location.id),
                        ),
                    ),
                ),
                validCookieHeader,
            )
            .body
            ?.single() ?: error("Batch item was not created")

    private fun checkout(item: ClothingItem, target: ClothingLocation) {
        val response =
            checkoutCalls.checkout(
                CheckoutRequest(targetLocationId = target.id, takeItemIds = listOf(item.id)),
                validCookieHeader,
            )
        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
    }

    private fun returnTo(item: ClothingItem, target: ClothingLocation) {
        val response =
            checkoutCalls.checkout(
                CheckoutRequest(
                    targetLocationId = null,
                    returnLocationId = target.id,
                    returnItemIds = listOf(item.id),
                ),
                validCookieHeader,
            )
        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
    }

    private fun relocate(item: ClothingItem, target: ClothingLocation) {
        relocationCalls.relocate(
            RelocationRequest(targetLocationId = target.id, itemIds = listOf(item.id)),
            validCookieHeader,
        )
    }

    private fun reconcile(location: ClothingLocation, scanned: List<ClothingItem>) {
        val preview =
            reconciliationCalls
                .preview(
                    location.id,
                    InventoryReconciliationPreviewRequest(scanned.map { it.id }),
                    validCookieHeader,
                )
                .body ?: error("No preview")
        reconciliationCalls.execute(location.id, preview, validCookieHeader)
    }

    private fun rejectDeletesOf(location: ClothingLocation) {
        jdbcTemplate.execute(
            """
            CREATE FUNCTION reject_delete() RETURNS trigger AS
            'BEGIN RAISE EXCEPTION ''delete rejected by test''; END' LANGUAGE plpgsql
            """
                .trimIndent(),
        )
        jdbcTemplate.execute(
            """
            CREATE TRIGGER reject_delete BEFORE DELETE ON clothing_locations
            FOR EACH ROW WHEN (OLD.id = ${location.id}) EXECUTE FUNCTION reject_delete()
            """
                .trimIndent(),
        )
    }

    private fun movementsOf(item: ClothingItem): List<ClothingMovement> =
        movementService.getMovementsForItem(item.id).sortedBy { it.id }

    private fun latestMovement(item: ClothingItem): ClothingMovement = movementsOf(item).last()

    private fun currentLocationId(item: ClothingItem): Long? =
        itemRepository.findById(item.id)?.locationId?.id
}
