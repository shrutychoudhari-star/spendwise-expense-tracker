module.exports = {
  apps: [
    {
      name: 'personal-expense-tracker',
      script: 'server/src/server.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      max_memory_restart: '300M',
      merge_logs: true,
    },
  ],
};
