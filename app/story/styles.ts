export const focusRing = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500';
export const muted = 'text-[#45566E] dark:text-gray-400';
export const rule = 'border-[#C9D5E4] dark:border-gray-700';
export const link = 'font-semibold text-[#17457F] underline underline-offset-2 hover:text-[#A52E1B] dark:text-blue-300 dark:hover:text-blue-200';
export const heading = 'font-serif font-bold';
export const primaryButton = `min-h-[44px] rounded-md border-2 border-[#123A6D] bg-[#123A6D] px-5 font-semibold text-white disabled:opacity-40 dark:border-blue-300 dark:bg-blue-300 dark:text-gray-900 ${focusRing}`;
export const secondaryButton = `min-h-[44px] rounded-md border-2 border-[#123A6D] bg-white px-4 font-semibold text-[#123A6D] disabled:opacity-40 dark:border-blue-300 dark:bg-transparent dark:text-blue-200 ${focusRing}`;
export const chip = (on: boolean) => `min-h-[44px] flex-none rounded-full border-2 px-4 font-semibold ${focusRing} ${on
  ? 'border-[#123A6D] bg-[#123A6D] text-white dark:border-blue-300 dark:bg-blue-300 dark:text-gray-900'
  : 'border-[#8FA5C2] bg-white text-[#14243B] dark:border-gray-500 dark:bg-transparent dark:text-gray-100'}`;
