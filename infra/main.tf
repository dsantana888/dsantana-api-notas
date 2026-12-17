terraform {
  required_version = ">= 1.6"

  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 4.5"
    }
  }
}

# Docker Desktop en Windows expone el motor por una named pipe
provider "docker" {
  host = var.docker_host
}

# Descarga la imagen publicada por el pipeline (equivale a docker pull)
resource "docker_image" "api_notas" {
  name         = "${var.image_name}:${var.image_tag}"
  keep_locally = true
}

# Levanta el contenedor de la API (equivale a docker run)
resource "docker_container" "api_notas" {
  name    = var.container_name
  image   = docker_image.api_notas.image_id
  restart = "unless-stopped"

  ports {
    internal = 3000
    external = var.external_port
  }
}