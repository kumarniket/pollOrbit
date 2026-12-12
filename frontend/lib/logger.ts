type LogContext = Record<string, string | number | boolean | undefined>;

function errorDetails(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  return error === undefined ? undefined : { message: String(error) };
}

export const logger = {
  error(message: string, error?: unknown, context: LogContext = {}) {
    console.error(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'ERROR',
      message,
      ...context,
      error: errorDetails(error),
    }));
  },
};
