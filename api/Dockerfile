
FROM node:22.23.5-alpine AS deps
WORKDIR /app


COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force


FROM node:22.23.5-alpine
ENV NODE_ENV=production
WORKDIR /app


COPY --from=deps /app/node_modules ./node_modules


COPY --chown=node:node . .


USER node

EXPOSE 3000
CMD ["node", "src/server.js"]
