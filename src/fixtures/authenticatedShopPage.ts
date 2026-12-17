import { Page } from "@playwright/test";
import { test as shopTest, expect } from "./shopFixtures";
import { generateUser, ShopUser } from "../data/testData";

type AuthFixtures = {
  /** A unique user, generated fresh for every test. */
  user: ShopUser;
  /** Users that were really registered during the test; test.afterEach deletes them. */
  createdAccounts: ShopUser[];
  /** A Page where `user` has been registered through the UI and is logged in. */
  authenticatedShopPage: Page;
};

export const test = shopTest.extend<AuthFixtures>({
  user: async ({}, use) => use(generateUser()),

  createdAccounts: async ({}, use) => use([]),

  authenticatedShopPage: async (
    { page, user, createdAccounts, shopHomePage, signupLoginPage, accountCreationPage },
    use
  ) => {
    await shopHomePage.open();
    await shopHomePage.goToSignupLogin();
    await signupLoginPage.signup(user.name, user.email);
    await accountCreationPage.assertOnPage();
    await accountCreationPage.fillForm(user);
    await accountCreationPage.createAccount();
    await accountCreationPage.assertAccountCreated();
    createdAccounts.push(user); // from here on the account exists, so it must be cleaned up
    await accountCreationPage.continue();
    await shopHomePage.assertLoggedInAs(user.name);

    await use(page);
  },
});

/**
 * After every test, delete the accounts the test really created (via the API) and check they are gone.
 * Tests that created no account skip this, so they send no extra requests to the rate-limited site.
 */
test.afterEach(async ({ shopApi, createdAccounts }) => {
  for (const account of createdAccounts) {
    // The site's rate limit sometimes rejects a request or answers with an HTML page - retry until the account is gone.
    await expect(async () => {
      await shopApi.deleteAccount(account.email, account.password);
      expect(await shopApi.verifyLogin(account.email, account.password)).toBe(false);
    }).toPass({ timeout: 15_000 });
  }
});

export { expect };
