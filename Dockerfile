FROM node:24-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN npm run build


FROM node:24-bookworm-slim AS runtime

ARG SOURCE_REVISION=working-tree
LABEL org.opencontainers.image.revision=$SOURCE_REVISION

WORKDIR /app

ENV NODE_ENV=production
ENV NITRO_HOST=0.0.0.0
ENV NITRO_PORT=3002

COPY --from=build --chown=node:node /app/.output ./.output

USER node

EXPOSE 3002

CMD ["node", ".output/server/index.mjs"]
