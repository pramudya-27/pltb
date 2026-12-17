import * as React from 'react';

export function useClock(intervalMs = 1000): Date {
  const [now, setNow] = React.useState<Date>(() => new Date());

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);

  return now;
}
