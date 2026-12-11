type Credentials = {
  username: string;
  password: string;
};

type Product = {
  id: string;
  name: string;
};

type CheckoutCustomer = {
  firstName: string;
  lastName: string;
  postalCode: string;
};

// Public credentials shown on the Sauce Demo login page.
const demoPassword = 'secret_sauce';

export const demoUsers = {
  standard: { username: 'standard_user', password: demoPassword },
  lockedOut: { username: 'locked_out_user', password: demoPassword },
} satisfies Record<string, Credentials>;

export const products = {
  backpack: { id: 'sauce-labs-backpack', name: 'Sauce Labs Backpack' },
  bikeLight: { id: 'sauce-labs-bike-light', name: 'Sauce Labs Bike Light' },
} satisfies Record<string, Product>;

export const defaultCustomer: CheckoutCustomer = {
  firstName: 'John',
  lastName: 'Doe',
  postalCode: '12345',
};

export const checkoutCustomers: readonly CheckoutCustomer[] = [
  defaultCustomer,
  { firstName: 'Jane', lastName: 'Smith', postalCode: '67890' },
  { firstName: 'Jim', lastName: 'Beam', postalCode: '11111' },
];
