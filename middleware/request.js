const fetch = require('node-fetch');
class Request {
  async get(url) {
    // Get Request
    const response = await fetch(url); // Response Object
    const data = await response.json(); // JSON Object
    const header = await response.headers.get('x-app-rate-limit-count');
    const status = await response.status
    return {header,data,status,response};
  }
}

module.exports = {
  Request
};

