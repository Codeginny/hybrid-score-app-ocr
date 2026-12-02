# Imagen para publicar la demo (Coolify u otro servidor con Docker). Funciona en ARM y x86.
# 1) compila la web estática  2) la sirve con nginx
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx expo export -p web

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
