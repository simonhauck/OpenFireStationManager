package io.github.simonhauck.openfirestationmanager.usermanagement

import io.swagger.v3.oas.annotations.media.Schema

@Schema(
    description =
        """
        What a user may do beyond the basics. Every signed-in user, with or without a role, may
        read clothing data and check garments out and back in.

        - `KLEIDERWART` — the quartermaster. May create, update, and delete clothing
          types, items, and locations, run relocations and stock-takes, and see locations
          flagged `onlyVisibleForKleiderwart`.
        - `ADMIN` — implicitly granted `KLEIDERWART`, so an admin can call every endpoint in
          this API. Additionally manages legal documents.
        """,
)
enum class UserRole {
    ADMIN,
    KLEIDERWART,
}
