package io.github.simonhauck.openfirestationmanager.clothing.item

import io.github.simonhauck.openfirestationmanager.IntegrationTest
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocation
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocationControllerCalls
import io.github.simonhauck.openfirestationmanager.clothing.location.CreateClothingLocationRequest
import io.github.simonhauck.openfirestationmanager.clothing.location.LocationType
import io.github.simonhauck.openfirestationmanager.clothing.type.ClothingType
import io.github.simonhauck.openfirestationmanager.clothing.type.CreateOrUpdateClothingTypeRequest
import io.github.simonhauck.openfirestationmanager.clothing.type.ProtectiveClothingTypeControllerCalls
import io.github.simonhauck.openfirestationmanager.member.CreateOrUpdateMemberRequest
import io.github.simonhauck.openfirestationmanager.member.MemberControllerCalls
import io.github.simonhauck.openfirestationmanager.security.auth.AuthControllerCalls
import io.github.simonhauck.openfirestationmanager.testutil.exchange
import io.github.simonhauck.openfirestationmanager.usermanagement.AdminUserControllerCalls
import io.github.simonhauck.openfirestationmanager.usermanagement.CreateUserRequest
import io.github.simonhauck.openfirestationmanager.usermanagement.UserRole
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.jdbc.core.mapping.AggregateReference
import org.springframework.http.HttpEntity
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpMethod
import org.springframework.http.HttpStatus
import org.springframework.http.ProblemDetail
import org.springframework.http.ResponseEntity
import org.springframework.test.web.servlet.client.RestTestClient

class ClothingItemLookupIT : IntegrationTest() {

    @Autowired private lateinit var itemCalls: ClothingItemControllerCalls
    @Autowired private lateinit var typeCalls: ProtectiveClothingTypeControllerCalls
    @Autowired private lateinit var locationCalls: ClothingLocationControllerCalls
    @Autowired private lateinit var memberCalls: MemberControllerCalls
    @Autowired private lateinit var adminUserCalls: AdminUserControllerCalls
    @Autowired private lateinit var restTestClient: RestTestClient

    // --- by-barcode ---

    @Test
    fun `by-barcode returns ResolvedClothingItem for a known barcode`() {
        val type = createType()
        val location = createLocation(LocationType.POOL)
        val barcode = "BARCODE-${System.nanoTime()}"
        itemCalls.createItem(
            CreateOrUpdateClothingItemRequest(
                typeId = type.id,
                size = "L",
                barcode = barcode,
                locationId = AggregateReference.to(location.id),
            ),
            authCookie = validCookieHeader,
        )

        val response = getByBarcode(barcode, validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.clothingItem?.barcode).isEqualTo(barcode)
        assertThat(response.body?.clothingType?.name).isEqualTo(type.name)
        assertThat(response.body?.clothingItem?.size).isEqualTo("L")
        assertThat(response.body?.location?.id).isEqualTo(location.id)
        assertThat(response.body?.location?.name).isEqualTo(location.name)
        assertThat(response.body?.location?.type).isEqualTo(LocationType.POOL)
    }

    @Test
    fun `by-barcode resolves an item by its manufacturer barcode`() {
        val type = createType()
        val manufacturerBarcode = "MANUF-${System.nanoTime()}"
        itemCalls.createItem(
            CreateOrUpdateClothingItemRequest(
                typeId = type.id,
                size = "L",
                manufacturerBarcode = manufacturerBarcode,
            ),
            authCookie = validCookieHeader,
        )

        val response = getByBarcode(manufacturerBarcode, validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.clothingItem?.manufacturerBarcode).isEqualTo(manufacturerBarcode)
        assertThat(response.body?.clothingType?.name).isEqualTo(type.name)
    }

    @Test
    fun `by-barcode returns 404 for an unknown barcode`() {
        val response = getByBarcodeExpectingError("UNKNOWN-${System.nanoTime()}", validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.NOT_FOUND)
    }

    @Test
    fun `by-barcode returns 404 for item at Kleiderwart-only location when caller is not Kleiderwart`() {
        val type = createType()
        val restrictedLocation =
            createLocation(LocationType.PERSONAL, onlyVisibleForKleiderwart = true)
        val barcode = "RESTRICTED-${System.nanoTime()}"
        itemCalls.createItem(
            CreateOrUpdateClothingItemRequest(
                typeId = type.id,
                size = "M",
                barcode = barcode,
                locationId = AggregateReference.to(restrictedLocation.id),
            ),
            authCookie = validCookieHeader,
        )

        val regularUserCookie = createRegularUserCookie()
        val response = getByBarcodeExpectingError(barcode, regularUserCookie)

        assertThat(response.statusCode).isEqualTo(HttpStatus.NOT_FOUND)
    }

    // --- search ---

    @Test
    fun `search matches items by type name (case-insensitive)`() {
        val uniqueName = "SearchType-${System.nanoTime()}"
        val type = createType(uniqueName)
        itemCalls.createItem(
            CreateOrUpdateClothingItemRequest(typeId = type.id, size = "XL"),
            authCookie = validCookieHeader,
        )

        val response = search(uniqueName.lowercase(), validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.map { it.clothingType.name }).contains(uniqueName)
    }

    @Test
    fun `search matches items by size (case-insensitive)`() {
        val type = createType()
        val uniqueSize = "size-${System.nanoTime()}"
        itemCalls.createItem(
            CreateOrUpdateClothingItemRequest(typeId = type.id, size = uniqueSize),
            authCookie = validCookieHeader,
        )

        val response = search(uniqueSize.uppercase(), validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.map { it.clothingItem.size }).contains(uniqueSize)
    }

    @Test
    fun `search matches items by barcode (case-insensitive contains)`() {
        val type = createType()
        val uniqueBarcode = "BC-${System.nanoTime()}"
        itemCalls.createItem(
            CreateOrUpdateClothingItemRequest(
                typeId = type.id,
                size = "S",
                barcode = uniqueBarcode,
            ),
            authCookie = validCookieHeader,
        )

        val response = search(uniqueBarcode.lowercase(), validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.map { it.clothingItem.barcode }).contains(uniqueBarcode)
    }

    @Test
    fun `search matches items by manufacturer barcode (case-insensitive contains)`() {
        val type = createType()
        val uniqueBarcode = "MANUF-BC-${System.nanoTime()}"
        itemCalls.createItem(
            CreateOrUpdateClothingItemRequest(
                typeId = type.id,
                size = "S",
                manufacturerBarcode = uniqueBarcode,
            ),
            authCookie = validCookieHeader,
        )

        val response = search(uniqueBarcode.lowercase(), validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.map { it.clothingItem.manufacturerBarcode })
            .contains(uniqueBarcode)
    }

    @Test
    fun `search hard-caps results at 50 regardless of limit parameter`() {
        val type = createType()
        // Create 55 items to exceed the cap
        repeat(55) {
            itemCalls.createItem(
                CreateOrUpdateClothingItemRequest(
                    typeId = type.id,
                    size = "CAP-TEST-${System.nanoTime()}",
                ),
                authCookie = validCookieHeader,
            )
        }

        val response = search(type.name, validCookieHeader, limit = 100)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.size).isLessThanOrEqualTo(50)
    }

    @Test
    fun `search filters out items at Kleiderwart-only locations for non-Kleiderwart callers`() {
        val type = createType()
        val restrictedLocation =
            createLocation(LocationType.PERSONAL, onlyVisibleForKleiderwart = true)
        val uniqueBarcode = "FILTERED-${System.nanoTime()}"
        itemCalls.createItem(
            CreateOrUpdateClothingItemRequest(
                typeId = type.id,
                size = "M",
                barcode = uniqueBarcode,
                locationId = AggregateReference.to(restrictedLocation.id),
            ),
            authCookie = validCookieHeader,
        )

        val regularUserCookie = createRegularUserCookie()
        val response = search(uniqueBarcode, regularUserCookie)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.map { it.clothingItem.barcode }).doesNotContain(uniqueBarcode)
    }

    // --- location items ---

    @Test
    fun `location items returns resolved items at the location`() {
        val type = createType()
        val location = createLocation(LocationType.POOL)
        val barcode = "LOCATION-${System.nanoTime()}"
        itemCalls.createItem(
            CreateOrUpdateClothingItemRequest(
                typeId = type.id,
                size = "L",
                barcode = barcode,
                locationId = AggregateReference.to(location.id),
            ),
            authCookie = validCookieHeader,
        )

        val response = locationCalls.getItems(location.id, authCookie = validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        val resolved = response.body!!.first { it.clothingItem.barcode == barcode }
        assertThat(resolved.clothingType.name).isEqualTo(type.name)
        assertThat(resolved.location?.id).isEqualTo(location.id)
    }

    @Test
    fun `location items include the member on the resolved location`() {
        val member =
            memberCalls
                .createMember(
                    CreateOrUpdateMemberRequest("Member-${System.nanoTime()}"),
                    authCookie = validCookieHeader,
                )
                .body!!
        val location =
            locationCalls
                .createLocation(
                    CreateClothingLocationRequest(
                        name = "Owned-${System.nanoTime()}",
                        comment = "",
                        onlyVisibleForKleiderwart = false,
                        type = LocationType.PERSONAL,
                        memberId = AggregateReference.to(member.id),
                    ),
                    authCookie = validCookieHeader,
                )
                .body!!
        val type = createType()
        val barcode = "MEMBER-${System.nanoTime()}"
        itemCalls.createItem(
            CreateOrUpdateClothingItemRequest(
                typeId = type.id,
                size = "L",
                barcode = barcode,
                locationId = AggregateReference.to(location.id),
            ),
            authCookie = validCookieHeader,
        )

        val response = locationCalls.getItems(location.id, authCookie = validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        val resolved = response.body!!.first { it.clothingItem.barcode == barcode }
        assertThat(resolved.location?.memberId?.id).isEqualTo(member.id)
    }

    @Test
    fun `location items returns an empty list for an empty location`() {
        val location = createLocation(LocationType.POOL)

        val response = locationCalls.getItems(location.id, authCookie = validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body).isEmpty()
    }

    @Test
    fun `location items returns 404 for restricted location to non-Kleiderwart caller`() {
        val restrictedLocation =
            createLocation(LocationType.PERSONAL, onlyVisibleForKleiderwart = true)
        val regularUserCookie = createRegularUserCookie()

        val response =
            locationCalls.getItemsExpectingError(
                restrictedLocation.id,
                authCookie = regularUserCookie,
            )

        assertThat(response.statusCode).isEqualTo(HttpStatus.NOT_FOUND)
    }

    // --- helpers ---

    private fun getByBarcode(
        barcode: String,
        authCookie: String?,
    ): ResponseEntity<ResolvedClothingItem> {
        return restTestClient.exchange<ResolvedClothingItem>(
            "/api/clothing/items/by-barcode/$barcode",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    private fun getByBarcodeExpectingError(
        barcode: String,
        authCookie: String?,
    ): ResponseEntity<ProblemDetail> {
        return restTestClient.exchange<ProblemDetail>(
            "/api/clothing/items/by-barcode/$barcode",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    private fun search(
        q: String,
        authCookie: String?,
        limit: Int = 50,
    ): ResponseEntity<Array<ResolvedClothingItem>> {
        return restTestClient.exchange<Array<ResolvedClothingItem>>(
            "/api/clothing/items/search?q=$q&limit=$limit",
            HttpMethod.GET,
            HttpEntity<Unit>(headersWithCookie(authCookie)),
        )
    }

    private fun createRegularUserCookie(): String {
        val username = "user-${System.nanoTime()}"
        val password = "pass1234"
        adminUserCalls.createUser(
            CreateUserRequest(
                username = username,
                password = password,
                firstName = "Regular",
                lastName = "User",
                roles = listOf(UserRole.USER),
            ),
            authCookie = validCookieHeader,
        )
        val authCalls = AuthControllerCalls(restTestClient)
        val loginResponse = authCalls.login(username = username, password = password)
        return authCalls.extractAuthCookie(loginResponse) ?: error("Login failed for $username")
    }

    private fun createLocation(
        type: LocationType,
        name: String = "Loc-${System.nanoTime()}",
        onlyVisibleForKleiderwart: Boolean = false,
    ): ClothingLocation {
        return locationCalls
            .createLocation(
                CreateClothingLocationRequest(
                    name = name,
                    comment = "",
                    onlyVisibleForKleiderwart = onlyVisibleForKleiderwart,
                    type = type,
                ),
                authCookie = validCookieHeader,
            )
            .body!!
    }

    private fun createType(name: String = "Type-${System.nanoTime()}"): ClothingType {
        return typeCalls
            .createType(
                CreateOrUpdateClothingTypeRequest(name = name),
                authCookie = validCookieHeader,
            )
            .body!!
    }

    private fun headersWithCookie(authCookie: String?): HttpHeaders {
        val headers = HttpHeaders()
        if (authCookie != null) headers.add(HttpHeaders.COOKIE, authCookie)
        return headers
    }
}
