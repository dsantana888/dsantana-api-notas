# Imagen base ligera con Node.js 24 (Alpine)
FROM node:24-alpine

# Modo producción
ENV NODE_ENV=production

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# 1) Dependencias primero (aprovecha la caché de capas de Docker)
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

# 2) Después el código de la aplicación
COPY src ./src

# No ejecutar como root
USER node

# Puerto de la API
EXPOSE 3000

# Comprobación de salud: la API debe responder en /
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://localhost:3000/ || exit 1

# Arranque
CMD ["node", "src/server.js"]