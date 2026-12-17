# API de notas · CI/CD con Jenkins y GitHub Actions

[![CI/CD API de notas](https://github.com/dsantana888/dsantana-api-notas/actions/workflows/ci.yml/badge.svg)](https://github.com/dsantana888/dsantana-api-notas/actions/workflows/ci.yml)

Trabajo individual de **CESA7000 · Agile Development and Software DevOps** (MISIA). Una API sencilla en Node.js que calcula medias y calificaciones, usada como base para montar un ciclo **CI/CD completo**: tests automatizados, análisis de calidad, imagen Docker, escaneo de seguridad, publicación en DockerHub e infraestructura como código.

- **Repositorio:** https://github.com/dsantana888/dsantana-api-notas
- **Imagen:** https://hub.docker.com/r/dsantana888/api-notas
- **Gestión ágil:** Jira (Scrum, 2 sprints, épica NOTAS-1)

## Arquitectura del pipeline

```
push / PR a main
      │
      ├── Jenkins (local, pollSCM cada 5 min)
      │     Clonar → Test → Calidad (SonarQube) → Quality Gate → Build imagen → Seguridad (Trivy) → Publicar
      │                                                                                          └─ 1.0.<build> + latest
      │
      └── GitHub Actions (nube, en cada push/PR)
            Test y calidad (SonarCloud + Quality Gate) ──needs──► Build, seguridad y publicación (solo main)
                                                                                          └─ gha-<run>
```

Los dos pipelines hacen lo mismo con el mismo commit. **Solo Jenkins mueve la etiqueta `latest`**; GitHub Actions publica `gha-<run>` para no pisarla.

## Stack

| Área | Herramienta |
|---|---|
| Runtime | Node.js 24 (sin dependencias de producción) |
| Tests | Jest 30 + jest-junit · umbral de cobertura del 80 % |
| Contenedor | Docker (`node:24-alpine`, usuario no root, HEALTHCHECK) |
| CI/CD | Jenkins LTS (Jenkinsfile declarativo) y GitHub Actions |
| Calidad | SonarQube Community (local) y SonarCloud (GitHub) |
| Seguridad | Trivy **0.69.3** (versión fijada) |
| Registro | DockerHub |
| IaC | Terraform + provider `kreuzwerker/docker` |

## Ejecutar en local

```bash
npm ci
npm test          # 29 tests (unitarios + integración) con cobertura
npm start         # API en http://localhost:3000
```

Ejemplo: `curl "http://localhost:3000/media?notas=7,8,9"` → `{"media":8,"aprobado":true}`

Con Docker:

```bash
docker build -t api-notas .
docker run -d -p 3000:3000 --name api-notas api-notas
```

## Entorno de CI local (Jenkins + SonarQube)

```bash
docker compose up -d --build
```

| Servicio | URL | Notas |
|---|---|---|
| Jenkins | http://localhost:8081 | Imagen propia con Docker CLI; usa el socket del host |
| SonarQube | http://localhost:9000 | Misma red de Compose: Jenkins lo alcanza como `http://sonarqube:9000` |

Configuración necesaria en Jenkins: plugins NodeJS, Coverage y SonarQube Scanner; herramienta `node24`; scanner `sonar-scanner`; servidor SonarQube `sonarqube`; credenciales `dockerhub-creds` (usuario + token) y `sonar-token` (secret text). En SonarQube, webhook a `http://jenkins:8080/sonarqube-webhook/` y la subred de Docker en *Allowed addresses* (protección anti-SSRF).

## GitHub Actions

Workflow: `.github/workflows/ci.yml`. Necesita en el repositorio:

- Secretos: `SONAR_TOKEN`, `DOCKERHUB_TOKEN`
- Variable: `DOCKERHUB_USERNAME`

En pull requests solo se ejecutan los tests y SonarCloud; la publicación queda reservada a `main`.

## Infraestructura como código (Terraform)

Despliega la imagen publicada como contenedor en el Docker local:

```bash
cd infra
terraform init
terraform plan -out=tfplan
terraform apply tfplan     # API en http://localhost:8090
terraform destroy
```

La versión de la imagen se fija en `terraform.tfvars` (`image_tag`), nunca `latest`, para que el despliegue sea reproducible. El `.terraform.lock.hcl` se versiona; el estado y los planes no.

## Seguridad

- Los secretos solo viven en credenciales de Jenkins y en secretos de GitHub; nunca en el repositorio.
- `docker login --password-stdin` y `docker logout` al terminar.
- Trivy está fijado a la **0.69.3** por el ataque a la cadena de suministro de marzo de 2026, que afectó a versiones posteriores.
- `npm ci --ignore-scripts` y descargas con `curl` forzando HTTPS (hallazgos de SonarCloud corregidos).
- Workflow con `permissions: contents: read`.

## Flujo de trabajo

Una rama por historia de Jira (`feature/NOTAS-n-…`, `fix/…`, `docs/…`), commits con Conventional Commits y la clave de Jira, pull request con revisión y merge a `main`, que está protegida con un ruleset (sin borrados, sin force push y con PR obligatorio).

## Autor

David Santana · MISIA · CESA7000 (prof. Francisco Romero)