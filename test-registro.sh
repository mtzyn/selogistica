#!/bin/bash

echo "=== TEST DE REGISTRO ==="
curl -s -X POST http://localhost:3000/api/clientes \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Usuario Prueba Final","email":"pruebafinal2@test.com","telefono":"+506 9999 8888","cedula":"5-5555-5555","direccion":"Cartago, Costa Rica","segmento":"cliente_nuevo"}' | jq .

echo -e "\n\n=== TEST DE LOGIN ==="
curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"pruebafinal2@test.com","cedula":"5-5555-5555"}' | jq .
