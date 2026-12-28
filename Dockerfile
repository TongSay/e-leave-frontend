FROM node:26.15.0-bookworm-slim
WORKDIR /srv
RUN npm install --global pnpm@10.33.0
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/backend/package.json ./apps/backend/
COPY apps/frontend/package.json ./apps/frontend/
RUN pnpm --filter frontend install --frozen-lockfile
COPY apps/frontend/ ./apps/frontend/
RUN chown -R node:node /srv
USER node
WORKDIR /srv/apps/frontend
EXPOSE 5173
CMD ["pnpm", "dev", "--host", "0.0.0.0"]
