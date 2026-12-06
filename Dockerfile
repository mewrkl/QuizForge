# QuizForge production image: builds the React app, then runs the Express server.
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server ./server
COPY --from=build /app/dist ./dist
# Cloud Run sets PORT; the server reads it.
EXPOSE 8080
CMD ["node", "server/index.js"]
