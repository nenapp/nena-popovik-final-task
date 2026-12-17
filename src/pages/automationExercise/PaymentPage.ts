import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import { CardData } from "../../data/testData";

export class PaymentPage extends BasePage {
  readonly nameOnCard: Locator;
  readonly cardNumber: Locator;
  readonly cvc: Locator;
  readonly expiryMonth: Locator;
  readonly expiryYear: Locator;
  readonly payAndConfirmButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameOnCard = page.locator('[data-qa="name-on-card"]');
    this.cardNumber = page.locator('[data-qa="card-number"]');
    this.cvc = page.locator('[data-qa="cvc"]');
    this.expiryMonth = page.locator('[data-qa="expiry-month"]');
    this.expiryYear = page.locator('[data-qa="expiry-year"]');
    this.payAndConfirmButton = page.locator('[data-qa="pay-button"]');
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/payment$/);
    await expect(this.payAndConfirmButton).toBeVisible();
  }

  async fillCard(card: CardData): Promise<void> {
    await this.nameOnCard.fill(card.nameOnCard);
    await this.cardNumber.fill(card.cardNumber);
    await this.cvc.fill(card.cvc);
    await this.expiryMonth.fill(card.expiryMonth);
    await this.expiryYear.fill(card.expiryYear);
  }

  async payAndConfirm(): Promise<void> {
    await this.payAndConfirmButton.click();
  }
}
