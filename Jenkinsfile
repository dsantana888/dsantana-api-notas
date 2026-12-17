// Pipeline CI/CD declarativo de la API de notas (CESA7000)
pipeline {
    agent any

    options {
        skipDefaultCheckout(true)                       // el clonado lo hacemos en una etapa propia
        timeout(time: 15, unit: 'MINUTES')              // corta el pipeline si se queda colgado
        buildDiscarder(logRotator(numToKeepStr: '10'))  // conserva solo los 10 últimos builds
        timestamps()                                    // hora en cada línea del log
    }

    triggers {
        pollSCM('H/5 * * * *')                          // consulta GitHub cada 5 minutos
    }

    tools {
        nodejs 'node24'                                 // Node 24 configurado en Jenkins > Tools
    }

    environment {
        IMAGE_NAME = 'dsantana888/api-notas'
        IMAGE_TAG  = "1.0.${BUILD_NUMBER}"              // versión = 1.0.<número de build>
    }

    stages {
        stage('Clonar') {
            steps {
                checkout scm
            }
        }

        stage('Test') {
            steps {
                sh 'npm ci'
                sh 'npm test'
            }
            post {
                always {
                    junit testResults: 'reports/junit.xml'
                    recordCoverage(
                        tools: [[parser: 'COBERTURA', pattern: 'coverage/cobertura-coverage.xml']],
                        id: 'cobertura',
                        name: 'Cobertura de tests'
                    )
                    archiveArtifacts artifacts: 'coverage/**, reports/**', allowEmptyArchive: true
                }
            }
        }

        stage('Calidad') {
            steps {
                script {
                    def scannerHome = tool 'sonar-scanner'      // SonarScanner configurado en Jenkins > Tools
                    withSonarQubeEnv('sonarqube') {             // servidor y token configurados en Jenkins > System
                        sh "${scannerHome}/bin/sonar-scanner"   // lee sonar-project.properties
                    }
                }
            }
        }

        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true      // espera el webhook de SonarQube; si falla, para el pipeline
                }
            }
        }

        stage('Build imagen') {
            steps {
                sh 'docker build -t $IMAGE_NAME:$IMAGE_TAG -t $IMAGE_NAME:latest .'
            }
        }
        stage('Seguridad') {
            steps {
                // Trivy en contenedor efímero, versión fijada (0.69.3) por el ataque a la cadena de suministro de marzo de 2026
                sh '''
                    docker run --rm \
                      -v /var/run/docker.sock:/var/run/docker.sock \
                      -v trivy-cache:/root/.cache/ \
                      aquasec/trivy:0.69.3 image \
                      --severity CRITICAL \
                      --exit-code 1 \
                      --ignore-unfixed \
                      --skip-version-check \
                      --no-progress \
                      $IMAGE_NAME:$IMAGE_TAG
                '''
            }
        }
        stage('Publicar') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_TOKEN'
                )]) {
                    // Comillas simples: el secreto no se interpola en Groovy ni aparece en el log
                    sh 'echo "$DOCKER_TOKEN" | docker login -u "$DOCKER_USER" --password-stdin'
                    sh 'docker push $IMAGE_NAME:$IMAGE_TAG'
                    sh 'docker push $IMAGE_NAME:latest'
                }
            }
        }
    }

    post {
        always {
            sh 'docker logout || true'                  // no dejar la sesión de DockerHub abierta
        }
        success {
            echo "Imagen publicada: ${IMAGE_NAME}:${IMAGE_TAG} y ${IMAGE_NAME}:latest"
        }
        failure {
            echo 'El pipeline ha fallado: revisa la etapa en rojo.'
        }
    }
}