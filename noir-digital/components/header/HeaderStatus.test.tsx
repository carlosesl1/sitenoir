import { act, cleanup, render } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { HeaderStatus } from "./HeaderStatus";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const readClockLine = (container: HTMLElement) =>
  container.querySelector("div[aria-hidden] > span")?.textContent;

it("opens with the current time, never with the time of the export", async () => {
  vi.useFakeTimers({ now: new Date("2026-12-27T02:33:00.000Z"), toFake: ["Date"] });
  const container = document.createElement("div");
  container.innerHTML = renderToString(<HeaderStatus />);
  document.body.append(container);
  const exportedLine = readClockLine(container);

  vi.setSystemTime(new Date("2026-12-27T18:04:00.000Z"));
  const onRecoverableError = vi.fn();
  const root = await act(async () =>
    hydrateRoot(container, <HeaderStatus />, { onRecoverableError }),
  );
  expect(readClockLine(container)).toBe("GMT-3 BR 15:04");
  expect(exportedLine).toBe("");
  expect(onRecoverableError).not.toHaveBeenCalled();
  await act(async () => root.unmount());
  container.remove();
});

it("turns the minute on time while the page stays open", () => {
  vi.useFakeTimers({
    now: new Date("2026-12-27T18:04:59.000Z"),
    toFake: ["Date", "setInterval", "clearInterval"],
  });
  const { container } = render(<HeaderStatus />);
  expect(readClockLine(container)).toBe("GMT-3 BR 15:04");
  act(() => vi.advanceTimersByTime(1_000));
  expect(readClockLine(container)).toBe("GMT-3 BR 15:05");
});

it("hides over a footer taller than the viewport, then returns when it leaves", () => {
  let notify: IntersectionObserverCallback = () => undefined;
  const disconnect = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        notify = callback;
      }
      observe = vi.fn();
      disconnect = disconnect;
    },
  );
  const view = render(
    <>
      <section id="contact" />
      <HeaderStatus />
    </>,
  );
  const status = view.container.querySelector("div[aria-hidden]");
  const update = (isIntersecting: boolean) => {
    act(() =>
      notify(
        [
          {
            isIntersecting,
            intersectionRatio: isIntersecting ? 0.2 : 0,
          } as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      ),
    );
  };
  expect(status).toHaveAttribute("aria-hidden", "false");
  update(true);
  expect(status).toHaveAttribute("aria-hidden", "true");
  update(false);
  expect(status).toHaveAttribute("aria-hidden", "false");
  view.unmount();
  expect(disconnect).toHaveBeenCalledOnce();
});
