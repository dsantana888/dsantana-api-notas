variable "docker_host" {
  description = "Socket del motor Docker"
  type        = string
  default     = "npipe:////./pipe/docker_engine"
}

variable "image_name" {
  description = "Repositorio de la imagen en DockerHub"
  type        = string
  default     = "dsantana888/api-notas"
}

variable "image_tag" {
  description = "Versión de la imagen a desplegar (fija, no latest)"
  type        = string
}

variable "container_name" {
  description = "Nombre del contenedor"
  type        = string
  default     = "api-notas-tf"
}

variable "external_port" {
  description = "Puerto del host donde se publica la API"
  type        = number
  default     = 8090
}