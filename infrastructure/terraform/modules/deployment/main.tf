locals {
  repository_url = "https://github.com/simonhauck/OpenFireStationManager"
  stack_name     = "ofsm-${var.deployment_name}"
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

  # Only the values are secret. The names have to be readable for the for_each.
  dynamic "env" {
    for_each = nonsensitive(toset(keys(var.auth_env)))

    content {
      name  = env.value
      value = var.auth_env[env.value]
    }
  }
}
