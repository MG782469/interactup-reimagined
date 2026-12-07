import type { Page } from "@playwright/test";

export const doorGroup = (page: Page) => page.getByRole("radiogroup", { name: "What brings you here?" });

export const pressedDoor = (page: Page) => doorGroup(page).locator('[role="radio"][aria-checked="true"]').textContent();

export const door = (page: Page, name: string) => doorGroup(page).getByRole("radio", { name, exact: true });

export const ROUTES = ["/", "/circle", "/programmes", "/events", "/partner", "/about", "/programmes/immersion", "/programmes/fluency-coaching", "/shortlist", "/compare", "/programmes/immersion/brief"];
