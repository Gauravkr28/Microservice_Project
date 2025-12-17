#!/bin/bash

# Create directory for images if it doesn't exist
mkdir -p docker-images

echo "Saving Docker images to ./docker-images/..."

# List of images to save
IMAGES=("rms/discovery-service:latest" "rms/api-gateway:latest" "rms/user-service:latest" "rms/resource-service:latest" "rms/booking-service:latest" "rms/frontend:latest")

for img in "${IMAGES[@]}"; do
    # Extract service name for filename (e.g., rms/user-service -> user-service)
    filename=$(echo "$img" | cut -d'/' -f2 | cut -d':' -f1)
    echo "Saving $img -> docker-images/$filename.tar"
    docker save -o "docker-images/$filename.tar" "$img"
done

echo "All images saved successfully to ./docker-images/"
