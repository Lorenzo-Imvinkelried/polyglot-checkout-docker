FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY . .

ENV PORT=8003

EXPOSE 8003

CMD ["node", "src/index.js"]