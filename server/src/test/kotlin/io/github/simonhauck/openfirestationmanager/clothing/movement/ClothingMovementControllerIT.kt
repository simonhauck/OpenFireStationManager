package io.github.simonhauck.openfirestationmanager.clothing.movement

import io.github.simonhauck.openfirestationmanager.IntegrationTest
import io.github.simonhauck.openfirestationmanager.clothing.ClothingTestFixtures
import io.github.simonhauck.openfirestationmanager.clothing.item.ClothingItemControllerCalls
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocation
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocationControllerCalls
import io.github.simonhauck.openfirestationmanager.clothing.location.LocationType
import io.github.simonhauck.openfirestationmanager.security.auth.AuthControllerCalls
import io.github.simonhauck.openfirestationmanager.usermanagement.AdminUserControllerCalls
import io.github.simonhauck.openfirestationmanager.usermanagement.CreateUserRequest
import io.github.simonhauck.openfirestationmanager.usermanagement.UserRole
import java.time.Instant
import java.time.temporal.ChronoUnit
import java.util.TimeZone
import org.assertj.core.api.Assertions.assertThat
import org.assertj.core.api.Assertions.within
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.HttpStatus
import org.springframework.jdbc.core.JdbcTemplate

class ClothingMovementControllerIT : IntegrationTest() {

    @Autowired private lateinit var fixtures: ClothingTestFixtures
    @Autowired private lateinit var movementCalls: ClothingMovementControllerCalls
    @Autowired private lateinit var locationCalls: ClothingLocationControllerCalls
    @Autowired private lateinit var itemCalls: ClothingItemControllerCalls
    @Autowired private lateinit var adminUserCalls: AdminUserControllerCalls
    @Autowired private lateinit var authCalls: AuthControllerCalls
    @Autowired private lateinit var jdbcTemplate: JdbcTemplate

    @Test
    fun `should return the requested page of movements, newest first`() {
        val owner = fixtures.createMember(validCookieHeader)
        val pool = fixtures.createLocation(validCookieHeader)
        val locker =
            fixtures.createLocation(validCookieHeader, LocationType.PERSONAL, owner = owner)
        val type = fixtures.createType(validCookieHeader)
        val item =
            fixtures.createItem(
                validCookieHeader,
                type,
                pool,
                size = "52",
                barcode = "BC-${System.nanoTime()}",
                manufacturerBarcode = "MB-${System.nanoTime()}",
            )
        fixtures.changeItemLocation(validCookieHeader, item, locker)

        val newest = list("page=1&size=1")
        val second = list("page=2&size=1")

        assertThat(newest.page).isEqualTo(1)
        assertThat(newest.size).isEqualTo(1)
        assertThat(newest.totalItems).isEqualTo(second.totalItems).isGreaterThanOrEqualTo(2)
        val correction = newest.items.single()
        val placement = second.items.single()
        assertThat(correction.id).isGreaterThan(placement.id)
        assertThat(correction.reason).isEqualTo(MovementReason.MANUAL_CORRECTION)
        assertThat(correction.performedBy).isEqualTo("chief")
        assertThat(correction.item)
            .isEqualTo(
                MovedClothingItem(
                    id = item.id,
                    typeName = type.name,
                    size = "52",
                    barcode = item.barcode,
                    manufacturerBarcode = item.manufacturerBarcode,
                ),
            )
        assertThat(correction.from).isEqualTo(sideOf(pool))
        assertThat(correction.to).isEqualTo(sideOf(locker))
        assertThat(placement.reason).isEqualTo(MovementReason.INITIAL_PLACEMENT)
        assertThat(placement.from).isNull()
    }

    @Test
    fun `should name a deleted location without an id and omit a missing side`() {
        val location = fixtures.createLocation(validCookieHeader)
        fixtures.createItem(validCookieHeader, fixtures.createType(validCookieHeader), location)
        locationCalls.deleteLocation(location.id, validCookieHeader)

        val deletion = list("size=1").items.single()

        assertThat(deletion.reason).isEqualTo(MovementReason.LOCATION_DELETED)
        assertThat(deletion.from).isEqualTo(MovementLocation(name = location.name))
        assertThat(deletion.to).isNull()
        assertThat(deletion.batchId).isNotNull()
        assertThat(movementCalls.listMovementsAsJson("size=1", validCookieHeader).body)
            .doesNotContain("null", "locationId", "\"to\"")
    }

    @Test
    fun `should return 25 movements by default and never more than 100`() {
        val type = fixtures.createType(validCookieHeader)
        val location = fixtures.createLocation(validCookieHeader)
        repeat(101) { fixtures.createItem(validCookieHeader, type, location) }

        assertThat(list("").items).hasSize(25)
        val capped = list("size=1000")
        assertThat(capped.size).isEqualTo(100)
        assertThat(capped.items).hasSize(100)
    }

    @Test
    fun `should return only the movements of the requested item`() {
        val type = fixtures.createType(validCookieHeader)
        val pool = fixtures.createLocation(validCookieHeader)
        val item = fixtures.createItem(validCookieHeader, type, pool)
        fixtures.createItem(validCookieHeader, type, pool)
        fixtures.changeItemLocation(validCookieHeader, item, null)

        val page = list("itemId=${item.id}")

        assertThat(page.totalItems).isEqualTo(2)
        assertThat(page.items.map { it.reason })
            .containsExactly(MovementReason.MANUAL_CORRECTION, MovementReason.INITIAL_PLACEMENT)
        assertThat(page.items).allSatisfy { assertThat(it.item.id).isEqualTo(item.id) }
    }

    @Test
    fun `should find movements from and to the requested location`() {
        val type = fixtures.createType(validCookieHeader)
        val pool = fixtures.createLocation(validCookieHeader)
        val locker = fixtures.createLocation(validCookieHeader, LocationType.PERSONAL)
        val item = fixtures.createItem(validCookieHeader, type, pool)
        fixtures.changeItemLocation(validCookieHeader, item, locker)
        fixtures.changeItemLocation(validCookieHeader, item, null)

        val page = list("locationId=${pool.id}")

        assertThat(page.totalItems).isEqualTo(2)
        assertThat(page.items.map { it.from?.locationId to it.to?.locationId })
            .containsExactly(pool.id to locker.id, null to pool.id)
    }

    @Test
    fun `should find garments by all words in type, size and either barcode`() {
        val suffix = System.nanoTime().toString()
        val jacket = fixtures.createType(validCookieHeader, "Einsatzjacke-$suffix")
        val pool = fixtures.createLocation(validCookieHeader)
        fixtures.createItem(validCookieHeader, jacket, pool, "52", "BC-$suffix", "MB_$suffix")
        fixtures.createItem(validCookieHeader, jacket, pool, "54")

        fun hits(query: String) = list("q=$query").totalItems

        assertThat(hits("jacke-$suffix")).isEqualTo(2)
        assertThat(hits("52 EINSATZJACKE-$suffix")).isEqualTo(1)
        assertThat(hits("bc-$suffix")).isEqualTo(1)
        assertThat(hits("mb_$suffix")).isEqualTo(1)
        assertThat(hits("mb%$suffix")).isEqualTo(0)
    }

    @Test
    fun `should combine all filters and treat the period as half-open`() {
        val type = fixtures.createType(validCookieHeader)
        val pool = fixtures.createLocation(validCookieHeader)
        val item = fixtures.createItem(validCookieHeader, type, pool)
        fixtures.changeItemLocation(validCookieHeader, item, null)
        jdbcTemplate.update(
            "UPDATE clothing_movements SET created_at = '2026-05-10T22:00:00Z' WHERE item_id = ?",
            item.id,
        )
        val others = "q=${type.name}&locationId=${pool.id}&reason=MANUAL_CORRECTION"

        fun hits(from: String, to: String) = list("$others&from=$from&to=$to").totalItems

        assertThat(hits("2026-05-10T22:00:00Z", "2026-05-11T22:00:00Z")).isEqualTo(1)
        assertThat(hits("2026-05-09T22:00:00Z", "2026-05-10T22:00:00Z")).isEqualTo(0)
        assertThat(hits("2026-05-10T22:00:01Z", "2026-05-11T22:00:00Z")).isEqualTo(0)
    }

    @Test
    fun `should reject callers without the KLEIDERWART role`() {
        val response = movementCalls.listMovementsExpectingError(createRegularUserCookie())

        assertThat(response.statusCode).isEqualTo(HttpStatus.FORBIDDEN)
    }

    @Test
    fun `should report the actual time when the JVM does not run on UTC`() {
        val originalTimeZone = TimeZone.getDefault()
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Tokyo"))
        try {
            val location = fixtures.createLocation(validCookieHeader)
            val item =
                fixtures.createItem(
                    validCookieHeader,
                    fixtures.createType(validCookieHeader),
                    location,
                )

            val performedAt = list("size=1").items.single().performedAt.toInstant()
            val listedItem =
                itemCalls.getAllItems(validCookieHeader).body.orEmpty().single {
                    it.clothingItem.id == item.id
                }
            val reloadedLocation =
                locationCalls.getLocationById(location.id, validCookieHeader).body

            val now = Instant.now()
            val tolerance = within(1, ChronoUnit.MINUTES)
            assertThat(performedAt).isCloseTo(now, tolerance)
            assertThat(listedItem.clothingItem.metaData.createdAt.toInstant())
                .isCloseTo(now, tolerance)
            assertThat(reloadedLocation?.metaData?.createdAt?.toInstant()).isCloseTo(now, tolerance)
        } finally {
            TimeZone.setDefault(originalTimeZone)
        }
    }

    private fun list(query: String): ClothingMovementPage {
        val response = movementCalls.listMovements(query, validCookieHeader)
        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        return response.body ?: error("No movement page")
    }

    private fun sideOf(location: ClothingLocation) =
        MovementLocation(
            name = location.name,
            locationId = location.id,
            memberId = location.memberId,
        )

    private fun createRegularUserCookie(): String {
        val username = "user-${System.nanoTime()}"
        adminUserCalls.createUser(
            CreateUserRequest(
                username = username,
                password = "password",
                firstName = "Test",
                lastName = "User",
                roles = listOf(UserRole.USER),
            ),
            authCookie = validCookieHeader,
        )
        val loginResponse = authCalls.login(username = username, password = "password")
        return authCalls.extractAuthCookie(loginResponse) ?: error("Login failed")
    }
}
