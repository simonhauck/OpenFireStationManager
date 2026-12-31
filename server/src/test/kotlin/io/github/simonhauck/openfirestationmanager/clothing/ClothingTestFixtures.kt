package io.github.simonhauck.openfirestationmanager.clothing

import io.github.simonhauck.openfirestationmanager.clothing.item.ClothingItem
import io.github.simonhauck.openfirestationmanager.clothing.item.ClothingItemControllerCalls
import io.github.simonhauck.openfirestationmanager.clothing.item.CreateOrUpdateClothingItemRequest
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocation
import io.github.simonhauck.openfirestationmanager.clothing.location.ClothingLocationControllerCalls
import io.github.simonhauck.openfirestationmanager.clothing.location.CreateClothingLocationRequest
import io.github.simonhauck.openfirestationmanager.clothing.location.LocationType
import io.github.simonhauck.openfirestationmanager.clothing.type.ClothingType
import io.github.simonhauck.openfirestationmanager.clothing.type.CreateOrUpdateClothingTypeRequest
import io.github.simonhauck.openfirestationmanager.clothing.type.ProtectiveClothingTypeControllerCalls
import io.github.simonhauck.openfirestationmanager.member.CreateOrUpdateMemberRequest
import io.github.simonhauck.openfirestationmanager.member.Member
import io.github.simonhauck.openfirestationmanager.member.MemberControllerCalls
import org.springframework.data.jdbc.core.mapping.AggregateReference
import org.springframework.stereotype.Component

/** Creates clothing data through the real API, with unique names per call. */
@Component
class ClothingTestFixtures(
    private val typeCalls: ProtectiveClothingTypeControllerCalls,
    private val locationCalls: ClothingLocationControllerCalls,
    private val itemCalls: ClothingItemControllerCalls,
    private val memberCalls: MemberControllerCalls,
) {

    fun createType(authCookie: String, name: String = unique("Type")): ClothingType =
        typeCalls.createType(CreateOrUpdateClothingTypeRequest(name), authCookie).body
            ?: error("Type was not created")

    fun createMember(authCookie: String, name: String = unique("Member")): Member =
        memberCalls.createMember(CreateOrUpdateMemberRequest(name), authCookie).body
            ?: error("Member was not created")

    fun createLocation(
        authCookie: String,
        type: LocationType = LocationType.POOL,
        name: String = unique("Location"),
        owner: Member? = null,
    ): ClothingLocation =
        locationCalls.createLocation(locationRequest(name, type, owner), authCookie).body
            ?: error("Location was not created")

    fun updateLocation(
        authCookie: String,
        location: ClothingLocation,
        name: String = location.name,
        owner: Member? = null,
    ): ClothingLocation =
        locationCalls
            .updateLocation(location.id, locationRequest(name, location.type, owner), authCookie)
            .body ?: error("Location was not updated")

    fun createItem(
        authCookie: String,
        type: ClothingType,
        location: ClothingLocation? = null,
        size: String = "M",
        barcode: String? = null,
        manufacturerBarcode: String? = null,
    ): ClothingItem =
        itemCalls
            .createItem(
                CreateOrUpdateClothingItemRequest(
                    typeId = type.id,
                    size = size,
                    barcode = barcode,
                    manufacturerBarcode = manufacturerBarcode,
                    locationId = location?.let { AggregateReference.to(it.id) },
                ),
                authCookie,
            )
            .body ?: error("Item was not created")

    /** Saves the item form with another location; `null` clears it. */
    fun changeItemLocation(
        authCookie: String,
        item: ClothingItem,
        location: ClothingLocation?,
    ): ClothingItem =
        itemCalls
            .updateItem(
                item.id,
                CreateOrUpdateClothingItemRequest(
                    typeId = item.typeId.id,
                    size = item.size,
                    barcode = item.barcode,
                    manufacturerBarcode = item.manufacturerBarcode,
                    locationId = location?.let { AggregateReference.to(it.id) },
                ),
                authCookie,
            )
            .body ?: error("Item was not updated")

    private fun locationRequest(name: String, type: LocationType, owner: Member?) =
        CreateClothingLocationRequest(
            name = name,
            comment = "",
            onlyVisibleForKleiderwart = false,
            type = type,
            memberId = owner?.let { AggregateReference.to(it.id) },
        )

    private fun unique(prefix: String) = "$prefix-${System.nanoTime()}"
}
