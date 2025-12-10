import { expect } from '@playwright/test';
import { test } from './my-test';
import logindata from './test-data/logins.json';

test('Login Environment Vars', async ({ page }) => {
  await page.goto('https://www.edgewordstraining.co.uk/webdriver2/');
  await page.getByRole('link', { name: 'Login To Restricted Area' }).click();
  await page.getByRole('row', { name: 'User Name?' }).locator('#username').click();
  await page.getByRole('row', { name: 'User Name?' }).locator('#username').fill(process.env.PWUSERNAME);
  await page.locator('#password').click();
  await page.locator('#password').fill(process.env.PWPASSWORD);
  await page.getByRole('link', { name: 'Submit' }).click();
  await expect(page.locator('h1')).toContainText('Add A Record To the Database');
});


for (const data of logindata) {
  test(`Data driven test using ${data.username}`, async ({ page }) => {
    await page.goto('https://www.edgewordstraining.co.uk/webdriver2/');
    await page.getByRole('link', { name: 'Login To Restricted Area' }).click();
    await page.getByRole('row', { name: 'User Name?' }).locator('#username').click();
    await page.getByRole('row', { name: 'User Name?' }).locator('#username').pressSequentially(data.username, {delay: 500})
    await page.locator('#password').click();
    await page.locator('#password').fill(data.password);
    await page.getByRole('link', { name: 'Submit' }).click();
    await expect(page.locator('h1')).toContainText('Add A Record To the Database');
  });
}

test('Login Project Parameters', async ({ page, person }) => {
  await page.goto('https://www.edgewordstraining.co.uk/webdriver2/');
  await page.getByRole('link', { name: 'Login To Restricted Area' }).click();
  await page.getByRole('row', { name: 'User Name?' }).locator('#username').click();
  await page.getByRole('row', { name: 'User Name?' }).locator('#username').pressSequentially(person, {delay: 500})
  await page.locator('#password').click();
  await page.locator('#password').fill('edgewords123');
  await page.getByRole('link', { name: 'Submit' }).click();
  await expect(page.locator('h1')).toContainText('Add A Record To the Database');
});