FROM node:24-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml  /app/
RUN corepack enable && pnpm install --frozen-lockfile

COPY . .


RUN pnpm run build

CMD [ "pnpm", "start"]
