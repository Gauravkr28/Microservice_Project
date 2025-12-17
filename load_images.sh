#!/bin/bash

if [ ! -d "docker-images" ]; then
    echo "Directory ./docker-images does not exist."
    exit 1
fi

echo "Loading Docker images from ./docker-images/..."

for FILE in docker-images/*.tar; do
    if [ -f "$FILE" ]; then
        echo "Loading $FILE..."
        docker load -i "$FILE"
    fi
done

echo "All images loaded successfully."
