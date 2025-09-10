import { test, expect, request } from "@playwright/test";

const apiBaseURL = "https://api.open-meteo.com/v1";
const activityEndpoint = "/activity-ranking";

// Valid cities
const validCities = ["Mumbai", "Pune", "Bangalore", "Nashik"];

test.describe("Open-Meteo API - 7-day Activity Ranking", () => {

  // Scenario 1: One city
  test("Scenario 1: Validate 7-day activity ranking for Mumbai", async ({ request }) => {
    const response = await request.get(
      `${apiBaseURL}${activityEndpoint}?city=Mumbai&days=7`
    );

    expect(response.status()).toBe(200);
   
    const body = await response.json();
    expect(body.days.length).toBe(7);

    for (const day of body.days) {
      expect(day.activities.length).toBeGreaterThanOrEqual(2);
      for (const activity of day.activities) {
        const rank = Number(activity.rank);
        expect(rank).toBeGreaterThanOrEqual(1);
        expect(rank).toBeLessThanOrEqual(10);
        expect(activity.reasoning).not.toBe("");
      }
    }
  });

  // Scenario 2: Multiple cities
  validCities.forEach((city) => {
    test(`Scenario 2: Validate 7-day activity ranking for ${city}`, async ({ request }) => {
      const response = await request.get(
        `${apiBaseURL}${activityEndpoint}?city=${encodeURIComponent(city)}&days=7`
      );

      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(body.days.length).toBe(7);

      for (const day of body.days) {
        expect(day.activities.length).toBeGreaterThanOrEqual(2);
        for (const activity of day.activities) {
          const rank = Number(activity.rank);
          expect(rank).toBeGreaterThanOrEqual(1);
          expect(rank).toBeLessThanOrEqual(10);
          expect(activity.reasoning).not.toBe("");
        }
      }
    });
  });

});

// ---------------- UI Scenarios ----------------
const baseURL = "https://example-weather-site.com"; // Replace with real site

test.describe("Weather Activity UI - Autocomplete Search", () => {

  // Scenario 3: Autocomplete valid city
  test("Scenario 3: Verify autocomplete suggestions for 'Lon'", async ({ page }) => {
    await page.goto(baseURL);

    await page.route("**/autocomplete?*q=Lon*", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          suggestions: ["London", "Long Beach", "Long Island"]
        })
      })
    );

    const searchBox = page.locator("#city-search");
    await searchBox.fill("Lon");

    const suggestionList = page.locator(".suggestions li");
    await expect(suggestionList).toHaveCount(3);
    await expect(suggestionList).toContainText(["London", "Long Beach", "Long Island"]);
  });

  // Scenario 4: No suggestions for invalid city
  test("Scenario 4: Verify no suggestions for invalid city 'Xyzabc'", async ({ page }) => {
    await page.goto(baseURL);

    await page.route("**/autocomplete?*q=Xyzabc*", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ suggestions: [] })
      })
    );

    const searchBox = page.locator("#city-search");
    await searchBox.fill("Xyzabc");

    const suggestionList = page.locator(".suggestions li");
    await expect(suggestionList).toHaveCount(0);

    const noMatchMsg = page.locator(".no-suggestions");
    await expect(noMatchMsg).toHaveText("No matching cities found");
  });

  // Scenario 5: Slow API response
  test("Scenario 5: Verify loader and suggestions after slow API response", async ({ page }) => {
    await page.goto(baseURL);

    await page.route("**/autocomplete?*q=New*", async (route) => {
      await new Promise((r) => setTimeout(r, 3000)); // 3 sec delay
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ suggestions: ["New York", "New Jersey", "New Delhi"] })
      });
    });

    const searchBox = page.locator("#city-search");
    await searchBox.fill("New");

    const loader = page.locator(".loader");
    await expect(loader).toBeVisible();

    const suggestionList = page.locator(".suggestions li");
    await expect(suggestionList).toHaveCount(3);
    await expect(loader).toBeHidden();
  });

});
