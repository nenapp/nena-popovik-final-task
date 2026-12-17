import { Page } from "@playwright/test";

/** Shared parent of every automationexercise.com page object. */
export class BasePage {
  constructor(readonly page: Page) {}

  async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }

  /**
   * Waits until the page's own scripts have run. Several buttons on this site (Add to cart,
   * Proceed To Checkout, the cart delete icon) only work once a script has attached a click handler;
   * when the site is slow, they are visible before that, and an early click does nothing.
   */
  protected async waitForPageScripts(): Promise<void> {
    await this.page.waitForLoadState("domcontentloaded");
  }
}
