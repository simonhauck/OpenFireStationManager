locals {
  repository_url = "https://github.com/simonhauck/OpenFireStationManager"
  stack_name     = "ofsm-${var.deployment_name}"

  # Whether a sign-in method is configured is not secret, only its values are.
  has_oidc            = nonsensitive(var.oidc != null)
  has_remember_me_key = nonsensitive(var.remember_me_key != null)

  auth_env = merge(
    local.has_oidc ? {
      OIDC_ISSUER_URI    = var.oidc.issuer_uri
      OIDC_CLIENT_ID     = var.oidc.client_id
      OIDC_CLIENT_SECRET = var.oidc.client_secret
    } : {},
    local.has_remember_me_key ? {
      REMEMBER_ME_KEY = var.remember_me_key
    } : {},
  )
}

resource "portainer_stack" "this" {
  name            = local.stack_name
  deployment_type = "standalone"
  method          = "repository"
  endpoint_id     = var.endpoint_id

  repository_url            = local.repository_url
  repository_reference_name = "refs/heads/${var.git_branch}"
  file_path_in_repository   = var.compose_file_path

  stack_webhook = true
  pull_image    = true

  env {
    name  = "APP_PORT"
    value = var.port
  }

  env {
    name  = "DB_URL"
    value = var.db_url
  }

  dynamic "env" {
    for_each = toset(keys(local.auth_env))

    content {
      name  = env.value
      value = local.auth_env[env.value]
    }
  }

  lifecycle {
    precondition {
      condition     = local.has_oidc != local.has_remember_me_key
      error_message = "Set exactly one of oidc and remember_me_key."
    }
  }
}
