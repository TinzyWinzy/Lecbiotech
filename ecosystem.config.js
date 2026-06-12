module.exports = {
    apps: [
        {
            name: 'lecbiotec-api',
            script: './server.js',
            instances: process.env.PM2_INSTANCES || 'max',
            exec_mode: 'cluster',
            max_memory_restart: '500M',
            env: {
                NODE_ENV: 'production',
                PORT: 5000,
            },
            env_production: {
                NODE_ENV: 'production',
                PORT: 5000,
            },
            error_file: './logs/pm2-error.log',
            out_file: './logs/pm2-out.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
            merge_logs: true,
            watch: false,
            ignore_watch: ['node_modules', 'public/uploads', 'logs'],
        },
    ],
};
