import BuyMeCoffee from "./BuyMeCoffee";

const NEXT = "block rounded-lg border border-blue-600 dark:border-blue-400 px-4 py-2.5 text-center text-sm font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30";

/**
 * Confirms a download and offers what to do with the resume. The only place the site asks for support:
 * after it has been useful. Links open in a new tab, so the resume stays open here.
 */
export default function AfterDownload({ fileName, onClose }: { fileName: string; onClose: () => void }) {
  return (
    <section
      role="status"
      data-after-download
      className="print:hidden fixed inset-x-4 bottom-24 z-50 flex flex-col gap-3 rounded-xl border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 p-4 shadow-2xl sm:bottom-6 sm:left-auto sm:right-6 sm:w-96"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold text-gray-900 dark:text-white">Your resume is downloaded</p>
          <p className="break-words text-sm text-gray-700 dark:text-gray-300">Look for {fileName} in your downloads.</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 -mt-1 h-9 w-9 shrink-0 rounded-lg text-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800">×</button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <a href="/jobs/" target="_blank" rel="noopener" className={NEXT}>See fresher jobs</a>
        <a href="/ats-checker/" target="_blank" rel="noopener" className={NEXT}>Check it against a job</a>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-400">
        <span>SecureCV is free. If it helped, you can</span>
        <BuyMeCoffee />
      </div>
    </section>
  );
}
