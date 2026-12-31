package io.github.simonhauck.openfirestationmanager.clothing.item

import io.github.simonhauck.openfirestationmanager.IntegrationTest
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocation
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocationControllerCalls
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocationRepository
import io.github.simonhauck.openfirestationmanager.clothing.location.CreateClothingLocationRequest
import io.github.simonhauck.openfirestationmanager.clothing.location.LocationType
import io.github.simonhauck.openfirestationmanager.clothing.type.ClothingType
import io.github.simonhauck.openfirestationmanager.clothing.type.CreateOrUpdateClothingTypeRequest
import io.github.simonhauck.openfirestationmanager.clothing.type.ProtectiveClothingTypeControllerCalls
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.jdbc.core.mapping.AggregateReference
import org.springframework.http.HttpStatus

class ClothingItemControllerIT : IntegrationTest() {

    @Autowired private lateinit var itemCalls: ClothingItemControllerCalls

    @Autowired private lateinit var typeCalls: ProtectiveClothingTypeControllerCalls

    @Autowired private lateinit var locationCalls: ClothingLocationControllerCalls

    @Autowired private lateinit var locationRepository: ClothingLocationRepository

    @Test
    fun `createItem should create a new clothing item when authenticated`() {
        val type = createType()
        val request = CreateOrUpdateClothingItemRequest(typeId = type.id, size = "L")

        val response = itemCalls.createItem(request, authCookie = validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.typeId?.id).isEqualTo(type.id)
        assertThat(response.body?.size).isEqualTo("L")
        assertThat(response.body?.id).isGreaterThan(0)
    }

    @Test
    fun `getItemById should return the item with its resolved type and location`() {
        val type = createType()
        val location = createLocation()
        val created =
            itemCalls
                .createItem(
                    CreateOrUpdateClothingItemRequest(
                        typeId = type.id,
                        size = "M",
                        locationId = AggregateReference.to(location.id),
                    ),
                    authCookie = validCookieHeader,
                )
                .body!!

        val response = itemCalls.getItemById(created.id, authCookie = validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.clothingItem?.id).isEqualTo(created.id)
        assertThat(response.body?.clothingItem?.typeId?.id).isEqualTo(type.id)
        assertThat(response.body?.clothingItem?.size).isEqualTo("M")
        assertThat(response.body?.clothingType?.name).isEqualTo(type.name)
        assertThat(response.body?.location?.name).isEqualTo(location.name)
    }

    @Test
    fun `updateItem should update an existing clothing item`() {
        val originalType = createType("Original-Type-${System.nanoTime()}")
        val replacementType = createType("Replacement-Type-${System.nanoTime()}")
        val created =
            itemCalls
                .createItem(
                    CreateOrUpdateClothingItemRequest(typeId = originalType.id, size = "S"),
                    authCookie = validCookieHeader,
                )
                .body!!

        val response =
            itemCalls.updateItem(
                created.id,
                CreateOrUpdateClothingItemRequest(typeId = replacementType.id, size = "XL"),
                authCookie = validCookieHeader,
            )

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.id).isEqualTo(created.id)
        assertThat(response.body?.typeId?.id).isEqualTo(replacementType.id)
        assertThat(response.body?.size).isEqualTo("XL")
    }

    @Test
    fun `deleteItem should delete an existing clothing item`() {
        val type = createType()
        val created =
            itemCalls
                .createItem(
                    CreateOrUpdateClothingItemRequest(typeId = type.id, size = "L"),
                    authCookie = validCookieHeader,
                )
                .body!!

        val deleteResponse = itemCalls.deleteItem(created.id, authCookie = validCookieHeader)

        assertThat(deleteResponse.statusCode).isEqualTo(HttpStatus.NO_CONTENT)
    }

    @Test
    fun `getAllItems should include created items with resolved type and location`() {
        val type = createType()
        val location = createLocation()
        val uniqueSize = "Size-${System.nanoTime()}"
        val created =
            itemCalls
                .createItem(
                    CreateOrUpdateClothingItemRequest(
                        typeId = type.id,
                        size = uniqueSize,
                        locationId = AggregateReference.to(location.id),
                    ),
                    authCookie = validCookieHeader,
                )
                .body!!

        val response = itemCalls.getAllItems(authCookie = validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        val resolved = response.body!!.first { it.clothingItem.id == created.id }
        assertThat(resolved.clothingItem.size).isEqualTo(uniqueSize)
        assertThat(resolved.clothingType.name).isEqualTo(type.name)
        assertThat(resolved.location?.id).isEqualTo(location.id)
    }

    @Test
    fun `createItem should create a clothing item with a location`() {
        val type = createType()
        val location = createLocation()
        val request =
            CreateOrUpdateClothingItemRequest(
                typeId = type.id,
                size = "M",
                locationId = AggregateReference.to(location.id),
            )

        val response = itemCalls.createItem(request, authCookie = validCookieHeader)

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.locationId?.id).isEqualTo(location.id)
    }

    @Test
    fun `updateItem should update the location of a clothing item`() {
        val type = createType()
        val location = createLocation()
        val created =
            itemCalls
                .createItem(
                    CreateOrUpdateClothingItemRequest(typeId = type.id, size = "S"),
                    authCookie = validCookieHeader,
                )
                .body!!

        val response =
            itemCalls.updateItem(
                created.id,
                CreateOrUpdateClothingItemRequest(
                    typeId = type.id,
                    size = "S",
                    locationId = AggregateReference.to(location.id),
                ),
                authCookie = validCookieHeader,
            )

        assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
        assertThat(response.body?.locationId?.id).isEqualTo(location.id)
    }

    @Test
    fun `createItem rejects a value already used as another item's manufacturer barcode`() {
        val type = createType()
        val sharedValue = "SHARED-${System.nanoTime()}"
        itemCalls.createItem(
            CreateOrUpdateClothingItemRequest(
                typeId = type.id,
                size = "L",
                manufacturerBarcode = sharedValue,
            ),
            authCookie = validCookieHeader,
        )

        val response =
            itemCalls.createItemExpectingError(
                CreateOrUpdateClothingItemRequest(
                    typeId = type.id,
                    size = "M",
                    barcode = sharedValue,
                ),
                authCookie = validCookieHeader,
            )

        assertThat(response.statusCode).isEqualTo(HttpStatus.CONFLICT)
    }

    @Test
    fun `locationId should be set to null when location is deleted`() {
        val type = createType()
        val location = createLocation()
        val created =
            itemCalls
                .createItem(
                    CreateOrUpdateClothingItemRequest(
                        typeId = type.id,
                        size = "L",
                        locationId = AggregateReference.to(location.id),
                    ),
                    authCookie = validCookieHeader,
                )
                .body!!
        assertThat(created.locationId?.id).isEqualTo(location.id)

        locationRepository.deleteById(location.id)

        val fetched = itemCalls.getItemById(created.id, authCookie = validCookieHeader).body!!
        assertThat(fetched.clothingItem.locationId).isNull()
        assertThat(fetched.location).isNull()
    }

    private fun createLocation(name: String = "Location-${System.nanoTime()}"): ClothingLocation {
        return locationCalls
            .createLocation(
                CreateClothingLocationRequest(
                    name = name,
                    comment = "",
                    onlyVisibleForKleiderwart = false,
                    type = LocationType.POOL,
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
}
