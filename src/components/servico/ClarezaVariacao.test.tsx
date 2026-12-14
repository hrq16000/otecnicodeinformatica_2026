// @vitest-environment jsdom
import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { copyVariacao } from "@/lib/experimentos4b";
import { ClarezaVariacao } from "./ClarezaVariacao";

const mocks = vi.hoisted(() => ({ getSessionId: vi.fn(), track: vi.fn(), setActiveVariant: vi.fn() }));
vi.mock("@/lib/funnelSubmission", () => ({ getSessionId: mocks.getSessionId }));
vi.mock("@/lib/funnelAnalytics", () => ({ track: mocks.track, setActiveVariant: mocks.setActiveVariant }));

it("hydrates the SSR service copy before assigning and tracking the real session variant", async () => {
  const path = "/servicos/conserto-tv";
  const server = copyVariacao(path, "server")!;
  const session = Array.from({ length: 30 }, (_, i) => `qa-session-${i}`)
    .find(id => copyVariacao(path, id)!.id !== server.id)!;
  const actual = copyVariacao(path, session)!;
  mocks.getSessionId.mockReturnValue(session);
  const element = <ClarezaVariacao path={path} />;
  const host = document.createElement("div");
  host.innerHTML = renderToString(element);
  document.body.appendChild(host);
  expect(mocks.getSessionId).not.toHaveBeenCalled();
  expect(host.textContent).toBe(server.id === "controle" ? "" : server.resumoHero);
  const recover = vi.fn();
  let root: ReturnType<typeof hydrateRoot>;
  await act(async () => { root = hydrateRoot(host, element, { onRecoverableError: recover }); });
  expect(recover).not.toHaveBeenCalled();
  expect(host.textContent).toBe(actual.id === "controle" ? "" : actual.resumoHero);
  expect(mocks.track).toHaveBeenCalledTimes(1);
  expect(mocks.track).toHaveBeenCalledWith("experiment_view", expect.objectContaining({ variant: actual.id }));
  await act(async () => { root!.unmount(); });
  host.remove();
});
