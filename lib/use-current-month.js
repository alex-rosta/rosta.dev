import { useEffect, useState } from 'react';

const [buildYear, buildMonth] = process.env.NEXT_PUBLIC_BUILD_MONTH.split('-').map(Number);

// Returns { year, month } with month 0-based, like Date#getMonth.
// The first render uses the month the site was built in, which is what the prerendered
// HTML contains, so hydration matches. The visitor's clock takes over after mount.
export function useCurrentMonth() {
  const [current, setCurrent] = useState({ year: buildYear, month: buildMonth - 1 });

  useEffect(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    setCurrent((prev) =>
      prev.year === year && prev.month === month ? prev : { year, month }
    );
  }, []);

  return current;
}
