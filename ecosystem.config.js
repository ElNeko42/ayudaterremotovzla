module.exports = {
  apps: [{
    name: 'ayudavzla-api',
    script: './backend/index.js',
    cwd: '/var/www/ayudaterremotovzla',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '300M',
    env: {
      NODE_ENV: 'production',
      PORT: 3500,
    },
    error_file: '/var/log/ayudavzla-error.log',
    out_file: '/var/log/ayudavzla-out.log',
  }]
};
