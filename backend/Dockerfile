FROM node:18-alpine

# Install openssl and libc6-compat for Prisma engine compatibility on Alpine
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Generate Prisma Client now that openSSL dependencies are present
RUN npx prisma generate

EXPOSE 5000

# Combined start script: Wait 3 seconds, sync the schema directly, then start dev mode
CMD ["sh", "-c", "sleep 3 && npx prisma db push && npm run dev"]