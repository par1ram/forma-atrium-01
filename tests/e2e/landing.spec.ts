import { expect, test, type Page } from "@playwright/test";

function createE2EClientKey() {
  return `e2e-${crypto.randomUUID()}`;
}

async function isolateLeadRateLimit(page: Page) {
  const clientKey = createE2EClientKey();

  await page.route("**/api/leads", async (route) => {
    await route.continue({
      headers: {
        ...route.request().headers(),
        "x-forwarded-for": clientKey,
      },
    });
  });
}

function createEmptyGlb() {
  const json = Buffer.from(
    JSON.stringify({
      asset: { version: "2.0" },
      scene: 0,
      scenes: [{ nodes: [] }],
    }),
  );
  const jsonLength = Math.ceil(json.length / 4) * 4;
  const glb = Buffer.alloc(20 + jsonLength, 0x20);

  glb.writeUInt32LE(0x46546c67, 0);
  glb.writeUInt32LE(2, 4);
  glb.writeUInt32LE(glb.length, 8);
  glb.writeUInt32LE(jsonLength, 12);
  glb.writeUInt32LE(0x4e4f534a, 16);
  json.copy(glb, 20);

  return glb;
}

const emptyGlb = createEmptyGlb();

async function mockUltraModel(page: Page, delayMs = 0) {
  await page.route("**/atrium-01-ultra-a5300a60.glb", async (route) => {
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    await route.fulfill({
      body: emptyGlb,
      contentType: "model/gltf-binary",
      status: 200,
    });
  });
}

test("renders the semantic landing shell", async ({ page }) => {
  await page.goto("/ru?experience=fallback");

  await expect(
    page.getByRole("heading", { level: 1, name: "ATRIUM 01" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Войти в проект" }),
  ).toHaveAttribute("href", "#project");
  await expect(page.getByRole("main")).toHaveAttribute("id", "main-content");
});

test("skip link moves focus to the main content", async ({ page }) => {
  await page.goto("/ru?experience=fallback");
  await expect(
    page.getByRole("heading", { level: 1, name: "ATRIUM 01" }),
  ).toBeVisible();

  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "К содержанию" });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

test("renders four native-scroll story chapters", async ({ page }) => {
  await page.goto("/ru?experience=fallback");

  await expect(page.locator("[data-story-chapter]")).toHaveCount(4);
  await expect(
    page.getByRole("heading", {
      level: 2,
      name: "Камень, стекло и дерево меняются вместе со светом.",
    }),
  ).toBeAttached();
});

test("marks every screen boundary and keeps root overscroll dark", async ({
  page,
}) => {
  await page.goto("/ru?experience=fallback");

  const visualContract = await page.evaluate(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(".screen-section"),
    );
    const readDivider = (element: Element) => {
      const line = getComputedStyle(element, "::before");

      return {
        backgroundImage: line.backgroundImage,
        content: line.content,
        height: line.height,
      };
    };
    const footer = document.querySelector(".site-footer");

    return {
      bodyBackground: getComputedStyle(document.body).backgroundColor,
      bodyOverscroll:
        getComputedStyle(document.body).overscrollBehaviorY,
      footerDivider: footer ? readDivider(footer) : null,
      htmlBackground: getComputedStyle(
        document.documentElement,
      ).backgroundColor,
      htmlOverscroll:
        getComputedStyle(document.documentElement).overscrollBehaviorY,
      sectionDividers: sections.slice(1).map(readDivider),
      sectionIds: sections.map((section) => section.id),
    };
  });

  expect(visualContract.sectionIds).toEqual([
    "top",
    "project",
    "detail",
    "personalize",
    "configurator",
    "estimate",
    "approach",
    "lead",
  ]);
  expect(visualContract.sectionDividers).toHaveLength(7);
  for (const divider of visualContract.sectionDividers) {
    expect(divider.content).not.toBe("none");
    expect(divider.height).toBe("1px");
    expect(divider.backgroundImage).toContain("linear-gradient");
  }
  expect(visualContract.footerDivider?.height).toBe("1px");
  expect(visualContract.bodyBackground).toBe("rgb(3, 3, 3)");
  expect(visualContract.htmlBackground).toBe("rgb(3, 3, 3)");
  expect(visualContract.bodyOverscroll).toBe("none");
  expect(visualContract.htmlOverscroll).toBe("none");
});

test("aligns consent and contains configurator blur", async ({ page }) => {
  await page.goto("/ru?experience=fallback#lead");

  const consentOffset = await page
    .locator('input[name="consent"]')
    .evaluate((input) => {
      const text = input.nextElementSibling;

      if (!text) {
        return Number.POSITIVE_INFINITY;
      }

      return Math.abs(
        input.getBoundingClientRect().top -
          text.getBoundingClientRect().top,
      );
    });

  expect(consentOffset).toBeLessThanOrEqual(1);

  await page.goto("/ru?experience=fallback#configurator");
  const blurContract = await page.evaluate(() => ({
    cards: Array.from(
      document.querySelectorAll<HTMLElement>(".configurator-card"),
    ).map((card) => getComputedStyle(card).backdropFilter),
    options: Array.from(
      document.querySelectorAll<HTMLElement>(".configurator-option"),
    ).map((option) => ({
      backdropFilter: getComputedStyle(option).backdropFilter,
      overflow: getComputedStyle(option).overflow,
    })),
  }));

  expect(blurContract.cards).toHaveLength(3);
  expect(blurContract.cards).toEqual(["none", "none", "none"]);
  expect(blurContract.options).toHaveLength(9);
  for (const option of blurContract.options) {
    expect(option.backdropFilter).toContain("blur(16px)");
    expect(option.overflow).toBe("hidden");
  }
});

test("hotspot dialog closes with Escape and restores focus", async ({
  page,
}) => {
  await page.goto("/ru?experience=fallback#detail");

  const trigger = page.getByRole("button", {
    name: "Открыть: Фасадный материал",
  });
  await trigger.click();
  await expect(
    page.getByRole("dialog", { name: "Фасадный материал" }),
  ).toBeVisible();

  await page.keyboard.press("Escape");

  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("hotspot configuration CTA closes the dialog before navigation", async ({
  page,
}) => {
  await page.goto("/ru?experience=fallback#detail");
  await expect(page.getByTestId("experience-layer")).toHaveAttribute(
    "data-experience-mode",
    "fallback",
  );
  await page
    .getByRole("button", { name: "Открыть: Фасадный материал" })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Фасадный материал" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Настроить" }).click();

  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/#configurator$/);
});

test("anchor navigation moves through intermediate scroll positions", async ({
  page,
}) => {
  await page.goto("/ru?experience=fallback");
  await expect(page.locator("#project")).toBeAttached();
  const startTop = await page.evaluate(() => {
    const browserWindow = window as Window & {
      __anchorScrollSamples?: number[];
    };

    browserWindow.__anchorScrollSamples = [];
    window.addEventListener("scroll", () => {
      browserWindow.__anchorScrollSamples?.push(window.scrollY);
    });

    return window.scrollY;
  });

  await page.getByRole("link", { name: "Войти в проект" }).click();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const target = document.getElementById("project");
        return target
          ? Math.abs(target.getBoundingClientRect().top)
          : Number.POSITIVE_INFINITY;
      }),
    )
    .toBeLessThan(2);

  const samples = await page.evaluate(
    () =>
      (window as Window & { __anchorScrollSamples?: number[] })
        .__anchorScrollSamples ?? [],
  );
  const finalTop = await page.evaluate(() => window.scrollY);
  const lowerBound = Math.min(startTop, finalTop);
  const upperBound = Math.max(startTop, finalTop);

  const hasIntermediate = samples.some(
    (position) =>
      position > lowerBound + 1 && position < upperBound - 20,
  );

  expect(
    hasIntermediate,
    `Expected an intermediate scroll position: ${JSON.stringify({ samples, startTop, finalTop })}`,
  ).toBe(true);
});

test("3D starts automatically without an enable control", async ({
  page,
}) => {
  await mockUltraModel(page);
  await page.goto("/ru?experience=high");

  await expect(
    page.getByRole("button", { name: "Включить 3D" }),
  ).toHaveCount(0);
  await expect(page.getByTestId("experience-layer")).toHaveAttribute(
    "data-experience-mode",
    "high",
  );
});

test("configuration updates the URL and estimate", async ({ page }) => {
  await page.goto("/ru?experience=fallback#configurator");
  await expect(page.getByTestId("experience-layer")).toHaveAttribute(
    "data-experience-mode",
    "fallback",
  );

  await page
    .getByRole("radio", { name: "Графитовый металл" })
    .check();
  await page.getByRole("radio", { name: "Индивидуальный" }).check();

  await expect(page).toHaveURL(/facade=graphite-metal/);
  await expect(page).toHaveURL(/package=signature/);
  await expect(
    page.getByText("A01-GM-STA-SIG", { exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Сбросить настройки" }).click();

  await expect(page).toHaveURL(/facade=light-limestone/);
  await expect(page).toHaveURL(/package=comfort/);
  await expect(
    page.getByText("A01-LL-STA-COM", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("radio", { name: "Светлый известняк" }),
  ).toBeChecked();
});

test("configuration restores from URL and normalizes invalid pairs", async ({
  page,
}) => {
  await page.goto(
    "/ru?experience=fallback&facade=charred-timber&glazing=panoramic&package=shell#configurator",
  );

  await expect(
    page.getByRole("radio", { name: "Обожжённое дерево" }),
  ).toBeChecked();
  await expect(
    page.getByRole("radio", { name: "Стандарт" }),
  ).toBeChecked();
  await expect(
    page.locator('input[name="package"][value="shell"]'),
  ).toBeChecked();
  await expect(page).toHaveURL(/glazing=standard/);
});

test("lead form validates fields and submits the current estimate", async ({
  page,
}) => {
  test.setTimeout(45_000);
  await isolateLeadRateLimit(page);
  await page.goto("/ru?experience=fallback#lead");
  await expect(page.getByTestId("experience-layer")).toHaveAttribute(
    "data-experience-mode",
    "fallback",
  );

  const name = page.getByLabel("Имя");
  const email = page.locator('input[name="email"]');
  await name.fill("А");
  await email.fill("not-an-email");
  await page.getByRole("button", { name: "Отправить проект" }).click();

  await expect(name).toBeFocused();
  await expect(
    page.getByText("Укажите имя — минимум 2 символа."),
  ).toBeVisible();

  await name.fill("Анна");
  await email.fill("client@example.com");
  await page.locator('input[name="consent"]').check();
  const leadResponse = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/leads") &&
      response.request().method() === "POST",
    { timeout: 20_000 },
  );
  await page.getByRole("button", { name: "Отправить проект" }).click();
  expect((await leadResponse).status()).toBe(201);

  await expect(page.getByText("Заявка принята")).toBeVisible({
    timeout: 10_000,
  });
  await expect(
    page.getByText(/Конфигурация: A01-LL-STA-COM/),
  ).toBeVisible();
});

test("lead endpoint is idempotent", async ({ request }, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-chromium",
    "Server contract is viewport-independent.",
  );

  const payload = {
    attribution: { landingSource: "atrium-01-e2e" },
    clientEstimateId: "untrusted-client-value",
    configuration: {
      facade: "graphite-metal",
      glazing: "standard",
      package: "signature",
    },
    contact: {
      consent: true,
      consentedAt: "2026-06-22T12:00:00.000Z",
      contactPreference: "email",
      email: "client@example.com",
      name: "Анна",
    },
    context: {
      anonymousSessionId: "b3f2d7a6-93bb-4c64-887a-2cd6c41e1690",
      fallback: true,
      qualityTier: "fallback",
    },
    idempotencyKey: crypto.randomUUID(),
    website: "",
  };
  const clientKey = createE2EClientKey();
  const headers = { "x-forwarded-for": clientKey };
  const [first, second] = await Promise.all([
    request.post("/api/leads", {
      data: payload,
      headers,
    }),
    request.post("/api/leads", {
      data: payload,
      headers,
    }),
  ]);
  const firstBody = await first.json();
  const secondBody = await second.json();

  expect([first.status(), second.status()].sort()).toEqual([200, 201]);
  expect(secondBody).toEqual(firstBody);
  expect(firstBody.estimateId).toBe("A01-GM-STA-SIG");
});

test("lead form safely replays an accepted request after a lost response", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-chromium",
    "Network replay is viewport-independent.",
  );

  const clientKey = createE2EClientKey();
  const statuses: number[] = [];

  await page.route("**/api/leads", async (route) => {
    const response = await route.fetch({
      headers: {
        ...route.request().headers(),
        "x-forwarded-for": clientKey,
      },
    });

    statuses.push(response.status());

    if (statuses.length === 1) {
      await route.abort("failed");
      return;
    }

    await route.fulfill({ response });
  });

  await page.goto("/ru?experience=fallback#lead");
  await page.getByLabel("Имя").fill("Анна");
  await page.locator('input[name="email"]').fill("client@example.com");
  await page.locator('input[name="consent"]').check();
  await page.getByRole("button", { name: "Отправить проект" }).click();

  await expect(
    page.getByText(
      "Соединение прервалось. Данные остались в форме — попробуйте ещё раз.",
    ),
  ).toBeVisible();

  await page
    .getByRole("button", { name: "Повторить отправку" })
    .click();

  await expect(page.getByText("Заявка принята")).toBeVisible();
  expect(statuses).toEqual([201, 200]);
});

test("completes the exploration-to-lead happy path", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-chromium",
    "The full funnel is covered once; mobile has focused form coverage.",
  );

  await isolateLeadRateLimit(page);
  await page.goto("/ru?experience=fallback");
  await page.getByRole("link", { name: "Войти в проект" }).click();
  await page.getByRole("radio", { name: "Графитовый металл" }).check();
  await page.getByRole("radio", { name: "Индивидуальный" }).check();
  await page.getByRole("link", { name: "Отправить конфигурацию" }).click();
  await page.getByLabel("Имя").fill("Анна");
  await page.locator('input[name="email"]').fill("client@example.com");
  await page.locator('input[name="consent"]').check();
  await page.getByRole("button", { name: "Отправить проект" }).click();

  await expect(page.getByText("Заявка принята")).toBeVisible();
  await expect(
    page.getByText(/Конфигурация: A01-GM-STA-SIG/),
  ).toBeVisible();
});

test("forced fallback keeps the static poster and copy", async ({ page }) => {
  const modelRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/models/")) {
      modelRequests.push(request.url());
    }
  });

  await page.goto("/ru?experience=fallback");

  await expect(page.getByTestId("experience-layer")).toHaveAttribute(
    "data-experience-mode",
    "fallback",
  );
  await expect(
    page.getByRole("heading", { level: 1, name: "ATRIUM 01" }),
  ).toBeVisible();
  await expect(page.getByTestId("fallback-scene")).toBeAttached();
  await page.waitForTimeout(300);
  expect(modelRequests).toEqual([]);
});

test("legacy low query still loads the maximum model in one canvas", async ({
  page,
}) => {
  test.setTimeout(75_000);
  await mockUltraModel(page);
  const clockWarnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("THREE.Clock")) {
      clockWarnings.push(message.text());
    }
  });
  await page.addInitScript(() => {
    localStorage.setItem("forma:graphics:v1", "low");
  });

  const modelResponse = page.waitForResponse((response) =>
    response.url().endsWith("/models/atrium-01/atrium-01-ultra-a5300a60.glb"),
  );

  await page.goto("/ru?experience=low");
  await modelResponse;

  await expect(page.getByTestId("experience-layer")).toHaveAttribute(
    "data-experience-mode",
    "high",
  );
  await expect(page.locator("canvas")).toHaveCount(1, {
    timeout: 60_000,
  });
  await expect(
    page.getByRole("button", { name: "Облегчить" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Авто качество" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Исследовать 3D" }),
  ).toHaveCount(0);
  expect(clockWarnings).toEqual([]);
});

test("forced high tier loads the maximum model in one canvas", async ({
  page,
}) => {
  await mockUltraModel(page);
  const modelResponse = page.waitForResponse((response) =>
    response.url().endsWith("/models/atrium-01/atrium-01-ultra-a5300a60.glb"),
  );

  await page.goto("/ru?experience=high");
  await modelResponse;

  await expect(page.getByTestId("experience-layer")).toHaveAttribute(
    "data-experience-mode",
    "high",
  );
  await expect(page.locator("canvas")).toHaveCount(1);
});

test("keeps a black reveal until the desktop model is ready", async ({
  page,
}) => {
  test.setTimeout(75_000);
  const posterRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/images/fallback/")) {
      posterRequests.push(request.url());
    }
  });
  await mockUltraModel(page, 2_500);

  await page.goto("/ru?experience=high", { waitUntil: "domcontentloaded" });
  const heroTitle = page.getByRole("heading", {
    level: 1,
    name: "ATRIUM 01",
  });
  await expect(heroTitle).toBeVisible();
  await expect(heroTitle).toHaveCSS("opacity", "1");
  await expect(page.getByTestId("experience-layer")).toHaveAttribute(
    "data-experience-ready",
    "false",
  );
  await expect(page.getByTestId("experience-reveal")).toHaveCSS(
    "background-color",
    "rgb(0, 0, 0)",
  );
  await expect(page.getByTestId("experience-reveal")).toHaveCSS(
    "opacity",
    "1",
  );
  await expect(page.getByTestId("experience-status")).toHaveClass(
    /sr-only/,
  );
  await expect(page.getByTestId("experience-status")).toHaveAttribute(
    "aria-live",
    "polite",
  );
  await expect(page.locator(".hero-poster")).toHaveCount(0);

  await expect(page.getByTestId("experience-layer")).toHaveAttribute(
    "data-experience-ready",
    "true",
    { timeout: 60_000 },
  );
  await expect(page.getByTestId("experience-reveal")).toHaveClass(
    /opacity-0/,
  );
  await expect(heroTitle).toBeVisible();
  await expect(heroTitle).toHaveCSS("opacity", "1");
  expect(posterRequests).toEqual([]);
});

test.describe("reduced motion", () => {
  test("keeps explicit anchor navigation short and smooth", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/ru?experience=fallback");
    const startTop = await page.evaluate(() => {
      const browserWindow = window as Window & {
        __reducedAnchorSamples?: number[];
      };

      browserWindow.__reducedAnchorSamples = [];
      window.addEventListener("scroll", () => {
        browserWindow.__reducedAnchorSamples?.push(window.scrollY);
      });

      return window.scrollY;
    });

    await page.getByRole("link", { name: "Войти в проект" }).click();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const target = document.getElementById("project");
          return target
            ? Math.abs(target.getBoundingClientRect().top)
            : Number.POSITIVE_INFINITY;
        }),
      )
      .toBeLessThan(2);

    const result = await page.evaluate(() => ({
      finalTop: window.scrollY,
      samples:
        (window as Window & { __reducedAnchorSamples?: number[] })
          .__reducedAnchorSamples ?? [],
    }));
    const lowerBound = Math.min(startTop, result.finalTop);
    const upperBound = Math.max(startTop, result.finalTop);

    expect(
      result.samples.some(
        (position) =>
          position > lowerBound + 1 && position < upperBound - 20,
      ),
    ).toBe(true);
  });

  test("keeps the maximum animated 3D scene with OS reduced motion", async ({
    page,
  }) => {
    test.setTimeout(75_000);
    await mockUltraModel(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/ru?experience=high");

    await expect(page.getByTestId("experience-layer")).toHaveAttribute(
      "data-experience-mode",
      "high",
    );
    await expect(page.getByTestId("experience-reveal")).toHaveCSS(
      "transition-duration",
      "1.1s",
    );
    await expect(page.locator("canvas")).toHaveCount(1, {
      timeout: 60_000,
    });
    await expect(page.getByTestId("experience-layer")).toHaveAttribute(
      "data-experience-ready",
      "true",
      { timeout: 60_000 },
    );
    await expect(page.getByTestId("experience-reveal")).toHaveClass(
      /opacity-0/,
    );
    await expect(page.getByTestId("experience-reveal")).toHaveCSS(
      "transition-property",
      "opacity",
    );
    await expect(
      page.getByRole("button", { name: "Открыть: Внутренний атриум" }),
    ).toBeAttached();
    await expect(
      page.getByRole("button", { name: "Исследовать 3D" }),
    ).toHaveCount(0);
  });
});

test("keeps the server-rendered hero usable under throttling", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-chromium",
    "Chromium throttling is viewport-independent.",
  );
  test.setTimeout(60_000);

  const client = await page.context().newCDPSession(page);
  await client.send("Network.enable");
  await client.send("Network.emulateNetworkConditions", {
    connectionType: "cellular3g",
    downloadThroughput: 500 * 1024 / 8,
    latency: 180,
    offline: false,
    uploadThroughput: 250 * 1024 / 8,
  });
  await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });

  await page.goto("/ru?experience=fallback");
  await expect(
    page.getByRole("heading", { level: 1, name: "ATRIUM 01" }),
  ).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("link", { name: "Рассчитать" })).toBeVisible();

  await client.send("Emulation.setCPUThrottlingRate", { rate: 1 });
});
