import { APIRequestContext } from "@playwright/test";
import { ShopUser } from "../data/testData";

export type Product = {
  id: number;
  name: string;
  price: string; // e.g. "Rs. 500"
  brand: string;
  category: { usertype: { usertype: string }; category: string };
};

export type ProductsResponse = {
  responseCode: number;
  products: Product[];
};

export type ErrorResponse = {
  responseCode: number;
  message: string;
};

/**
 * Wrapper around the automationexercise.com API (https://automationexercise.com/api_list).
 * Note: the API always answers HTTP 200 - the real result is the `responseCode` field in the body,
 * so tests check `responseCode`, not the HTTP status.
 */
export class ShopApiClient {
  constructor(private request: APIRequestContext) {}

  async getProducts(): Promise<ProductsResponse> {
    const response = await this.request.get("/api/productsList");
    return response.json();
  }

  async searchProducts(keyword: string): Promise<ProductsResponse> {
    const response = await this.request.post("/api/searchProduct", {
      form: { search_product: keyword },
    });
    return response.json();
  }

  /** Sends the search request with no search_product field at all (for the missing-parameter test). */
  async searchProductsWithoutKeyword(): Promise<ErrorResponse> {
    const response = await this.request.post("/api/searchProduct");
    return response.json();
  }

  async createAccount(user: ShopUser): Promise<void> {
    await this.request.post("/api/createAccount", {
      form: {
        name: user.name,
        email: user.email,
        password: user.password,
        title: user.title,
        birth_date: user.birthDay,
        birth_month: user.birthMonth,
        birth_year: user.birthYear,
        firstname: user.firstName,
        lastname: user.lastName,
        company: user.company,
        address1: user.address1,
        address2: user.address2,
        country: user.country,
        zipcode: user.zipcode,
        state: user.state,
        city: user.city,
        mobile_number: user.mobileNumber,
      },
    });
  }

  async deleteAccount(email: string, password: string): Promise<void> {
    await this.request.delete("/api/deleteAccount", { form: { email, password } });
  }

  /** true if the email and password belong to an existing account. */
  async verifyLogin(email: string, password: string): Promise<boolean> {
    const response = await this.request.post("/api/verifyLogin", { form: { email, password } });
    const body = await response.json();
    return body.responseCode === 200;
  }
}
