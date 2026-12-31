package io.github.simonhauck.openfirestationmanager.clothing.movement

import io.github.simonhauck.openfirestationmanager.common.ApiTags
import io.swagger.v3.oas.annotations.Operation
import io.swagger.v3.oas.annotations.Parameter
import io.swagger.v3.oas.annotations.responses.ApiResponse
import io.swagger.v3.oas.annotations.responses.ApiResponses
import io.swagger.v3.oas.annotations.tags.Tag
import jakarta.validation.constraints.Positive
import jakarta.validation.constraints.Size
import java.time.Instant
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.validation.annotation.Validated
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController

private const val DEFAULT_PAGE_SIZE = 25
private const val MAX_PAGE_SIZE = 100

@RestController
@RequestMapping("/api/clothing/movements")
@Validated
@Tag(name = ApiTags.CLOTHING_MOVEMENTS)
class ClothingMovementController(private val repository: ClothingMovementLogRepository) {

    @GetMapping
    @Operation(
        operationId = "listClothingMovements",
        summary = "List the recorded movements of clothing items",
        description =
            "Returns the movement log (`Historie`), newest first, one page at a time: which " +
                "garment moved from where to where, when, why, and which login recorded it.\n\n" +
                "Location names and owners are those from the time of the move, so they can " +
                "differ from the location's current data. Movements of deleted garments are " +
                "not included, because deleting a garment deletes its history.\n\n" +
                "All filters can be combined. The log is append-only and has no write endpoint. " +
                "To see where garments are now, use `listClothingItems` instead.",
    )
    @ApiResponses(
        ApiResponse(responseCode = "200", description = "The requested page of movements."),
    )
    @PreAuthorize("hasRole('ROLE_KLEIDERWART')")
    fun listMovements(
        @Parameter(description = "Page to return, starting at 1.", example = "1")
        @RequestParam(defaultValue = "1")
        @Positive
        page: Int,
        @Parameter(
            description =
                "Movements per page. Values above the server-side cap of $MAX_PAGE_SIZE are " +
                    "silently reduced to $MAX_PAGE_SIZE.",
            example = "25",
        )
        @RequestParam(defaultValue = "$DEFAULT_PAGE_SIZE")
        @Positive
        size: Int,
        @Parameter(description = "Only movements of this clothing item.", example = "42")
        @RequestParam(required = false)
        @Positive
        itemId: Long?,
        @Parameter(
            description =
                "Only movements from or to this location. A deleted location can no longer be " +
                    "filtered for, although its name still appears in the entries.",
            example = "7",
        )
        @RequestParam(required = false)
        @Positive
        locationId: Long?,
        @Parameter(description = "Only movements with this reason.", example = "CHECKOUT")
        @RequestParam(required = false)
        reason: MovementReason?,
        @Parameter(
            description =
                "Search text matched against the garment's current type name, size, and either " +
                    "barcode, ignoring case. Several words must all match.",
            example = "Einsatzjacke 52",
        )
        @RequestParam(required = false)
        @Size(max = 255)
        q: String?,
        @Parameter(
            description = "Only movements at or after this instant.",
            example = "2026-12-01T00:00:00+01:00",
        )
        @RequestParam(required = false)
        from: Instant?,
        @Parameter(
            description =
                "Only movements before this instant. To include a whole day, pass the start of " +
                    "the following day.",
            example = "2027-01-01T00:00:00+01:00",
        )
        @RequestParam(required = false)
        to: Instant?,
    ): ClothingMovementPage {
        val cappedSize = size.coerceAtMost(MAX_PAGE_SIZE)
        val filter =
            MovementFilter(
                itemId = itemId,
                locationId = locationId,
                reason = reason,
                searchText = q,
                from = from,
                to = to,
            )
        return ClothingMovementPage(
            items = repository.findPage(filter, page, cappedSize),
            page = page,
            size = cappedSize,
            totalItems = repository.count(filter),
        )
    }
}
