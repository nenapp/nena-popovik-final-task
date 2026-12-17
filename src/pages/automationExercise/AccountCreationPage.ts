import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import { ShopUser } from "../../data/testData";

export class AccountCreationPage extends BasePage {
  readonly heading: Locator;
  readonly titleMr: Locator;
  readonly titleMrs: Locator;
  readonly name: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly birthDay: Locator;
  readonly birthMonth: Locator;
  readonly birthYear: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly company: Locator;
  readonly address1: Locator;
  readonly address2: Locator;
  readonly country: Locator;
  readonly state: Locator;
  readonly city: Locator;
  readonly zipcode: Locator;
  readonly mobileNumber: Locator;
  readonly createAccountButton: Locator;
  // "Account Created!" confirmation shown after submitting
  readonly accountCreatedHeading: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByText("Enter Account Information");
    this.titleMr = page.locator("#id_gender1");
    this.titleMrs = page.locator("#id_gender2");
    this.name = page.locator('[data-qa="name"]');
    this.email = page.locator('[data-qa="email"]');
    this.password = page.locator('[data-qa="password"]');
    this.birthDay = page.locator('[data-qa="days"]');
    this.birthMonth = page.locator('[data-qa="months"]');
    this.birthYear = page.locator('[data-qa="years"]');
    this.firstName = page.locator('[data-qa="first_name"]');
    this.lastName = page.locator('[data-qa="last_name"]');
    this.company = page.locator('[data-qa="company"]');
    this.address1 = page.locator('[data-qa="address"]');
    this.address2 = page.locator('[data-qa="address2"]');
    this.country = page.locator('[data-qa="country"]');
    this.state = page.locator('[data-qa="state"]');
    this.city = page.locator('[data-qa="city"]');
    this.zipcode = page.locator('[data-qa="zipcode"]');
    this.mobileNumber = page.locator('[data-qa="mobile_number"]');
    this.createAccountButton = page.locator('[data-qa="create-account"]');
    this.accountCreatedHeading = page.locator('[data-qa="account-created"]');
    this.continueButton = page.locator('[data-qa="continue-button"]');
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/signup$/);
    await expect(this.heading).toBeVisible();
  }

  /** Checks the name and email carried over from the signup form. */
  async assertPrefilled(user: ShopUser): Promise<void> {
    await expect(this.name).toHaveValue(user.name);
    await expect(this.email).toHaveValue(user.email);
  }

  async fillForm(user: ShopUser): Promise<void> {
    await (user.title === "Mr" ? this.titleMr : this.titleMrs).check();
    await this.password.fill(user.password);
    await this.birthDay.selectOption(user.birthDay);
    await this.birthMonth.selectOption(user.birthMonth);
    await this.birthYear.selectOption(user.birthYear);
    await this.firstName.fill(user.firstName);
    await this.lastName.fill(user.lastName);
    await this.company.fill(user.company);
    await this.address1.fill(user.address1);
    await this.address2.fill(user.address2);
    await this.country.selectOption(user.country);
    await this.state.fill(user.state);
    await this.city.fill(user.city);
    await this.zipcode.fill(user.zipcode);
    await this.mobileNumber.fill(user.mobileNumber);
  }

  async createAccount(): Promise<void> {
    await this.createAccountButton.click();
  }

  async assertAccountCreated(): Promise<void> {
    await expect(this.page).toHaveURL(/\/account_created$/);
    await expect(this.accountCreatedHeading).toHaveText(/Account Created!/i);
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }
}
