
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

export default function Header() {
  const [open, setOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);

  useEffect(() => {
    document.documentElement.classList.toggle("overflow-hidden", open);

    if (open) {
      closeRef.current?.focus();
    } else if (opened.current) {
      toggleRef.current?.focus();
    }

    opened.current = open || opened.current;

    if (!open) return;

    const wide = window.matchMedia("(min-width: 64rem)");

    const onWide = () => {
      if (wide.matches) setOpen(false);
    };

    wide.addEventListener("change", onWide);

    return () => {
      wide.removeEventListener("change", onWide);
      document.documentElement.classList.remove("overflow-hidden");
    };
  }, [open]);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!open) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      return;
    }

    if (event.key === "Tab") {
      const items = Array.from(
        menuRef.current?.querySelectorAll<
          HTMLAnchorElement | HTMLButtonElement
        >("a[href], button") ?? []
      );

      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const dialog = open
    ? {
        role: "dialog" as const,
        "aria-modal": true,
        "aria-label": "Menu",
      }
    : {};

  const links = [
    "Product",
    "Features",
    "Pricing",
    "Customers",
    "Docs",
  ];

  const linkClass =
    "flex items-center font-medium transition-colors duration-150 " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 " +
    "focus-visible:outline-zinc-950 " +
    "max-lg:rounded-lg max-lg:px-3 max-lg:py-2.5 " +
    "max-lg:text-base max-lg:text-neutral-950 " +
    "max-lg:hover:bg-neutral-100 " +
    "lg:rounded-sm lg:text-sm lg:whitespace-nowrap " +
    "lg:text-neutral-600 lg:hover:text-neutral-950 " +
    "dark:focus-visible:outline-zinc-50 " +
    "dark:max-lg:text-neutral-50 " +
    "dark:max-lg:hover:bg-neutral-800 " +
    "dark:lg:text-neutral-400 dark:lg:hover:text-neutral-50";

  const Logo = () => (
    <span className="flex items-center gap-2">
      <span className="flex size-7 items-center justify-center rounded-lg bg-neutral-950 text-white dark:bg-neutral-50 dark:text-neutral-950">
        <svg
          className="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
          <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />
          <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />
        </svg>
      </span>

      <span className="text-[15px] font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">
        Lumora
      </span>
    </span>
  );

  return (
    <header className="relative border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <nav id="nav-simple" aria-label="Main" onKeyDown={onKeyDown}>
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 md:px-8">

          <a
            href="#"
            className="mr-6 flex shrink-0 items-center gap-2 rounded-md"
          >
            <Logo />
          </a>

          <div
            ref={menuRef}
            id="nav-simple-menu"
            data-open={open ? "" : undefined}
            {...dialog}
            className="max-lg:fixed max-lg:inset-y-0 max-lg:right-0 max-lg:z-50 max-lg:hidden max-lg:w-full max-lg:max-w-sm max-lg:flex-col max-lg:overflow-y-auto max-lg:bg-white max-lg:shadow-2xl max-lg:ring-1 max-lg:ring-neutral-950/10 max-lg:data-open:flex lg:flex lg:min-w-0 lg:flex-1 lg:items-center dark:max-lg:bg-neutral-900 dark:max-lg:ring-neutral-800"
          >
            <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-neutral-200 px-4 lg:hidden dark:border-neutral-800">
              <Logo />

              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="inline-flex size-9 items-center justify-center rounded-lg text-neutral-950 hover:bg-neutral-100 dark:text-neutral-50 dark:hover:bg-neutral-800"
              >
                <svg
                  className="size-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <ul className="flex flex-col gap-1 p-4 lg:flex-row lg:items-center lg:gap-7 lg:p-0">
              {links.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    aria-current={link === "Pricing" ? "page" : undefined}
                    className={linkClass}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>

            <div className="max-lg:mt-auto max-lg:grid max-lg:gap-2 max-lg:border-t max-lg:border-neutral-200 max-lg:p-4 lg:ml-auto lg:flex lg:items-center lg:gap-2 dark:max-lg:border-neutral-800">
              <a
                href="#"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-950 hover:bg-neutral-50 lg:h-9 lg:border-0 lg:px-3.5 lg:hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800"
              >
                Sign in
              </a>
            </div>
          </div>

          <a
            href="#"
            className="ml-auto inline-flex h-9 items-center justify-center rounded-lg bg-zinc-950 px-3.5 text-sm font-medium text-white hover:bg-zinc-800 max-lg:ml-auto dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 lg:ml-0"
          >
            Start free trial
          </a>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="nav-simple-menu"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-950 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 lg:hidden dark:text-neutral-50 dark:hover:bg-neutral-800"
          >
            <svg
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 5h16" />
              <path d="M4 12h16" />
              <path d="M4 19h16" />
            </svg>
          </button>
        </div>

        <div
          hidden={!open}
          onClick={() => setOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-neutral-950/40 backdrop-blur-xs lg:hidden"
        />
      </nav>
    </header>
  );
}
