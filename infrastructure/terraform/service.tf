locals {
  portainer_endpoint_id = 1
}

# Signing key for the local login of releases before OpenID Connect. Remove it together with its last
# use in ofsm_prod.
resource "random_password" "remember_me_key" {
  length = 64
}

module "ofsm_dev" {
  source = "./modules/deployment"

  deployment_name   = "develop"
  endpoint_id       = local.portainer_endpoint_id
  compose_file_path = "infrastructure/ofsm-dev/compose.yml"
  git_branch        = "main"
  port              = 13433

  db_url = local.db_urls.develop.pooler
  auth_env = {
    OIDC_ISSUER_URI    = var.oidc_dev.issuer_uri
    OIDC_CLIENT_ID     = var.oidc_dev.client_id
    OIDC_CLIENT_SECRET = var.oidc_dev.client_secret
  }
}

module "ofsm_prod" {
  source = "./modules/deployment"

  deployment_name   = "production"
  endpoint_id       = local.portainer_endpoint_id
  compose_file_path = "infrastructure/ofsm-prod/compose.yml"
  git_branch        = "main"
  port              = 13455

  db_url = local.db_urls.production.pooler

  # Production still runs a release with local login. Switch to the OIDC_* variables (see ofsm_dev)
  # in the same change that bumps the image in infrastructure/ofsm-prod/compose.yml.
  auth_env = {
    REMEMBER_ME_KEY = random_password.remember_me_key.result
  }
}
