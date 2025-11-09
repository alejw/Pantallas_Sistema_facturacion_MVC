const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Lee el archivo package.json
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));

// Dependencias necesarias
const requiredDependencies = {
    "express": "^4.18.2",
    "express-session": "^1.17.3",
    "mssql": "^9.1.1",
    "ejs": "^3.1.9",
    "dotenv": "^16.0.3",
    "bcryptjs": "^2.4.3"
};

// Verifica y agrega las dependencias faltantes
let needsInstall = false;
for (const [dep, version] of Object.entries(requiredDependencies)) {
    if (!packageJson.dependencies[dep]) {
        packageJson.dependencies[dep] = version;
        needsInstall = true;
    }
}

// Guarda los cambios en package.json
fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2));

if (needsInstall) {
    console.log('Instalando dependencias faltantes...');
    execSync('npm install', { stdio: 'inherit' });
}

console.log('Verificación completada.');