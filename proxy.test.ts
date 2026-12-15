import { describe, expect, test } from "bun:test";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { i18n } from "./i18n.config";
import { config, proxy } from "./proxy";

const matches = (url: string) => unstable_doesMiddlewareMatch({ config, url });

describe("locale redirect proxy", () => {
  test("already localized pages bypass the proxy, including prefetches", () => {
    for (const locale of i18n.locales) {
      for (const suffix of ["", "/", "/resources", "/lab/about?_rsc=abc"]) {
        expect(matches(`/${locale}${suffix}`)).toBe(false);
      }
    }
  });

  test("unlocalized paths still match, including partial locale prefixes", () => {
    for (const path of ["/", "/about", "/energy", "/estudiantes"]) {
      expect(matches(path)).toBe(true);
    }
  });

  test("preserves the path and query when negotiating a locale", () => {
    const response = proxy(new NextRequest("https://baish.com.ar/about?ref=hub", {
      headers: { "accept-language": "es-AR,en" },
    }));
    expect(response.headers.get("location")).toBe("https://baish.com.ar/es/about?ref=hub");
  });

  test("assets and API routes bypass the proxy", () => {
    for (const path of ["/api/analytics/web-vitals", "/_next/image", "/images/logo.svg"]) {
      expect(matches(path)).toBe(false);
    }
  });
});
