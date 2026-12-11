// PM2 process for realestate.rasatech.in — nginx proxies to 127.0.0.1:3150.
module.exports = {
  apps: [
    {
      name: "rasa-estate",
      cwd: "/var/www/realestate",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3150 -H 127.0.0.1",
      env: { NODE_ENV: "production" },
      max_memory_restart: "400M",
      instances: 1, // in-memory rate limiter assumes a single process
    },
  ],
};
