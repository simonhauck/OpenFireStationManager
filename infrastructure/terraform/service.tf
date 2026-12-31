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
  oidc   = var.oidc_dev
}

module "ofsm_prod" {
  source = "./modules/deployment"

  deployment_name   = "production"
  endpoint_id       = local.portainer_endpoint_id
  compose_file_path = "infrastructure/ofsm-prod/compose.yml"
  git_branch        = "main"
  port              = 13455

  db_url = local.db_urls.production.pooler

  # Production still runs a release with local login. Switch to oidc (see ofsm_dev) in the same change
  # that bumps the image in infrastructure/ofsm-prod/compose.yml.
  remember_me_key = random_password.remember_me_key.result
}
