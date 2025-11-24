FROM node:18-alpine

WORKDIR /usr/src/app

# install dependencies
COPY package.json package-lock.json* ./
RUN npm install --production=false

# copy source
COPY . .

ENV NODE_ENV=test

CMD ["sh", "-c", "npm run migrate || true; npm test"]
