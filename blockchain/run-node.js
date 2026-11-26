const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log("==================================================");
console.log(" Starting Hardhat Local Blockchain & Auto-Deploy ");
console.log("==================================================");

// Ensure local cache directory exists inside workspace so Hardhat doesn't touch global AppData
const localCacheDir = path.join(__dirname, '.hardhat_cache');
if (!fs.existsSync(localCacheDir)) {
  fs.mkdirSync(localCacheDir, { recursive: true });
}

const customEnv = {
  ...process.env,
  HARDHAT_DISABLE_TELEMETRY: 'true',
  HARDHAT_TELEMETRY_DISABLED: '1',
  LOCALAPPDATA: localCacheDir,
  APPDATA: localCacheDir,
  XDG_DATA_HOME: localCacheDir,
};

const nodeProcess = spawn('npx', ['hardhat', 'node'], {
  cwd: __dirname,
  shell: true,
  stdio: ['inherit', 'pipe', 'pipe'],
  env: customEnv
});

let deployed = false;

nodeProcess.stdout.on('data', (data) => {
  const str = data.toString();
  process.stdout.write(str);

  if (!deployed && (str.includes('Started HTTP and WebSocket JSON-RPC server') || str.includes('Account #0:'))) {
    deployed = true;
    console.log("\n>>> Hardhat Node is live! Automatically deploying AcademicCredential smart contracts...\n");
    setTimeout(() => {
      const deployProcess = spawn('npx', ['hardhat', 'run', 'scripts/deploy.js', '--network', 'localhost'], {
        cwd: __dirname,
        shell: true,
        stdio: 'inherit',
        env: customEnv
      });

      deployProcess.on('close', (code) => {
        if (code === 0) {
          console.log("\n==================================================");
          console.log(" ✓ Smart Contracts Deployed & Initialized on-chain");
          console.log(" ✓ Node is listening for RPC queries on port 8545");
          console.log("==================================================\n");
        } else {
          console.error(`\n>>> Deployment failed with exit code ${code}`);
        }
      });
    }, 2000);
  }
});

nodeProcess.stderr.on('data', (data) => {
  process.stderr.write(data.toString());
});

nodeProcess.on('close', (code) => {
  console.log(`Hardhat node process exited with code ${code}`);
  process.exit(code);
});
