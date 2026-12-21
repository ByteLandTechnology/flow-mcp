// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Passive record of the page requests that an operation watch needs.
//
// The runtime wraps `XMLHttpRequest` and `fetch` one time for each document. The wrappers
// do not change a request or a response. They give a copy of the response text to the
// active listener. A newer runtime package replaces the listener and keeps the wrappers.
// A `PerformanceObserver` reports the URLs of beacons and image pings, which the wrappers
// cannot see.

/** One response or resource load that the page made. */
export interface NetworkRecord {
  /** Request URL. */
  url: string;
  /** HTTP method in uppercase letters, or `GET` for a resource load. */
  method: string;
  /** HTTP status, or 0 when the page did not get a status. */
  status: number;
  /** Response text when the listener asked for it, or null. */
  body: string | null;
  /** Time of the record from `performance.now()`. */
  at: number;
}

/** Listener that a runtime package gives to the wrappers. */
interface NetworkListener {
  /** Returns true when the wrappers must read the response text of `url`. */
  wants: (url: string, method: string) => boolean;
  /** Receives one record. */
  record: (rec: NetworkRecord) => void;
}

/** Shared hub that stays on the window when a runtime package changes. */
interface NetworkHub {
  /** True after the request wrappers are in place. */
  wrapped: boolean;
  /** True after the resource observer is in place. */
  observed: boolean;
  /** Listener of the newest runtime, or null. */
  listener: NetworkListener | null;
}

/** Window property that holds the hub. */
const HUB_KEY = "__flowMcpNetwork";

/** Most characters of a response text that a record keeps. */
const BODY_LIMIT = 262144;

/** Method and URL of each open `XMLHttpRequest`. */
const xhrRequests = new WeakMap<XMLHttpRequest, { method: string; url: string }>();

/** Returns the hub, and makes it when it does not exist. */
function hub(): NetworkHub {
  const holder = window as unknown as Record<string, NetworkHub | undefined>;
  let value = holder[HUB_KEY];
  if (!value) {
    value = { wrapped: false, observed: false, listener: null };
    Object.defineProperty(window, HUB_KEY, { value, configurable: true });
  }
  return value;
}

/** Gives one record to the listener. Errors of the listener never reach the page. */
function emit(rec: NetworkRecord): void {
  try {
    hub().listener?.record(rec);
  } catch {
    // The page must not see errors of the runtime.
  }
}

/** Returns true when the listener wants the response text of the request. */
function wanted(url: string, method: string): boolean {
  try {
    return Boolean(hub().listener?.wants(url, method));
  } catch {
    return false;
  }
}

/** Returns the absolute URL of a request target. */
function absoluteUrl(target: string | URL | Request): string {
  try {
    if (target instanceof Request) return target.url;
    return new URL(String(target), location.href).href;
  } catch {
    return String(target);
  }
}

/** Wraps `XMLHttpRequest.prototype.open` and `send` one time. */
function wrapXhr(): void {
  const proto = XMLHttpRequest.prototype;
  const open = proto.open;
  const send = proto.send;
  proto.open = function (this: XMLHttpRequest, ...args: unknown[]) {
    try {
      xhrRequests.set(this, {
        method: String(args[0] ?? "GET").toUpperCase(),
        url: absoluteUrl(args[1] as string),
      });
    } catch {
      // Keep the request unchanged.
    }
    return (open as (...a: unknown[]) => void).apply(this, args);
  } as typeof proto.open;
  proto.send = function (this: XMLHttpRequest, ...args: unknown[]) {
    try {
      const req = xhrRequests.get(this);
      if (req) {
        // The check runs at the end, so a watch that starts after the send still sees it.
        this.addEventListener("loadend", () => {
          if (!wanted(req.url, req.method)) return;
          let body: string | null = null;
          try {
            if (this.responseType === "" || this.responseType === "text") {
              body = this.responseText.slice(0, BODY_LIMIT);
            }
          } catch {
            body = null;
          }
          emit({ ...req, status: this.status, body, at: performance.now() });
        });
      }
    } catch {
      // Keep the request unchanged.
    }
    return (send as (...a: unknown[]) => void).apply(this, args);
  } as typeof proto.send;
}

/** Wraps `window.fetch` one time. */
function wrapFetch(): void {
  const original = window.fetch;
  if (typeof original !== "function") return;
  window.fetch = function (input: string | URL | Request, init?: RequestInit) {
    const result = original.call(window, input, init);
    try {
      const url = absoluteUrl(input);
      const method = String(
        init?.method ?? (input instanceof Request ? input.method : "GET"),
      ).toUpperCase();
      result.then(
        (res) => {
          if (!wanted(url, method)) return;
          res
            .clone()
            .text()
            .then(
              (text) =>
                emit({
                  url,
                  method,
                  status: res.status,
                  body: text.slice(0, BODY_LIMIT),
                  at: performance.now(),
                }),
              () => emit({ url, method, status: res.status, body: null, at: performance.now() }),
            );
        },
        () => {
          if (wanted(url, method)) emit({ url, method, status: 0, body: null, at: performance.now() });
        },
      );
    } catch {
      // Keep the request unchanged.
    }
    return result;
  } as typeof window.fetch;
}

/** Reports resource loads (beacons, image pings) by URL only. */
function observeResources(): boolean {
  if (typeof PerformanceObserver !== "function") return false;
  try {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const timing = entry as PerformanceResourceTiming;
        if (timing.initiatorType === "xmlhttprequest" || timing.initiatorType === "fetch") {
          continue;
        }
        if (!wanted(timing.name, "GET")) continue;
        const status = (timing as { responseStatus?: number }).responseStatus ?? 0;
        emit({ url: timing.name, method: "GET", status, body: null, at: performance.now() });
      }
    });
    observer.observe({ type: "resource", buffered: false });
    return true;
  } catch {
    return false;
  }
}

/** Puts the wrappers in place one time for each document and sets the active listener. */
export function setNetworkListener(listener: NetworkListener | null): void {
  const value = hub();
  value.listener = listener;
  if (!value.wrapped) {
    value.wrapped = true;
    try {
      wrapXhr();
      wrapFetch();
    } catch {
      // The watch then works without network records.
    }
  }
  if (!value.observed) value.observed = observeResources();
}

/** Returns true when the request wrappers are in place. */
export function networkWatchReady(): boolean {
  return hub().wrapped;
}
