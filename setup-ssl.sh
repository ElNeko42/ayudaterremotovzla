#!/bin/bash
# Ejecutar este script DESPUÉS de que el DNS apunte a 217.65.146.112
# Usa: bash /var/www/ayudaterremotovzla/setup-ssl.sh

echo "Generando certificado SSL para ayudaterremotovzla.com..."
certbot --nginx -d ayudaterremotovzla.com -d www.ayudaterremotovzla.com \
  --non-interactive --agree-tos --email admin@ayudaterremotovzla.com \
  --redirect

echo "Recargando Nginx..."
systemctl reload nginx

echo "✅ SSL configurado! La web ya corre en HTTPS."
