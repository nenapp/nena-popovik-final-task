import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import { parsePrice } from "../../utils/price";

export type ProductDetails = {
  name: string;
  price: number;
};

export class ProductDetailPage extends BasePage {
  readonly info: Locator;
  readonly name: Locator;
  readonly price: Locator;
  readonly category: Locator;
  readonly availability: Locator;
  readonly condition: Locator;
  readonly brand: Locator;
  readonly addToCartButton: Locator;
  readonly cartModal: Locator;

  constructor(page: Page) {
    super(page);
    this.info = page.locator(".product-information");
    this.name = this.info.locator("h2");
    this.price = this.info.locator("span > span");
    this.category = this.info.locator("p", { hasText: "Category:" });
    this.availability = this.info.locator("p", { hasText: "Availability:" });
    this.condition = this.info.locator("p", { hasText: "Condition:" });
    this.brand = this.info.locator("p", { hasText: "Brand:" });
    this.addToCartButton = this.info.getByRole("button", { name: "Add to cart" });
    this.cartModal = page.locator("#cartModal");
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/product_details\/\d+$/);
    await expect(this.info).toBeVisible();
  }

  /**
   * Every field is present and has a value after its label (\S+ = at least one non-space character),
   * and the Add to cart button is visible.
   */
  async assertAllFieldsPopulated(): Promise<void> {
    await expect(this.name).toHaveText(/\S/);
    await expect(this.price).toHaveText(/Rs\. \d+/);
    await expect(this.category).toHaveText(/Category: \S+/);
    await expect(this.availability).toHaveText(/Availability: \S+/);
    await expect(this.condition).toHaveText(/Condition: \S+/);
    await expect(this.brand).toHaveText(/Brand: \S+/);
    await expect(this.addToCartButton).toBeVisible();
  }

  /** Reads the product's name and price (e.g. { name: "Blue Top", price: 500 }). */
  async getDetails(): Promise<ProductDetails> {
    return {
      name: (await this.name.innerText()).trim(),
      price: parsePrice(await this.price.innerText()),
    };
  }

  /** Wait strategy: toBeVisible() on the confirmation modal. */
  async addToCart(): Promise<void> {
    await this.waitForPageScripts();
    await this.addToCartButton.click();
    await expect(this.cartModal).toBeVisible();
  }
}
