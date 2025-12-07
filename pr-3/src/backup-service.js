const fs = require('fs');
const path = require('path');
const EventEmitter = require('events');

class BackupService extends EventEmitter {
    #getDataCallback;
    #interval;
    #backupDir;
    #intervalId = null;
    #isRunning = false;

    constructor(getDataCallback, interval, backupDir) {
        super();
        this.#getDataCallback = getDataCallback;
        this.#interval = interval;
        this.#backupDir = backupDir;
    }

    start() {
        if (this.#isRunning) {
            return;
        }

        this.#isRunning = true;

        if (!fs.existsSync(this.#backupDir)) {
            fs.mkdirSync(this.#backupDir, { recursive: true });
        }

        this.#intervalId = setInterval(async () => {
            try {
                const data = await this.#getDataCallback();
                const timestamp = Date.now();
                const filename = `${timestamp}.backup.json`;
                const filepath = path.join(this.#backupDir, filename);

                fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
                this.emit('backup-completed', { filename, timestamp });
            } catch (error) {
                this.emit('backup-error', error);
            }
        }, this.#interval);
    }

    stop() {
        if (!this.#isRunning) {
            return;
        }

        if (this.#intervalId) {
            clearInterval(this.#intervalId);
            this.#intervalId = null;
        }

        this.#isRunning = false;
    }

    isRunning() {
        return this.#isRunning;
    }

    getStatus() {
        return this.#isRunning ? 'running' : 'stopped';
    }
}

module.exports = BackupService;

