package io.github.simonhauck.openfirestationmanager.clothing.location

import io.github.oshai.kotlinlogging.KotlinLogging
import io.github.simonhauck.openfirestationmanager.clothing.item.ClothingItemResolver
import io.github.simonhauck.openfirestationmanager.clothing.item.ResolvedClothingItem
import io.github.simonhauck.openfirestationmanager.common.ApiTags
import io.github.simonhauck.openfirestationmanager.common.NotFoundException
import io.github.simonhauck.openfirestationmanager.common.ValidationProblemDetail
import io.swagger.v3.oas.annotations.Operation
import io.swagger.v3.oas.annotations.Parameter
import io.swagger.v3.oas.annotations.media.Content
import io.swagger.v3.oas.annotations.media.Schema
import io.swagger.v3.oas.annotations.responses.ApiResponse
import io.swagger.v3.oas.annotations.responses.ApiResponses
import io.swagger.v3.oas.annotations.tags.Tag
import jakarta.validation.Valid
import jakarta.validation.constraints.Positive
import org.springframework.http.HttpStatus
import org.springframework.http.ProblemDetail
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.security.core.Authentication
import org.springframework.validation.annotation.Validated
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PatchMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/clothing/locations")
@Validated
@Tag(name = ApiTags.CLOTHING_LOCATIONS)
class ClothingLocationController(
    private val service: ClothingLocationService,
    private val itemResolver: ClothingItemResolver,
) {
    private val log = KotlinLogging.logger {}

    @GetMapping
    @Operation(
        operationId = "listClothingLocations",
        summary = "List every clothing location",
        description =
            "Returns all places garments can be kept (`Standort`), including personal lockers, " +
                "the shared pool, and the laundry. Start here to discover valid `locationId` " +
                "values for checkout, relocation, and reconciliation.\n\n" +
                "This endpoint returns locations flagged `onlyVisibleForKleiderwart` to every " +
                "caller; it is the item lookups, not this list, that apply that visibility rule.",
    )
    fun getAllLocations(): List<ClothingLocation> = service.getAllLocations()

    @GetMapping("/{id}")
    @Operation(
        operationId = "getClothingLocation",
        summary = "Get one clothing location by its numeric id",
        description =
            "Looks up a single location by its database id. This returns the location's own " +
                "properties only — it does not list the garments currently stored there. To find " +
                "those, use `GET /api/clothing/locations/{id}/items`.",
    )
    @ApiResponses(
        ApiResponse(responseCode = "200", description = "The clothing location."),
        ApiResponse(
            responseCode = "404",
            description = "No clothing location exists with this id.",
            content =
                [
                    Content(
                        mediaType = "application/problem+json",
                        schema = Schema(implementation = ProblemDetail::class),
                    ),
                ],
        ),
    )
    fun getLocationById(
        @Parameter(description = "Numeric id of the clothing location.", example = "7")
        @PathVariable
        @Positive
        id: Long,
    ): ClothingLocation = service.getLocationById(id)

    @GetMapping("/{id}/items")
    @Operation(
        operationId = "listItemsAtClothingLocation",
        summary = "List the garments currently held at a location",
        description =
            "Returns everything the system records as being at this location — the answer to " +
                "\"what is in this locker?\".\n\n" +
                "Results are in **resolved** form, each embedding its full clothing type and " +
                "location, so no follow-up lookups are needed. An empty list means the location " +
                "exists but is empty.\n\n" +
                "Locations flagged `onlyVisibleForKleiderwart` are hidden from callers without " +
                "that role: they receive `404` rather than `403`, so the existence of a " +
                "restricted location is not revealed.",
    )
    @ApiResponses(
        ApiResponse(responseCode = "200", description = "The garments held at this location."),
        ApiResponse(
            responseCode = "404",
            description =
                "No location exists with this id, or it is restricted to `KLEIDERWART` and the " +
                    "caller does not hold that role.",
            content =
                [
                    Content(
                        mediaType = "application/problem+json",
                        schema = Schema(implementation = ProblemDetail::class),
                    ),
                ],
        ),
    )
    fun getItemsAtLocation(
        @Parameter(
            description = "Numeric id of the clothing location to list the contents of.",
            example = "7",
        )
        @PathVariable
        @Positive
        id: Long,
        authentication: Authentication,
    ): List<ResolvedClothingItem> {
        val location = service.getLocationById(id)
        if (location.onlyVisibleForKleiderwart && !authentication.isKleiderwart()) {
            log.warn {
                "Clothing location $id is restricted to Kleiderwart; hiding it from ${authentication.name}"
            }

            throw NotFoundException("Clothing location not found for id: $id")
        }

        return itemResolver.resolveByLocation(id)
    }

    @PostMapping
    @Operation(
        operationId = "createClothingLocation",
        summary = "Create a new clothing location",
        description =
            "Registers a new place where garments can be kept. Choose the `type` carefully: it " +
                "determines whether the location behaves as shared stock (`POOL`), as a laundry " +
                "staging area (`WAESCHE`), or as one member's personal storage (`PERSONAL`). " +
                "Only `PERSONAL` locations may carry a `memberId`; leave it null for an unassigned " +
                "personal location.",
    )
    @ApiResponses(
        ApiResponse(responseCode = "200", description = "The newly created location."),
        ApiResponse(
            responseCode = "400",
            description = "A `memberId` was supplied for a location type other than `PERSONAL`.",
            content =
                [
                    Content(
                        mediaType = "application/problem+json",
                        schema =
                            Schema(oneOf = [ProblemDetail::class, ValidationProblemDetail::class]),
                    ),
                ],
        ),
    )
    @PreAuthorize("hasRole('ROLE_KLEIDERWART')")
    fun createLocation(
        @Valid @RequestBody request: CreateClothingLocationRequest,
    ): ClothingLocation = service.createLocation(request)

    @PostMapping("/batch")
    @Operation(
        operationId = "createClothingLocationsBatch",
        summary = "Create many clothing locations in one request",
        description =
            "Creates several locations at once — the usual way to set up a whole row of lockers " +
                "in a single call. Only `PERSONAL` locations may carry a `memberId`.",
    )
    @ApiResponses(
        ApiResponse(responseCode = "200", description = "The newly created locations."),
        ApiResponse(
            responseCode = "400",
            description =
                "At least one location supplied a `memberId` for a type other than `PERSONAL`.",
            content =
                [
                    Content(
                        mediaType = "application/problem+json",
                        schema =
                            Schema(oneOf = [ProblemDetail::class, ValidationProblemDetail::class]),
                    ),
                ],
        ),
    )
    @PreAuthorize("hasRole('ROLE_KLEIDERWART')")
    fun createBatchLocations(
        @Valid @RequestBody request: BatchCreateClothingLocationsRequest,
    ): List<ClothingLocation> = service.createBatchLocations(request.items)

    @PatchMapping("/{id}")
    @Operation(
        operationId = "updateClothingLocation",
        summary = "Replace the details of a clothing location",
        description =
            "Despite the `PATCH` verb this is a **full replacement**: `name`, `comment`, `type`, " +
                "`onlyVisibleForKleiderwart`, and `memberId` are all applied from the request body. " +
                "Read the location first and resend the fields you want to keep. Set `memberId` to " +
                "null to unassign a personal location.\n\n" +
                "Only `PERSONAL` locations may carry a member. Changing an owned location away from " +
                "`PERSONAL` is rejected; unassign the member first.\n\n" +
                "Garments stored here are unaffected and stay where they are.",
    )
    @ApiResponses(
        ApiResponse(responseCode = "200", description = "The updated location."),
        ApiResponse(
            responseCode = "400",
            description =
                "A `memberId` was supplied for a non-`PERSONAL` location, or an owned location " +
                    "was changed away from `PERSONAL` without being unassigned first.",
            content =
                [
                    Content(
                        mediaType = "application/problem+json",
                        schema =
                            Schema(oneOf = [ProblemDetail::class, ValidationProblemDetail::class]),
                    ),
                ],
        ),
        ApiResponse(
            responseCode = "404",
            description = "No clothing location exists with this id.",
            content =
                [
                    Content(
                        mediaType = "application/problem+json",
                        schema = Schema(implementation = ProblemDetail::class),
                    ),
                ],
        ),
    )
    @PreAuthorize("hasRole('ROLE_KLEIDERWART')")
    fun updateLocation(
        @Parameter(description = "Numeric id of the clothing location to replace.", example = "7")
        @PathVariable
        @Positive
        id: Long,
        @Valid @RequestBody request: CreateClothingLocationRequest,
    ): ClothingLocation = service.updateLocation(id, request)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(
        operationId = "deleteClothingLocation",
        summary = "Delete a clothing location",
        description =
            "Removes a place from the station. Deleting a location clears the location " +
                "assignment of its clothing items; the items themselves remain and can be " +
                "assigned to another location later.\n\n" +
                "One `LOCATION_DELETED` movement is recorded per affected item, all sharing a " +
                "`batchId`. Earlier movements keep the name of the deleted location.",
    )
    @ApiResponses(
        ApiResponse(responseCode = "204", description = "The location was deleted."),
        ApiResponse(
            responseCode = "404",
            description = "No clothing location exists with this id.",
            content =
                [
                    Content(
                        mediaType = "application/problem+json",
                        schema = Schema(implementation = ProblemDetail::class),
                    ),
                ],
        ),
    )
    @PreAuthorize("hasRole('ROLE_KLEIDERWART')")
    fun deleteLocation(
        @Parameter(description = "Numeric id of the clothing location to delete.", example = "7")
        @PathVariable
        @Positive
        id: Long,
    ) {
        service.deleteLocation(id)
    }
}

private fun Authentication.isKleiderwart(): Boolean = authorities.any {
    it.authority == "ROLE_KLEIDERWART"
}
