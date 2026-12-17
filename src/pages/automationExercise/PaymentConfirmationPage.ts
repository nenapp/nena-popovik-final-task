import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class PaymentConfirmationPage extends BasePage {
  readonly orderPlacedHeading: Locator;
  readonly confirmationMessage: Locator;
  readonly downloadInvoiceLink: Locator;

  constructor(page: Page) {
    super(page);
    this.orderPlacedHeading = page.locator('[data-qa="order-placed"]');
    this.confirmationMessage = page.getByText("Congratulations! Your order has been confirmed!");
    this.downloadInvoiceLink = page.getByRole("link", { name: "Download Invoice" });
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/payment_done\/\d+/);
  }

  async assertOrderPlaced(): Promise<void> {
    await this.assertOnPage();
    await expect(this.orderPlacedHeading).toHaveText(/Order Placed!/i);
    await expect(this.confirmationMessage).toBeVisible();
  }

  /**
   * The site does not show an order ID. The only order reference is the number at the end of
   * the URL, /payment_done/<number> (equal to the order total), which the invoice link reuses.
   * Call it after assertOrderPlaced(), which already checks the URL has that shape.
   */
  async getOrderReference(): Promise<string> {
    return this.page.url().split("/payment_done/")[1];
  }

  async assertInvoiceLinkFor(orderRef: string): Promise<void> {
    await expect(this.downloadInvoiceLink).toBeVisible();
    await expect(this.downloadInvoiceLink).toHaveAttribute("href", `/download_invoice/${orderRef}`);
  }
}
