variable "deployment_name" {
  description = "Deployment name (e.g. 'dev', 'prod'). Stack will be named 'ofsm-{deployment_name}'"
  type        = string
}

variable "endpoint_id" {
  description = "Portainer environment (endpoint) ID to deploy into"
  type        = number
}

variable "compose_file_path" {
  description = "Path to the compose file within the repository"
  type        = string
}

variable "git_branch" {
  description = "Git branch to track"
  type        = string
}

variable "port" {
  description = "Host port the stack exposes (injected as APP_PORT into the compose file)"
  type        = number
}

variable "db_url" {
  description = "JDBC database connection string"
  type        = string
  sensitive   = true
}

variable "oidc" {
  description = "OpenID Connect client (issuer URI, client ID and secret). Null for releases that still use the local login"
  type = object({
    issuer_uri    = string
    client_id     = string
    client_secret = string
  })
  default   = null
  sensitive = true
}

variable "remember_me_key" {
  description = "Cookie signing key for releases before OpenID Connect. Null for releases that use oidc"
  type        = string
  default     = null
  sensitive   = true
}
