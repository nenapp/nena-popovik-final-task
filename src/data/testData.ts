//We define the User class here

export type ShopUser = {
  title: "Mr" | "Mrs";
  name: string;
  email: string;
  password: string;
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
};

export type CardData = {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
};

// untill here
// below is a generation of a random user and his card
export function generateUser(): ShopUser {
  const unique = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return {
    title: "Mr",
    name: `QA User ${unique}`,
    email: `qa.user.${unique}@example.com`,
    password: "Test@12345",
    birthDay: "15",
    birthMonth: "6",
    birthYear: "1995",
    firstName: "John",
    lastName: "Tester",
    company: "TestCo",
    address1: "123 Main Street",
    address2: "Apt 4B",
    country: "Canada",
    state: "Ontario",
    city: "Toronto",
    zipcode: "M5V 2T6",
    mobileNumber: "4165550123",
  };
}

export function generateCard(user: ShopUser): CardData {
  return {
    nameOnCard: `${user.firstName} ${user.lastName}`,
    cardNumber: "4111111111111111",
    cvc: "123",
    expiryMonth: "12",
    expiryYear: "2030",
  };
}
