import { test as base } from "@playwright/test";
import { ShopHomePage } from "../pages/automationExercise/ShopHomePage";
import { SignupLoginPage } from "../pages/automationExercise/SignupLoginPage";
import { AccountCreationPage } from "../pages/automationExercise/AccountCreationPage";
import { ProductsPage } from "../pages/automationExercise/ProductsPage";
import { ProductDetailPage } from "../pages/automationExercise/ProductDetailPage";
import { CartPage } from "../pages/automationExercise/CartPage";
import { CheckoutPage } from "../pages/automationExercise/CheckoutPage";
import { PaymentPage } from "../pages/automationExercise/PaymentPage";
import { PaymentConfirmationPage } from "../pages/automationExercise/PaymentConfirmationPage";
import { ShopApiClient } from "../utils/shopApiClient";

/** Ad/tracking hosts that inject overlays and vignette ads which block clicks on automationexercise.com. */
const AD_HOSTS =
  /googlesyndication|doubleclick|googleadservices|adservice\.google|google-analytics|googletagmanager|fundingchoicesmessages|adsbygoogle/;

export type ShopFixtures = {
  shopApi: ShopApiClient;
  shopHomePage: ShopHomePage;
  signupLoginPage: SignupLoginPage;
  accountCreationPage: AccountCreationPage;
  productsPage: ProductsPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  paymentPage: PaymentPage;
  paymentConfirmationPage: PaymentConfirmationPage;
};

/** Page objects and the API client. All page objects share the same browser tab (`page`). */
export const test = base.extend<ShopFixtures>({
  page: async ({ page }, use) => {
    await page.route(AD_HOSTS, (route) => route.abort());
    await use(page);
  },
  shopApi: async ({ request }, use) => use(new ShopApiClient(request)),
  shopHomePage: async ({ page }, use) => use(new ShopHomePage(page)),
  signupLoginPage: async ({ page }, use) => use(new SignupLoginPage(page)),
  accountCreationPage: async ({ page }, use) => use(new AccountCreationPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  productDetailPage: async ({ page }, use) => use(new ProductDetailPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  paymentPage: async ({ page }, use) => use(new PaymentPage(page)),
  paymentConfirmationPage: async ({ page }, use) => use(new PaymentConfirmationPage(page)),
});

export { expect } from "@playwright/test";
