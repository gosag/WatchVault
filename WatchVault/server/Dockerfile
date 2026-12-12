FROM node:22-alpine
WORKDIR /app
RUN npm install -g nodemon
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 5000
USER node 
CMD ["npm","run","dev"]