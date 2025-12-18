import * as fs from 'fs';
import * as path from 'path';
import { EventEmitter } from 'events';

export interface BackupEventData {
  filename: string;
  timestamp: number;
}

export class BackupService extends EventEmitter {
  private getDataCallback: () => Promise<any>;
  private interval: number;
  private backupDir: string;
  private intervalId: NodeJS.Timeout | null = null;
  private running = false;

  constructor(getDataCallback: () => Promise<any>, interval: number, backupDir: string) {
    super();
    this.getDataCallback = getDataCallback;
    this.interval = interval;
    this.backupDir = backupDir;
  }

  public start(): void {
    if (this.running) {
      return;
    }

    this.running = true;

    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }

    this.intervalId = setInterval(async () => {
      try {
        const data = await this.getDataCallback();
        const timestamp = Date.now();
        const filename = `${timestamp}.backup.json`;
        const filepath = path.join(this.backupDir, filename);

        fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
        this.emit('backup-completed', { filename, timestamp });
      } catch (error) {
        this.emit('backup-error', error);
      }
    }, this.interval);
  }

  public stop(): void {
    if (!this.running) {
      return;
    }

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    this.running = false;
  }

  public isRunning(): boolean {
    return this.running;
  }

  public getStatus(): string {
    return this.running ? 'running' : 'stopped';
  }
}

