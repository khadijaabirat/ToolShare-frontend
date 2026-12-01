# Étape 1 : on compile l'application React.
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Étape 2 : on sert les fichiers compilés avec Nginx (plus léger qu'un serveur Node).
FROM nginx:1.27-alpine

# Docker Compose utilise le nom de service "backend" ; Render fournit son URL publique.
ENV BACKEND_URL=http://backend:3000
# N'envsubst que BACKEND_URL : les variables Nginx ($host, $uri...) restent intactes.
ENV NGINX_ENVSUBST_FILTER=BACKEND_URL
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
