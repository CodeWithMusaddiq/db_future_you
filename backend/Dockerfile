FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm ci --only=production

# Copy source
COPY . .

# Build TypeScript (if project uses it)
RUN npm run build --if-present

EXPOSE 4000

# Default command
CMD ["node", "dist/index.js"]
