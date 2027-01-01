import path from 'path';
import { ChildProcess, spawn } from 'child_process';
import { dialog } from 'electron';
import log from 'electron-log';
import kill from 'tree-kill';

let child: ChildProcess | null = null;

const showBackendError = (message: string, detail: string) => {
  log.error(`${message} ${detail}`);
  dialog
    .showMessageBox({
      type: 'error',
      title: 'S.T.O.K.E. backend problem',
      message,
      detail: `${detail}\n\nLog file: ${log.transports.file.getFile().path}`,
    })
    .catch(log.error);
};

export const startBackend = () => {
  const jar = path.join(process.resourcesPath, 'backend/stoke_backend.jar');
  const appProps = path.join(
    process.resourcesPath,
    'backend/application.properties',
  );

  log.info(`Launching server with jar=${jar}, properties=${appProps}...`);

  const backend = spawn('java', [
    '-jar',
    jar,
    `--spring.config.location=${appProps}`,
  ]);
  child = backend;

  // the output has to be read, or the backend stalls once the pipe fills up
  backend.stdout.on('data', (data) => log.info(`[backend] ${data}`));
  backend.stderr.on('data', (data) => log.error(`[backend] ${data}`));

  backend.on('spawn', () => log.info(`Server PID: ${backend.pid}`));

  backend.on('error', (err: Error & { code?: string }) => {
    if (child !== backend) return;
    child = null;

    if (err.code === 'ENOENT') {
      showBackendError(
        "Java wasn't found, so no race data can be loaded.",
        'Install Java 17 or newer, then restart S.T.O.K.E.',
      );
    } else {
      showBackendError("The backend couldn't be started.", err.message);
    }
  });

  backend.on('exit', (code) => {
    // stopBackend clears child first, so this only reports unexpected exits
    if (child !== backend) return;
    child = null;

    showBackendError(
      `The backend stopped unexpectedly (exit code ${code}).`,
      [
        'Check these, then restart S.T.O.K.E.:',
        '- SQL Server is running',
        '- The database settings in application.properties are correct',
        '- stoke_backend.jar is in the backend folder',
        '- No other copy of S.T.O.K.E. is running',
        '- Java is version 17 or newer',
      ].join('\n'),
    );
  });
};

export const stopBackend = () => {
  const pid = child?.pid;
  child = null;

  if (pid) kill(pid);
};
