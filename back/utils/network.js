const os = require('os');

function getLocalIPv4() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      // In Node 18+ `net.family` may be a string ('IPv4') or number (4)
      const family = typeof net.family === 'string' ? net.family : String(net.family);
      if (family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return '0.0.0.0';
}

module.exports = { getLocalIPv4 };
