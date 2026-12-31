package io.github.simonhauck.openfirestationmanager.clothing.movement

import com.fasterxml.jackson.annotation.JsonInclude
import io.github.simonhauck.openfirestationmanager.member.Member
import io.swagger.v3.oas.annotations.media.Schema
import java.time.ZonedDateTime
import org.springframework.data.jdbc.core.mapping.AggregateReference

@Schema(description = "One page of the movement log, newest movement first.")
data class ClothingMovementPage(
    @field:Schema(description = "The movements on this page. Empty when the page is past the end.")
    val items: List<ClothingMovementEntry>,
    @field:Schema(description = "Number of this page, starting at 1.", example = "1") val page: Int,
    @field:Schema(
        description =
            "Page size that was applied. Lower than requested when the maximum was exceeded.",
        example = "25",
    )
    val size: Int,
    @field:Schema(description = "Number of movements across all pages.", example = "1342")
    val totalItems: Long,
)

@Schema(
    description =
        "One recorded move of a garment. `from` and `to` describe the locations as they were at " +
            "the time of the move; an absent side means the garment had no location.",
)
@JsonInclude(JsonInclude.Include.NON_NULL)
data class ClothingMovementEntry(
    @field:Schema(description = "Server-assigned identifier.", example = "815") val id: Long,
    @field:Schema(description = "When the move was recorded.") val performedAt: ZonedDateTime,
    @field:Schema(
        description =
            "Username that recorded the move, or `System`. Station tablets use shared logins, so " +
                "this is not proof of who handled the garment.",
        example = "tablet-halle",
    )
    val performedBy: String,
    @field:Schema(description = "Why the garment moved.") val reason: MovementReason,
    @field:Schema(description = "The garment that moved, with its current properties.")
    val item: MovedClothingItem,
    @field:Schema(
        description = "Shared by all movements of one bulk action. Absent for single changes.",
        example = "0b2f6f0e-6c0b-4b3c-9d53-1f4f0f3c8a11",
    )
    val batchId: String? = null,
    @field:Schema(description = "Where the garment came from. Absent if it had no location.")
    val from: MovementLocation? = null,
    @field:Schema(description = "Where the garment went. Absent if it has no location any more.")
    val to: MovementLocation? = null,
)

@Schema(description = "The garment of a movement. These are its current values, not a snapshot.")
@JsonInclude(JsonInclude.Include.NON_NULL)
data class MovedClothingItem(
    @field:Schema(description = "Id of the clothing item.", example = "42") val id: Long,
    @field:Schema(description = "Name of the clothing type.", example = "Einsatzjacke")
    val typeName: String,
    @field:Schema(description = "Size label as printed on the garment.", example = "52")
    val size: String,
    @field:Schema(
        description = "Station-assigned barcode. Absent if untagged.",
        example = "1234567890128",
    )
    val barcode: String? = null,
    @field:Schema(
        description = "Manufacturer- or supplier-printed barcode. Absent if unknown.",
        example = "4006381333931",
    )
    val manufacturerBarcode: String? = null,
)

@Schema(description = "One side of a movement: a location as it was at the time of the move.")
@JsonInclude(JsonInclude.Include.NON_NULL)
data class MovementLocation(
    @field:Schema(description = "Name the location had at the time.", example = "Spind 12")
    val name: String,
    @field:Schema(
        description = "Id of the location. Absent if the location has been deleted since.",
        example = "7",
    )
    val locationId: Long? = null,
    @field:Schema(
        implementation = Long::class,
        description =
            "Id of the member who owned the location at the time. Absent if nobody did, or if " +
                "that member has been deleted since.",
        example = "5",
    )
    val memberId: AggregateReference<Member, Long>? = null,
)
