module.exports = {
  apps: [
    {
      name: 'linkedin-postsiva',
      script: 'npm',
      args: 'start',
      cwd: '/root/linkedin-postsiva',
      env: {
        NODE_ENV: 'production',
        PORT: 3003,
        NEXT_PUBLIC_API_BASE_URL: 'https://backend.postsiva.com'
      },
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '1G',
      error_file: '/var/log/pm2/linkedin-postsiva-error.log',
      out_file: '/var/log/pm2/linkedin-postsiva-out.log',
      log_file: '/var/log/pm2/linkedin-postsiva.log',
      time: true
    }
  ]
};
