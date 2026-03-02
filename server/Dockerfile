FROM node:20-alpine

WORKDIR /app

RUN npm install -g json-server@0.17.4

COPY db.json .

EXPOSE 3001

CMD ["json-server", "--watch", "db.json", "--port", "3001", "--host", "0.0.0.0"]
