FROM node:20-alpine AS build
ARG WORKSPACE_PATH
WORKDIR /workspace
COPY . .
RUN npm install
RUN npm --workspace ${WORKSPACE_PATH} run build

FROM nginx:1.27-alpine
COPY deploy/docker/nginx-static-default.conf /etc/nginx/conf.d/default.conf
ARG WORKSPACE_PATH
COPY --from=build /workspace/${WORKSPACE_PATH}/dist /usr/share/nginx/html
EXPOSE 80
