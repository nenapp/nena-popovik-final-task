import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import { ShopUser } from "../../data/testData";

export class CheckoutPage extends BasePage {
  readonly deliveryAddress: Locator;
  readonly orderComment: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page);
    this.deliveryAddress = page.locator("#address_delivery");
    this.orderComment = page.locator('textarea[name="message"]');
    this.placeOrderButton = page.getByRole("link", { name: "Place Order" });
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/checkout$/);
    await expect(this.deliveryAddress).toBeVisible();
    await expect(this.placeOrderButton).toBeVisible();
  }

  async assertDeliveryAddress(user: ShopUser): Promise<void> {
    const address = this.deliveryAddress;
    await expect(address.locator(".address_firstname")).toHaveText(
      `${user.title}. ${user.firstName} ${user.lastName}`
    );
    await expect(address.locator(".address_address1")).toHaveText([user.company, user.address1, user.address2]);
    await expect(address.locator(".address_city")).toHaveText(`${user.city} ${user.state} ${user.zipcode}`);
    await expect(address.locator(".address_country_name")).toHaveText(user.country);
    await expect(address.locator(".address_phone")).toHaveText(user.mobileNumber);
  }

  async addOrderComment(comment: string): Promise<void> {
    await this.orderComment.fill(comment);
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }
}
