FROM node:20-alpine

WORKDIR /app

COPY . .

RUN npm install --omit=dev

ENV PORT=8003

EXPOSE 8003

CMD ["node", "src/index.js"]