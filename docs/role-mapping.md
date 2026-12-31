
# Role mapping

OFSM does not store users or roles. On every sign-in the server reads the user's **client roles** (the
roles defined on the OFSM client in Keycloak) and translates them into the OFSM roles
`KLEIDERWART` and `ADMIN`. Users without a role can look up, take out and return gear; there is no
role for that. Realm roles and groups are not read. To grant access to a group, assign the
client role to that group in Keycloak.

## Configuration

|  Environment variable   |      Default       |                Meaning                |
|-------------------------|--------------------|---------------------------------------|
| `OIDC_ROLE_ADMIN`       | `ofsm-admin`       | Client roles that grant `ADMIN`       |
| `OIDC_ROLE_KLEIDERWART` | `ofsm-kleiderwart` | Client roles that grant `KLEIDERWART` |

Separate several client roles with a comma, for example `OIDC_ROLE_KLEIDERWART=kleiderkammer,geraetewart`.

- Names are matched exactly and case-sensitively. Roles that are not listed are ignored.
- `ADMIN` implies `KLEIDERWART`.
- Everyone in the realm who can sign in gets basic access. To keep people out, use a separate realm or
  restrict the client in Keycloak.
- A change in Keycloak applies at the next sign-in, at the latest after `SESSION_MAX_AGE`.

## Keycloak setup

1. Create the roles under **Clients > ofsm > Roles** and assign them to users or groups.
2. Add a mapper under **Clients > ofsm > Client scopes > ofsm-dedicated > Add mapper > By configuration >
   User Client Role**:

|     Setting      |                       Value                        |
|------------------|----------------------------------------------------|
| Client ID        | `ofsm` (your client ID)                            |
| Multivalued      | On                                                 |
| Token Claim Name | `resource_access.ofsm.roles` (with your client ID) |
| Claim JSON Type  | String                                             |
| Add to ID token  | On                                                 |
| Add to userinfo  | On                                                 |

OFSM reads the ID token and the UserInfo response, not the access token. Keycloak puts client roles into
neither of them without this mapper. If the client ID contains a dot, write it as `\.` in the claim name.

## Troubleshooting

- **A Kleiderwart or administrator only has basic access:** the mapper is missing, the client ID in the claim name is wrong,
  or the role name differs in case or spelling.
