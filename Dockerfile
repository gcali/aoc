FROM node:18 AS build
WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN npm ci

COPY babel.config.js postcss.config.js tsconfig.json tslint.json vue.config.js .browserslistrc ./
COPY public ./public
COPY data ./data
COPY src ./src
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.30-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html/aoc

EXPOSE 8080
