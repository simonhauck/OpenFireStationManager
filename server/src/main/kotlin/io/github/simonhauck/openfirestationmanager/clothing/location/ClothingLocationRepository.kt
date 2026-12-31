package io.github.simonhauck.openfirestationmanager.clothing.location

import org.springframework.data.relational.core.sql.LockMode
import org.springframework.data.relational.repository.Lock
import org.springframework.data.repository.Repository

interface ClothingLocationRepository : Repository<ClothingLocation, Long> {

    fun save(clothingLocation: ClothingLocation): ClothingLocation

    fun saveAll(clothingLocations: Iterable<ClothingLocation>): List<ClothingLocation>

    fun findAll(): List<ClothingLocation>

    fun findAllByTypeIn(types: List<LocationType>): List<ClothingLocation>

    fun findAllByIdIn(ids: Collection<Long>): List<ClothingLocation>

    fun findById(id: Long): ClothingLocation?

    /** Locks the row, so no item can be moved to this location until the transaction ends. */
    @Lock(LockMode.PESSIMISTIC_WRITE) fun findAndLockById(id: Long): ClothingLocation?

    fun deleteById(id: Long)
}
