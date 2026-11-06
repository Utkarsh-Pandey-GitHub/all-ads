FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates openjdk-17-jre-headless fontconfig fonts-dejavu-core && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/client/package.json apps/client/package.json
COPY packages ./packages
RUN npm ci --workspace @adops/api --include-workspace-root
COPY apps/api ./apps/api
RUN npx prisma generate --schema apps/api/prisma/schema.prisma && npm run build -w @adops/api
WORKDIR /app/apps/api
ENV NODE_ENV=production DATA_DIR=/tmp/adops-data PORT=10000
EXPOSE 10000
CMD ["sh", "-c", "set -a && . /etc/secrets/adops.env && set +a && ../../node_modules/.bin/prisma migrate deploy --schema prisma/schema.prisma && exec node dist/apps/api/src/main.js"]
