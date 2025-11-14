#!/bin/bash
EMAIL="test$(date +%s)@ejemplo.com"

echo "=== REGISTRO CON EMAIL: $EMAIL ==="
RESPONSE=$(curl -s -X POST http://localhost:3000/api/clientes \
  -H "Content-Type: application/json" \
  -d "{\"nombre\":\"Test User\",\"email\":\"$EMAIL\",\"telefono\":\"+506 1111 2222\",\"cedula\":\"1-1111-1111\",\"direccion\":\"San Jose\",\"segmento\":\"cliente_nuevo\"}")

echo "$RESPONSE" | jq .

if echo "$RESPONSE" | grep -q "_id"; then
  echo -e "\n=== LOGIN CON $EMAIL ==="
  curl -s -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$EMAIL\",\"cedula\":\"1-1111-1111\"}" | jq .
fi
