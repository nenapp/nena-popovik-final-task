import * as allure from "allure-js-commons";
import { Severity } from "allure-js-commons";
import { test, expect } from "../src/fixtures/authenticatedShopPage";
import { generateCard } from "../src/data/testData";
import { ErrorResponse, ProductsResponse } from "../src/utils/shopApiClient";

test.describe("Shop", () => {
  test(
    "TC-SHOP-001 — Happy path: full shopping flow (register -> browse -> checkout)",
    { tag: ["@P1"] },
    async ({
      user,
      createdAccounts,
      shopHomePage,
      signupLoginPage,
      accountCreationPage,
      productsPage,
      cartPage,
      checkoutPage,
      paymentPage,
      paymentConfirmationPage,
    }) => {
      // TC-SHOP-001 lists no Allure labels; these are chosen to match the other test cases.
      await allure.epic("Shopping");
      await allure.feature("Checkout");
      await allure.story("Register and purchase");
      await allure.severity(Severity.CRITICAL);

      // This test checks registration itself, so it registers through its own steps
      // instead of using the authenticatedShopPage fixture.

      await test.step("1. Navigate to the home page", async () => {
        await shopHomePage.open();
      });

      await test.step("2. Click Signup / Login", async () => {
        await shopHomePage.goToSignupLogin();
        await signupLoginPage.assertOnPage();
      });

      await test.step("3. Enter a unique name and email, click Signup", async () => {
        await signupLoginPage.signup(user.name, user.email);
      });

      await test.step("4. Fill the account creation form and click Create Account", async () => {
        await accountCreationPage.assertOnPage();
        await accountCreationPage.assertPrefilled(user);
        await accountCreationPage.fillForm(user);
        await accountCreationPage.createAccount();
      });

      await test.step('5. Verify "Account Created!" and click Continue', async () => {
        await accountCreationPage.assertAccountCreated();
        createdAccounts.push(user); // deleted via the API in test.afterEach
        await accountCreationPage.continue();
      });

      await test.step('6. Verify the navbar shows "Logged in as <username>"', async () => {
        await shopHomePage.assertLoggedInAs(user.name);
      });

      await test.step("7. Navigate to the Products page", async () => {
        await productsPage.openVia(shopHomePage.productsLink);
      });

      let productName = "";
      let cartTotal = 0;
      await test.step("8. Hover over the first product and click Add to cart", async () => {
        productName = (await productsPage.addProductToCart(0)).name;
      });

      await test.step("9. Click View Cart in the modal", async () => {
        await productsPage.viewCartFromModal();
        await cartPage.assertOnPage();
        await cartPage.assertContainsProduct(productName);
        cartTotal = await cartPage.getCartTotal();
      });

      await test.step("10. Click Proceed To Checkout", async () => {
        await cartPage.proceedToCheckout();
      });

      await test.step("11. Verify the delivery address and click Place Order", async () => {
        await checkoutPage.assertOnPage();
        await checkoutPage.assertDeliveryAddress(user);
        await checkoutPage.placeOrder();
      });

      await test.step("12. Fill card details and click Pay and Confirm Order", async () => {
        await paymentPage.assertOnPage();
        await paymentPage.fillCard(generateCard(user));
        await paymentPage.payAndConfirm();
      });

      await test.step('Expected: "Order Placed!" is displayed and the URL contains /payment_done/', async () => {
        await paymentConfirmationPage.assertOrderPlaced();
      });

      await test.step("Expected: the order reference is visible on the confirmation page", async () => {
        const orderRef = await paymentConfirmationPage.getOrderReference();
        expect(Number(orderRef)).toBe(cartTotal);
        await paymentConfirmationPage.assertInvoiceLinkFor(orderRef);
      });
    },
  );
});

test.describe("Product Search", () => {
  test(
    "TC-SHOP-002 — Search: keyword search returns only matching products",
    { tag: ["@P1"] },
    async ({ productsPage }) => {
      await allure.epic("Shopping");
      await allure.feature("Product Search");
      await allure.story("Keyword search");
      await allure.severity(Severity.NORMAL);

      // Known site bug: the search also matches the product category, not only the name,
      // so it returns products without "dress" in their name. test.fail() marks the test as
      // expected to fail; if the site fixes the bug, Playwright reports it so we notice.
      test.fail();
      const keyword = "dress";

      await test.step("1. Navigate to the Products page", async () => {
        await productsPage.open();
      });

      await test.step(`2-3. Enter "${keyword}" and click the search button`, async () => {
        await productsPage.search(keyword);
      });

      await test.step('Expected: "Searched Products" is displayed and at least one product is shown', async () => {
        await productsPage.assertSearchResultsShown();
      });

      await test.step(`Expected: every product name contains "${keyword}"`, async () => {
        const names = await productsPage.productNames.allInnerTexts();
        const notMatching = names.filter(
          (name) => !name.toLowerCase().includes(keyword),
        );
        expect(
          notMatching,
          `products whose name does not contain "${keyword}"`,
        ).toEqual([]);
      });
    },
  );
});

test.describe("Cart", () => {
  test(
    "TC-SHOP-003 — Cart: adding multiple products updates the item count",
    { tag: ["@P1"] },
    async ({ productsPage, cartPage }) => {
      await allure.epic("Shopping");
      await allure.feature("Cart");
      await allure.story("Add multiple products");
      await allure.severity(Severity.NORMAL);

      const addedProducts: { name: string; price: number }[] = [];

      await test.step("1. Navigate to the Products page", async () => {
        await productsPage.open();
      });

      await test.step("2. Add the first product, click Continue Shopping", async () => {
        const firstProduct = await productsPage.addProductToCart(0);
        addedProducts.push(firstProduct);
        await productsPage.continueShopping();
      });

      await test.step("3-4. Add the second product, click View Cart", async () => {
        const secondProduct = await productsPage.addProductToCart(1);
        addedProducts.push(secondProduct);
        await productsPage.viewCartFromModal();
        await cartPage.assertOnPage();
      });

      await test.step("Expected: the cart shows exactly 2 rows", async () => {
        await expect(cartPage.cartRows).toHaveCount(2);
      });

      await test.step("Expected: each row has the correct name, unit price, quantity 1 and line total", async () => {
        const rows = await cartPage.getRows();
        expect(rows).toEqual(
          addedProducts.map((product) => ({
            name: product.name,
            price: product.price,
            quantity: 1,
            total: product.price,
          })),
        );
      });

      await test.step("Expected: the cart total equals the sum of both product prices", async () => {
        const expectedTotal = addedProducts.reduce(
          (sum, product) => sum + product.price,
          0,
        );
        expect(await cartPage.getCartTotal()).toBe(expectedTotal);
      });
    },
  );

  test(
    "TC-SHOP-004 — Cart: removing a product updates the cart",
    { tag: ["@P1"] },
    async ({ authenticatedShopPage: page, productsPage, cartPage }) => {
      await allure.epic("Shopping");
      await allure.feature("Cart");
      await allure.story("Remove product");
      await allure.severity(Severity.NORMAL);

      // Runs as a logged-in user from the authenticatedShopPage fixture; the account is deleted in test.afterEach.
      // The test seeds two products so it can check both outcomes: a row removed while others remain,
      // and the empty-cart message once the last row is removed.
      let first = { name: "", price: 0 };
      let second = { name: "", price: 0 };

      await test.step("Precondition: add two products to the cart through the UI", async () => {
        await productsPage.open();
        first = await productsPage.addProductToCart(0);
        await productsPage.continueShopping();
        second = await productsPage.addProductToCart(1);
        await productsPage.continueShopping();
      });

      await test.step("1. Navigate to /view_cart", async () => {
        await cartPage.open();
        await expect(cartPage.cartRows).toHaveCount(2);
      });

      await test.step(`2. Click the delete icon in the "${first.name}" row`, async () => {
        await cartPage.deleteProduct(first.name); // waits (polling) until the cart total is recalculated
      });

      await test.step("3. Expected: the deleted row is gone and the other product remains", async () => {
        await cartPage.assertProductRemoved(first.name);
        await cartPage.assertContainsProduct(second.name);
        await expect(cartPage.cartRows).toHaveCount(1);
        expect(await cartPage.getCartTotal()).toBe(second.price);
        await expect(cartPage.emptyCartMessage).toBeHidden();
      });

      await test.step(`2. Click the delete icon in the last row ("${second.name}")`, async () => {
        await cartPage.deleteProduct(second.name);
      });

      await test.step('3. Expected: the cart is empty and "Cart is empty!" is visible', async () => {
        await cartPage.assertProductRemoved(second.name);
        await cartPage.assertCartEmpty();
      });

      await test.step("Expected: the page did not navigate away or throw an error", async () => {
        await expect(page).toHaveURL(/\/view_cart/);
        expect(await page.pageErrors({ filter: "since-navigation" })).toEqual([]);
      });
    },
  );
});

test.describe("Product Detail", () => {
  test(
    "TC-SHOP-005 — Product detail: product information page shows correct data",
    { tag: ["@P2"] },
    async ({ productsPage, productDetailPage }) => {
      await allure.epic("Shopping");
      await allure.feature("Product Detail");
      await allure.story("View product info");
      await allure.severity(Severity.MINOR);

      let card = { name: "", price: 0 };

      await test.step("1. Navigate to the Products page", async () => {
        await productsPage.open();
      });

      await test.step('2. Click "View Product" for the first product', async () => {
        card = await productsPage.openProductDetails(0);
        await productDetailPage.assertOnPage();
      });

      await test.step("3. Expected: name, category, price, availability, condition, brand are non-empty; Add to cart is present", async () => {
        await productDetailPage.assertAllFieldsPopulated();
      });

      await test.step("Expected: the details match the product card that was clicked", async () => {
        const details = await productDetailPage.getDetails();
        expect(details.name).toBe(card.name);
        expect(details.price).toBe(card.price);
      });
    },
  );
});

test.describe("Products API", () => {
  test(
    "TC-SHOP-006 — API: GET /api/productsList returns a valid product list",
    { tag: ["@P1", "@api"] },
    async ({ shopApi }) => {
      await allure.epic("API");
      await allure.feature("Products API");
      await allure.story("List all products");
      await allure.severity(Severity.CRITICAL);

      let body!: ProductsResponse;

      await test.step("1-2. Send GET /api/productsList and parse the JSON response", async () => {
        body = await shopApi.getProducts();
      });

      await test.step("Expected: responseCode equals 200", async () => {
        expect(body.responseCode).toBe(200);
      });

      await test.step("Expected: products is an array with at least one element", async () => {
        expect(Array.isArray(body.products), "products is an array").toBe(true);
        expect(body.products.length).toBeGreaterThan(0);
      });

      await test.step("Expected: each product has id, name, price, brand, category", async () => {
        for (const product of body.products) {
          expect(product.id, `id of ${product.name}`).toBeTruthy();
          expect(product.name, `name of product ${product.id}`).toBeTruthy();
          expect(product.price, `price of product ${product.id}`).toBeTruthy();
          expect(product.brand, `brand of product ${product.id}`).toBeTruthy();
          expect(
            product.category,
            `category of product ${product.id}`,
          ).toBeTruthy();
        }
      });

      await test.step("Expected: all id values are unique", async () => {
        const seenIds: number[] = [];
        for (const product of body.products) {
          expect(seenIds, `id ${product.id} appears more than once`).not.toContain(product.id);
          seenIds.push(product.id);
        }
      });
    },
  );

  test(
    "TC-SHOP-007 — API: POST /api/searchProduct returns matching results",
    { tag: ["@P1", "@api"] },
    async ({ shopApi }) => {
      await allure.epic("API");
      await allure.feature("Products API");
      await allure.story("Search products");
      await allure.severity(Severity.NORMAL);

      // Known site bug (same as TC-SHOP-002): the search API also matches the product category,
      // so it returns products without "top" in their name. test.fail() marks the test as
      // expected to fail; if the site fixes the bug, Playwright reports it so we notice.
      test.fail();
      const keyword = "top";
      let body!: ProductsResponse;

      await test.step(`1-2. Send POST /api/searchProduct with search_product=${keyword} and parse the JSON`, async () => {
        body = await shopApi.searchProducts(keyword);
      });

      await test.step("Expected: responseCode equals 200", async () => {
        expect(body.responseCode).toBe(200);
      });

      await test.step("Expected: products array is non-empty", async () => {
        expect(Array.isArray(body.products), "products is an array").toBe(true);
        expect(body.products.length).toBeGreaterThan(0);
      });

      await test.step(`Expected: every product name contains "${keyword}" (case-insensitive)`, async () => {
        const names = body.products.map((product) => product.name);
        const notMatching = names.filter(
          (name) => !name.toLowerCase().includes(keyword),
        );
        expect(
          notMatching,
          `products whose name does not contain "${keyword}"`,
        ).toEqual([]);
      });
    },
  );

  test(
    "TC-SHOP-008 — API: POST /api/searchProduct with missing parameter returns 400",
    { tag: ["@P2", "@api"] },
    async ({ shopApi }) => {
      await allure.epic("API");
      await allure.feature("Products API");
      await allure.story("Missing parameter");
      await allure.severity(Severity.MINOR);

      let body!: ErrorResponse;

      await test.step("1-2. Send POST /api/searchProduct with an empty body and parse the JSON", async () => {
        body = await shopApi.searchProductsWithoutKeyword();
        // The API reports errors in the body only; the HTTP status stays 200.
      });

      await test.step("Expected: responseCode equals 400", async () => {
        expect(body.responseCode).toBe(400);
      });

      await test.step("Expected: message is present and describes the missing parameter", async () => {
        expect(body.message).toContain("search_product parameter is missing");
      });
    },
  );
});

test.describe("Newsletter", () => {
  test(
    "TC-SHOP-009 — Subscription: subscribing from the footer shows a success message",
    { tag: ["@P2"] },
    async ({ shopHomePage, user }) => {
      await allure.epic("Marketing");
      await allure.feature("Newsletter");
      await allure.story("Footer subscription");
      await allure.severity(Severity.MINOR);

      // Guest visitor: the authenticatedShopPage fixture is not used; `user` only supplies a unique email.

      await test.step("1. Navigate to the home page", async () => {
        await shopHomePage.open();
        await expect(shopHomePage.loggedInAs).toBeHidden();
      });

      await test.step("2. Scroll to the Subscription section in the footer", async () => {
        await shopHomePage.scrollToSubscription();
      });

      await test.step("3-4. Enter a valid email and click the subscribe arrow", async () => {
        await shopHomePage.subscribe(user.email);
      });

      await test.step('Expected: "You have been successfully subscribed!" is visible', async () => {
        await shopHomePage.assertSubscribed();
      });

      await test.step("Expected: the subscription input is cleared", async () => {
        await shopHomePage.assertSubscriptionInputCleared();
      });
    },
  );
});

test.describe("Session", () => {
  test(
    "TC-SHOP-010 — Session: authenticated user is redirected away from the login page",
    { tag: ["@P2"] },
    async ({
      authenticatedShopPage: page,
      user,
      signupLoginPage,
      shopHomePage,
    }) => {
      await allure.epic("Auth");
      await allure.feature("Session");
      await allure.story("Redirect logged-in user");
      await allure.severity(Severity.MINOR);

      // Precondition: the authenticatedShopPage fixture registered `user` via the UI and is logged in;
      // the account is deleted via the API in test.afterEach.

      await test.step("1. With an authenticated page, navigate directly to /login", async () => {
        await signupLoginPage.navigateDirectly();
      });

      await test.step("2. Wait for navigation to settle", async () => {
        await page.waitForURL("/");
      });

      await test.step("Expected: the final URL is / (home page), not /login", async () => {
        await shopHomePage.assertOnPage();
        await expect(signupLoginPage.loginButton).toBeHidden();
      });

      await test.step('Expected: the navbar shows "Logged in as <username>"', async () => {
        await shopHomePage.assertLoggedInAs(user.name);
      });
    },
  );
});
