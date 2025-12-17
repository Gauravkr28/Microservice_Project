# Build Stage
FROM node:20-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Serve Stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
# Copy custom nginx config if we had one, for now default is okay for static serving. 
# But for SPA routing we usually need catch-all.
# Let's add a simple catch-all trick or just rely on hash routing. 
# For now, simplistic.
CMD ["nginx", "-g", "daemon off;"]
