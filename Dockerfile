FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install backend dependencies
RUN npm ci --only=production

# Copy app directory with existing build
COPY app/dist/ ./app/dist/

# Copy server
COPY server.js ./

# Create uploads directory
RUN mkdir -p /uploads/incoming /uploads/processed

# Set proper permissions
RUN chown -R node:node /app /uploads

# Switch to non-root user
USER node

# Expose port
EXPOSE 80

# Health check mit IPv4 (127.0.0.1) statt localhost
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:80/api/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start command
CMD ["node", "server.js"]
