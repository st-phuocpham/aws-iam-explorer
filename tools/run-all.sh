#!/bin/bash
set -e

ALLOWED_SERVICES_FILE="allowed-services.txt"
echo "Generating service actions URLs..."
python3 get-service-actions-urls.py


while IFS= read -r url; do
    echo "Processing URL: $url"
    python3 get-iam-action.py "$url" $ALLOWED_SERVICES_FILE
done < service-urls.txt