'use strict';

const { createServer } = require('../server/server');

const server = createServer(process.env);

module.exports = (req, res) => {
  server.emit('request', req, res);
};