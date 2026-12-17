import { expect, Locator, Page, Response } from "@playwright/test";
import { BasePage } from "./BasePage";

export class SignupLoginPage extends BasePage {
  // New User Signup form
  readonly signupName: Locator;
  readonly signupEmail: Locator;
  readonly signupButton: Locator;
  // Login form
  readonly loginEmail: Locator;
  readonly loginPassword: Locator;
  readonly loginButton: Locator;
  readonly loginError: Locator;

  constructor(page: Page) {
    super(page);
    this.signupName = page.locator('[data-qa="signup-name"]');
    this.signupEmail = page.locator('[data-qa="signup-email"]');
    this.signupButton = page.locator('[data-qa="signup-button"]');
    this.loginEmail = page.locator('[data-qa="login-email"]');
    this.loginPassword = page.locator('[data-qa="login-password"]');
    this.loginButton = page.locator('[data-qa="login-button"]');
    this.loginError = page.getByText("Your email or password is incorrect!");
  }

  async open(): Promise<void> {
    await this.goto("/login");
    await this.assertOnPage();
  }

  /**
   * Types /login into the address bar without checking where it ends up,
   * for tests where a redirect is expected. Returns the final document response.
   */
  async navigateDirectly(): Promise<Response | null> {
    return this.page.goto("/login");
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/login$/);
    await expect(this.page.getByRole("heading", { name: "New User Signup!" })).toBeVisible();
    await expect(this.page.getByRole("heading", { name: "Login to your account" })).toBeVisible();
  }

  async signup(name: string, email: string): Promise<void> {
    await this.signupName.fill(name);
    await this.signupEmail.fill(email);
    await this.signupButton.click();
  }

  /** Wait strategy: page.waitForURL() for the redirect to the home page after login. */
  async login(email: string, password: string): Promise<void> {
    await this.loginEmail.fill(email);
    await this.loginPassword.fill(password);
    await this.loginButton.click();
    await this.page.waitForURL((url) => url.pathname === "/");
  }
}
