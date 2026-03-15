export const USERS = {
  valid_user: {
    username: 'standard_user',
    password: 'secret_sauce',
  },
  locked_user: {
    username: 'locked_out_user',
    password: 'secret_sauce',
  },
  problem_user: {
    username: 'problem_user',
    password: 'secret_sauce',
  },
  performance_user: {
    username: 'performance_glitch_user',
    password: 'secret_sauce',
  },
  invalid_user: {
    username: 'invalid_user',
    password: 'wrong_password',
  },
};

export const PRODUCTS = [
  'Sauce Labs Backpack',
  'Sauce Labs Bike Light',
  'Sauce Labs Bolt T-Shirt',
  'Sauce Labs Fleece Jacket',
  'Sauce Labs Onesie',
  'Test.allTheThings() T-Shirt (Red)',
];

export const CHECKOUT_INFO = {
  firstName: 'John',
  lastName: 'Doe',
  zip: '10001',
};

export const ERROR_MESSAGES = {
  locked_out: 'Epic sadface: Sorry, this user has been locked out.',
  invalid_credentials: 'Epic sadface: Username and password do not match any user in this service',
  missing_username: 'Epic sadface: Username is required',
  missing_password: 'Epic sadface: Password is required',
  missing_first_name: 'Error: First Name is required',
  missing_last_name: 'Error: Last Name is required',
  missing_zip: 'Error: Postal Code is required',
};
