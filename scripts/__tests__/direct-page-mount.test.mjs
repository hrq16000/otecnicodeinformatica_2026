import { describe, expect, it } from "vitest";
import { directPageMountIdentity } from "../lib/direct-page-mount.mjs";

const modulePath = "@/pages/Service";
const moduleSource =
  "const Service = ({ slug }) => { const data = SERVICES[slug]; return data; };";
const call = (element, route, implementation = moduleSource) =>
  directPageMountIdentity({
    source: `import Service from "${modulePath}"; function Route(){ return ${element}; }`,
    moduleSource: implementation,
    modulePath,
    route,
  });

describe("direct data-driven route identity", () => {
  it("distinct canonical literal slugs preserve split routes", () => {
    expect(call('<Service slug="a" />', "/servicos/a").identity).not.toBe(
      call('<Service slug="b" />', "/servicos/b").identity,
    );
  });
  it("duplicate slug retains same identity and mismatched canonical route fails", () => {
    expect(call('<Service slug="a" />', "/servicos/a").identity).toBe(
      call('<Service slug="a" />', "/a").identity,
    );
    expect(call('<Service slug="a" />', "/servicos/b").mismatch).toBe("a");
  });
  it("never assumes different output for dynamic or unrelated props", () => {
    expect(call("<Service slug={value} />", "/servicos/a").identity).toBe(
      modulePath,
    );
    expect(
      call('<Service slug="a" />', "/servicos/a", "return 'fixed';").identity,
    ).toBe(modulePath);
    expect(
      call('<Service slug="a" {...props} />', "/servicos/a").identity,
    ).toBe(modulePath);
  });
});
