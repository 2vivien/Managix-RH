const { spawn } = require('child_process');
const path = require('path');

function runService(name, command, args, cwd, color) {
    const proc = spawn(command, args, { cwd, shell: true });
    
    proc.stdout.on('data', (data) => {
        const lines = data.toString().split('\n');
        lines.forEach(line => {
            if (line.trim()) {
                console.log(`${color}[${name}]${color === '\x1b[0m' ? '' : '\x1b[0m'} ${line}`);
            }
        });
    });

    proc.stderr.on('data', (data) => {
        const lines = data.toString().split('\n');
        lines.forEach(line => {
            if (line.trim()) {
                console.error(`${color}[${name}] ERROR:${color === '\x1b[0m' ? '' : '\x1b[0m'} ${line}`);
            }
        });
    });

    proc.on('close', (code) => {
        console.log(`[${name}] Arrêté avec le code de sortie ${code}`);
    });

    return proc;
}

const backendDir = path.join(__dirname, 'backend');
const frontendDir = path.join(__dirname, 'frontend');

console.log('\x1b[35m=== Démarrage de Managix RH (Backend + Frontend) ===\x1b[0m\n');

// Vert pour le backend, Bleu pour le frontend
const backend = runService('Backend', 'npm', ['run', 'dev'], backendDir, '\x1b[32m');
const frontend = runService('Frontend', 'npm', ['run', 'dev'], frontendDir, '\x1b[34m');

// Gérer l'arrêt propre avec Ctrl+C
process.on('SIGINT', () => {
    console.log('\n\x1b[31mArrêt des services...\x1b[0m');
    backend.kill('SIGINT');
    frontend.kill('SIGINT');
    setTimeout(() => {
        process.exit(0);
    }, 1000);
});
