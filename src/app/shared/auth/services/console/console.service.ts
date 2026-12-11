import { Injectable } from '@angular/core';

const _jsConsole = {
  log: console.log,
  warn: console.warn,
  error: console.error,
  info: console.info,
  table: console.table,
  debug: console.debug,
  group: console.group,
  groupEnd: console.groupEnd,
  time: console.time,
  timeEnd: console.timeEnd,
  trace: console.trace,
};

type LOG_LEVEL = 'log' | 'warn ' | 'error' | 'info' | 'debug';

@Injectable({ providedIn: 'root' })
export class BrowserConsoleService implements Partial<Console> {
  private levels: LOG_LEVEL[] = ['log', 'warn ', 'error', 'info', 'debug'];

  static disableNativeConsole() {
    console.log = (...args) => {};
    console.warn = (...args) => {};
    console.error = (...args) => {};
    console.info = (...args) => {};
    console.table = (...args) => {};
    console.debug = (...args) => {};
    console.group = (...args) => {};
    console.groupEnd = (...args) => {};
    console.time = (...args) => {};
    console.timeEnd = (...args) => {};
    console.trace = (...args) => {};
  }

  private canExecute(level: LOG_LEVEL) {
    return this.levels.includes(level);
  }

  setLevels(levels: LOG_LEVEL[]) {
    this.levels = levels;
  }

  log(...args: any[]) {
    if (this.canExecute('info')) _jsConsole.log(...args);
  }

  error(...args: any[]) {
    if (this.canExecute('error')) _jsConsole.error(...args);
  }

  warn(...args: any[]) {
    if (this.canExecute('debug')) _jsConsole.warn(...args);
  }

  info(...args: any[]) {
    if (this.canExecute('info')) _jsConsole.info(...args);
  }

  table(...args: any[]) {
    if (this.canExecute('debug')) _jsConsole.table(...args);
  }

  debug(...args: any[]) {
    if (this.canExecute('debug')) _jsConsole.debug(...args);
  }

  group(...args: any[]) {
    if (this.canExecute('debug')) _jsConsole.group(...args);
  }

  groupEnd() {
    if (this.canExecute('debug')) _jsConsole.groupEnd();
  }

  time(...args: any[]) {
    if (this.canExecute('debug')) _jsConsole.time(...args);
  }

  timeEnd(...args: any[]) {
    if (this.canExecute('debug')) _jsConsole.timeEnd(...args);
  }

  trace(...args: any[]) {
    if (this.canExecute('debug')) _jsConsole.trace(...args);
  }
}
