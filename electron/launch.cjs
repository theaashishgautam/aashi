const { spawn } = require('child_process');
const path = require('path');
const electronPath = require('electron');

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

const child = spawn(electronPath, ['.'], {
  cwd: path.join(__dirname, '..'),
  env,
  detached: true,
  stdio: 'ignore',
});

child.unref();
console.log('aashi Desktop OS launched (PID:', child.pid, ')');
