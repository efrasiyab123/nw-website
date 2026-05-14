FROM node:20-alpine

RUN mkdir -p /app
WORKDIR /app

ARG DATABASE_URL=postgresql://postgres:postgres@localhost:5432/nw?schema=public
ENV DATABASE_URL=$DATABASE_URL

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN npx prisma generate

ENV CI_IGNORE_TYPE_ERRORS=1
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3003

CMD ["npx", "next", "start", "-p", "3003"]
