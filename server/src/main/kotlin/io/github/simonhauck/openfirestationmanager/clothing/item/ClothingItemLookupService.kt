package io.github.simonhauck.openfirestationmanager.clothing.item

import io.github.simonhauck.openfirestationmanager.common.NotFoundException
import org.springframework.stereotype.Service

private const val SEARCH_RESULT_CAP = 50
private val WHITESPACE = Regex("\\s+")

@Service
class ClothingItemLookupService(private val itemResolver: ClothingItemResolver) {

    fun findByBarcode(barcode: String, isKleiderwart: Boolean): ResolvedClothingItem {
        val resolved =
            itemResolver.resolveByBarcode(barcode)
                ?: throw NotFoundException("Item not found for barcode: $barcode")

        if (
            resolved.location != null &&
                resolved.location.onlyVisibleForKleiderwart &&
                !isKleiderwart
        ) {
            throw NotFoundException("Item not found for barcode: $barcode")
        }

        return resolved
    }

    /**
     * Finds items for which every word of [q] occurs in the type name, the size or a barcode, so
     * that `Einsatzjacke 52` matches the type and the size of the same item.
     */
    fun search(q: String, limit: Int, isKleiderwart: Boolean): List<ResolvedClothingItem> {
        val effectiveLimit = minOf(limit, SEARCH_RESULT_CAP)
        val words = q.lowercase().split(WHITESPACE).filter { it.isNotEmpty() }
        if (words.isEmpty()) return emptyList()

        return itemResolver
            .resolveAll()
            .asSequence()
            .filter { resolved ->
                val location = resolved.location
                if (location != null && location.onlyVisibleForKleiderwart && !isKleiderwart)
                    return@filter false
                val fields =
                    listOfNotNull(
                            resolved.clothingType.name,
                            resolved.clothingItem.size,
                            resolved.clothingItem.barcode,
                            resolved.clothingItem.manufacturerBarcode,
                        )
                        .map { it.lowercase() }
                words.all { word -> fields.any { it.contains(word) } }
            }
            .take(effectiveLimit)
            .toList()
    }
}
