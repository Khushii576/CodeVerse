const { createClient }  = require('redis');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'redis-13087.c57.us-east-1-4.ec2.cloud.redislabs.com',
        port: 13087
    }
});

module.exports = redisClient;