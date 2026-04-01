FROM node:20-alpine
ARG WORKSPACE_PATH
ENV WORKSPACE_PATH=${WORKSPACE_PATH}
WORKDIR /workspace
COPY . .
RUN npm install
CMD ["sh", "-c", "npm --workspace ${WORKSPACE_PATH} run start"]
