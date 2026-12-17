import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import { parsePrice } from "../../utils/price";

export type CartRow = {
  name: string;
  price: number;
  quantity: number;
  total: number;
};

export class CartPage extends BasePage {
  readonly breadcrumb: Locator;
  readonly cartTable: Locator;
  readonly cartRows: Locator;
  readonly emptyCartMessage: Locator;
  readonly proceedToCheckoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.breadcrumb = page.locator(".breadcrumb .active");
    this.cartTable = page.locator("#cart_info_table");
    this.cartRows = this.cartTable.locator("tbody tr");
    this.emptyCartMessage = page.locator("#empty_cart"); // always in the DOM, hidden until the cart is empty
    this.proceedToCheckoutButton = page.getByText("Proceed To Checkout");
  }

  async open(): Promise<void> {
    await this.goto("/view_cart");
    await this.assertOnPage();
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/view_cart/);
    await expect(this.breadcrumb).toHaveText("Shopping Cart");
  }

  row(productName: string): Locator {
    return this.cartRows.filter({ hasText: productName });
  }

  async assertContainsProduct(productName: string): Promise<void> {
    await expect(this.row(productName)).toHaveCount(1);
  }

  /** The product's row is gone from the cart table. */
  async assertProductRemoved(productName: string): Promise<void> {
    await expect(this.row(productName)).toHaveCount(0);
  }

  /** No product rows are left and the "Cart is empty!" message is visible. */
  async assertCartEmpty(): Promise<void> {
    await expect(this.cartRows).toHaveCount(0);
    await expect(this.emptyCartMessage).toBeVisible();
    await expect(this.emptyCartMessage).toContainText("Cart is empty!");
  }

  /** Reads every product row of the cart table (name, unit price, quantity, line total). */
  async getRows(): Promise<CartRow[]> {
    const rows: CartRow[] = [];
    for (const row of await this.cartRows.all()) {
      rows.push({
        name: (await row.locator(".cart_description h4").innerText()).trim(),
        price: parsePrice(await row.locator(".cart_price").innerText()),
        quantity: Number((await row.locator(".cart_quantity button").innerText()).trim()),
        total: parsePrice(await row.locator(".cart_total_price").innerText()),
      });
    }
    return rows;
  }

  /** The cart page shows no overall total, so this is the sum of all line totals. */
  async getCartTotal(): Promise<number> {
    const rows = await this.getRows();
    return rows.reduce((sum, row) => sum + row.total, 0);
  }

  /**
   * Clicks the delete icon of a product row.
   * Wait strategy: polling assertion until the cart total has gone down (recalculated).
   */
  async deleteProduct(productName: string): Promise<void> {
    const totalBefore = await this.getCartTotal();
    await this.waitForPageScripts();
    await this.row(productName).locator(".cart_quantity_delete").click();
    await expect.poll(() => this.getCartTotal()).toBeLessThan(totalBefore);
  }

  async proceedToCheckout(): Promise<void> {
    await this.waitForPageScripts();
    await this.proceedToCheckoutButton.click();
  }
}
