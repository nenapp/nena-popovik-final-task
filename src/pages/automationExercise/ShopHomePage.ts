import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class ShopHomePage extends BasePage {
  // Navigation links
  readonly nav: Locator;
  readonly homeLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly signupLoginLink: Locator;
  // Navbar username
  readonly loggedInAs: Locator;
  // Subscription footer
  readonly subscriptionHeading: Locator;
  readonly subscriptionEmail: Locator;
  readonly subscribeButton: Locator;
  readonly subscriptionSuccess: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = page.locator("#header .shop-menu");
    this.homeLink = this.nav.getByRole("link", { name: "Home" });
    this.productsLink = this.nav.getByRole("link", { name: "Products" });
    this.cartLink = this.nav.getByRole("link", { name: "Cart" });
    this.signupLoginLink = this.nav.getByRole("link", { name: "Signup / Login" });
    this.loggedInAs = this.nav.locator("li", { hasText: "Logged in as" });
    this.subscriptionHeading = page.getByRole("heading", { name: "Subscription" });
    this.subscriptionEmail = page.locator("#susbscribe_email"); // sic: the site misspells the id
    this.subscribeButton = page.locator("#subscribe");
    this.subscriptionSuccess = page.locator("#success-subscribe .alert-success");
  }

  async open(): Promise<void> {
    await this.goto("/");
    await this.assertOnPage();
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL("/"); // baseURL from the config is added automatically
    await expect(this.page).toHaveTitle(/Automation Exercise/);
  }

  async goToSignupLogin(): Promise<void> {
    await this.signupLoginLink.click();
  }

  async assertLoggedInAs(username: string): Promise<void> {
    await expect(this.loggedInAs).toHaveText(`Logged in as ${username}`);
  }

  async scrollToSubscription(): Promise<void> {
    await this.subscriptionHeading.scrollIntoViewIfNeeded();
    await expect(this.subscriptionHeading).toBeInViewport();
    await expect(this.subscriptionEmail).toBeVisible();
  }

  async subscribe(email: string): Promise<void> {
    await this.subscriptionEmail.fill(email);
    await this.subscribeButton.click();
  }

  /**
   * Wait strategy: toBeVisible() on the success alert.
   * Call it right after subscribe(): the site hides the alert again after about 1.5 seconds.
   */
  async assertSubscribed(): Promise<void> {
    await expect(this.subscriptionSuccess).toBeVisible();
    await expect(this.subscriptionSuccess).toHaveText("You have been successfully subscribed!");
  }

  /** The site empties the email field shortly after showing the success alert. */
  async assertSubscriptionInputCleared(): Promise<void> {
    await expect(this.subscriptionEmail).toHaveValue("");
  }
}
