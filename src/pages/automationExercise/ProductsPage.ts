import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import { parsePrice } from "../../utils/price";

export class ProductsPage extends BasePage {
  readonly allProductsHeading: Locator;
  readonly searchedProductsHeading: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly cartModal: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.allProductsHeading = page.getByRole("heading", { name: "All Products" });
    this.searchedProductsHeading = page.getByRole("heading", { name: "Searched Products" });
    this.productCards = page.locator(".features_items .product-image-wrapper");
    this.productNames = this.productCards.locator(".productinfo p");
    this.searchInput = page.locator("#search_product");
    this.searchButton = page.locator("#submit_search");
    this.cartModal = page.locator("#cartModal");
    this.continueShoppingButton = this.cartModal.getByRole("button", { name: "Continue Shopping" });
    this.viewCartLink = this.cartModal.getByRole("link", { name: "View Cart" });
  }

  /**
   * Wait strategy: waitForResponse for the product grid.
   * The site renders the grid on the server, inside the /products page response;
   * it never calls /api/productsList, so we wait for that page response instead.
   * Start waiting BEFORE navigating, then await it after - otherwise the response could be missed.
   */
  async open(): Promise<void> {
    const gridLoaded = this.page.waitForResponse("**/products");
    await this.goto("/products");
    await gridLoaded;
    await this.assertOnPage();
  }

  /** Navigates to Products via the given link (e.g. the navbar) and waits for the grid. */
  async openVia(link: Locator): Promise<void> {
    const gridLoaded = this.page.waitForResponse("**/products");
    await link.click();
    await gridLoaded;
    await this.assertOnPage();
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/products/);
    await expect(this.allProductsHeading).toBeVisible();
    await expect(this.productCards.first()).toBeVisible();
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  async assertSearchResultsShown(): Promise<void> {
    await expect(this.searchedProductsHeading).toBeVisible();
    await expect(this.productNames.first()).toBeVisible();
  }

  /**
   * Hovers the product card at `index` (0-based) and clicks "Add to cart" in its overlay.
   * Wait strategy: toBeVisible() on the confirmation modal. Returns the product's name and price.
   */
  async addProductToCart(index: number): Promise<{ name: string; price: number }> {
    const card = this.productCards.nth(index);
    const name = (await card.locator(".productinfo p").innerText()).trim();
    const price = parsePrice(await card.locator(".productinfo h2").innerText());
    await this.waitForPageScripts();
    await card.hover();
    await card.locator(".product-overlay .add-to-cart").click();
    await expect(this.cartModal).toBeVisible();
    return { name, price };
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
    await expect(this.cartModal).toBeHidden();
  }

  async viewCartFromModal(): Promise<void> {
    await this.viewCartLink.click();
  }

  /** Clicks "View Product" on the card at `index` (0-based). Returns the name and price shown on that card. */
  async openProductDetails(index: number): Promise<{ name: string; price: number }> {
    const card = this.productCards.nth(index);
    const name = (await card.locator(".productinfo p").innerText()).trim();
    const price = parsePrice(await card.locator(".productinfo h2").innerText());
    await card.getByRole("link", { name: "View Product" }).click();
    return { name, price };
  }
}
