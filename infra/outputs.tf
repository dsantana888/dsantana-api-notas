output "url_api" {
  description = "URL de la API desplegada"
  value       = "http://localhost:${var.external_port}"
}

output "imagen_desplegada" {
  value = docker_image.api_notas.name
}