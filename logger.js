const fs = require('node:fs');
const path = require('node:path');

const LOG_FILE = path.join(__dirname, 'log.txt');
const MAX_SIZE = 100 * 1024 * 1024; // 100MB

/**
 * Logs a command execution to the log file.
 * @param {{ user: string, command: string, parameters: string, result: string }} info
 */
function logCommandExecution({ user, command, parameters, result }) {
  const date = new Date().toISOString();
  const line = `[INF] ${date} - ${user} - ${command} - ${parameters} - ${result}\n`;

  let fileSize = 0;
  try {
    const stat = fs.statSync(LOG_FILE);
    fileSize = stat.size;
  } catch (e) {
    // File doesn't exist yet, size is 0
  }

  // If adding this line would exceed MAX_SIZE, truncate the file
  if (fileSize + Buffer.byteLength(line, 'utf8') > MAX_SIZE) {
    try {
      fs.writeFileSync(LOG_FILE, '');
    } catch (e) {
      console.error('[ERROR] Could not truncate log file:', e.message);
    }
  }

  try {
    fs.appendFileSync(LOG_FILE, line);
  } catch (e) {
    console.error('[ERROR] Could not write to log file:', e.message);
  }
}

/**
 * Logs bot startup to the log file.
 */
function logBotStartup() {
  const date = new Date().toISOString();
  const line = `[INF] ${date} - SYSTEM - Bot started\n`;
  try {
    fs.appendFileSync(LOG_FILE, line);
  } catch (e) {
    console.error('[ERROR] Could not write bot startup to log file:', e.message);
  }
}

/**
 * Logs bot shutdown to the log file.
 */
function logBotShutdown() {
  const date = new Date().toISOString();
  const line = `[INF] ${date} - SYSTEM - Bot stopped\n`;
  try {
    fs.appendFileSync(LOG_FILE, line);
  } catch (e) {
    console.error('[ERROR] Could not write bot shutdown to log file:', e.message);
  }
}

module.exports = { logCommandExecution, logBotStartup, logBotShutdown };