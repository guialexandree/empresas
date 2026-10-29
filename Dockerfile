FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm install -g npm@11.8.0 && npm ci
COPY tsconfig.json nest-cli.json ./
COPY src ./src
RUN npm run build
FROM node:22-bookworm-slim
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
RUN mkdir -p /data/exports /data/imports && chown -R node:node /data
USER node
CMD ["node", "dist/main.js"]
