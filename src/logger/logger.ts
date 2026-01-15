import os from 'os';
import util from 'util';

const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';
const FG_GRAY = '\x1b[90m';
const FG_YELLOW = '\x1b[33m';
const FG_MAGIC = '\x1b[94m';
const FG_RED = '\x1b[31m';

export class Logger {
  private static instance: Logger | null = null;
  private isVerboseModeEnabled = false;
  private isQuietModeEnabled = false;

  private constructor(verbose = false, quiet = false) {
    this.isVerboseModeEnabled = verbose;
    this.isQuietModeEnabled = quiet;
  }

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  public log(...args: any[]): void {
    this.print('', 'INFO', ...args);
  }

  public warn(...args: any[]): void {
    this.print(FG_YELLOW, 'WARN', ...args);
  }

  public custom(name: string, ...args: any[]): void {
    this.print(FG_MAGIC, name, ...args);
  }

  public error(...args: any[]): void {
    this.print(FG_RED, 'ERROR', ...args);
  }

  private print(color: string, severity: string, ...data: any[]): void {
    if (this.isQuietModeEnabled) {
      return;
    }

    const timestamp = new Date().toISOString();

    const formattedPayload = data
      .map((item) => {
        if (typeof item === 'string') {
          return item;
        }
        return util.inspect(item, { colors: true, depth: null, maxArrayLength: 100 });
      })
      .join(' ');

    if (this.isVerboseModeEnabled) {
      const platform = os.platform();
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const cpus = os.cpus();
      const cpuModel = Array.isArray(cpus) && cpus.length > 0 ? cpus[0].model : 'unknown';
      const sysInfo = `platform=${platform}, totalMem=${totalMem}, freeMem=${freeMem}, cpu="${cpuModel}"`;

      console.log(
        `${FG_GRAY}[${timestamp}]${RESET} ${BOLD}${color}[${severity}] ${formattedPayload} ${DIM}\n(${sysInfo})${RESET}`
      );
      return;
    }

    console.log(`${FG_GRAY}[${timestamp}]${RESET} ${BOLD}${color}[${severity}] ${formattedPayload}${RESET}`);
  }

  public setVerboseModeEnabled(enabled: boolean): void {
    this.isVerboseModeEnabled = Boolean(enabled);
  }

  public setQuietModeEnabled(enabled: boolean): void {
    this.isQuietModeEnabled = Boolean(enabled);
  }
}

