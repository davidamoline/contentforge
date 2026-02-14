export interface Logger {
  info(msg: string): void;
  success(msg: string): void;
  warn(msg: string): void;
  error(msg: string): void;
  step(current: number, total: number, msg: string): void;
  header(msg: string): void;
}

export interface LogEvent {
  type: 'info' | 'success' | 'warn' | 'error' | 'step' | 'header';
  message: string;
  current?: number;
  total?: number;
  timestamp: number;
}

export class ConsoleLogger implements Logger {
  info(msg: string): void {
    console.log(`i ${msg}`);
  }
  success(msg: string): void {
    console.log(`✓ ${msg}`);
  }
  warn(msg: string): void {
    console.log(`! ${msg}`);
  }
  error(msg: string): void {
    console.error(`✗ ${msg}`);
  }
  step(current: number, total: number, msg: string): void {
    console.log(`[${current}/${total}] ${msg}`);
  }
  header(msg: string): void {
    console.log(`\n${msg}`);
    console.log('─'.repeat(msg.length));
  }
}

export class EventLogger implements Logger {
  public events: LogEvent[] = [];
  private onEvent?: (event: LogEvent) => void;

  constructor(onEvent?: (event: LogEvent) => void) {
    this.onEvent = onEvent;
  }

  private emit(event: LogEvent): void {
    this.events.push(event);
    this.onEvent?.(event);
  }

  info(msg: string): void {
    this.emit({ type: 'info', message: msg, timestamp: Date.now() });
  }
  success(msg: string): void {
    this.emit({ type: 'success', message: msg, timestamp: Date.now() });
  }
  warn(msg: string): void {
    this.emit({ type: 'warn', message: msg, timestamp: Date.now() });
  }
  error(msg: string): void {
    this.emit({ type: 'error', message: msg, timestamp: Date.now() });
  }
  step(current: number, total: number, msg: string): void {
    this.emit({ type: 'step', message: msg, current, total, timestamp: Date.now() });
  }
  header(msg: string): void {
    this.emit({ type: 'header', message: msg, timestamp: Date.now() });
  }
}
