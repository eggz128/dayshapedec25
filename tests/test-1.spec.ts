import { test, expect } from '@playwright/test';
test.describe.configure({mode: 'serial' })
test('test1', async ({ page }) => { //1st arg = test name. 2nd arg = the test code (in an async funtion)
  await page.goto('https://www.edgewordstraining.co.uk/webdriver2/');

  //Tool--->Find something on the page----------------------------->Do something with the found element
  //await page.getByRole('link', { name: 'Login To Restricted Area' }).click();
  await page.getByText('Login To Restricted Area').click();



  test.step('Login @RunMe', async () => {
    //-------------------------'Chained' locators. FInd this first---->Then inside find this
    const usernameField = page.getByRole('row', { name: 'User Name?' }).locator('#username'); //Can use a variable to reference the locator
    await usernameField.click(); //Element search is performed when an action (e.g. click) takes place. ALWAYS *await* actions.


    await page.locator('input:right-of(:text("User Name?"))') //Relative locators - find elements based on page layout (rather than DOM)
      .filter({ visible: true }) //Multiple matches, so filter down
      .nth(0) //Still multiple matches...pick the first (0th). .first() also exists
      .describe("Login Username Field") //Give a "friendly" name in the report.
      .fill('edgewords');


    await page.locator('css=#passwordXXX').click();
    //await page.locator('#password').fill('edgewords123');
    await page.locator('xpath=//*[@id="password"]').fill('edgewords123'); //XPath alternative. Prefer CSS (PW has CSS extensions to cover many XPath 'tricks')

    //await page.getByRole('link', { name: 'sub' }).click(); //name: looks for a sub-string match. Case insensitive.
    //await page.getByRole('link', { name: 'Sub', exact: true }).click(); //Fails as no link with only text 'Sub'
    await page.getByRole('link', { name: /sub.*/i }).click(); //Can use RegEx

  }, {box: true})





  //Assertions - "web first" i.e. both the find and text check will retry.
  await expect(page.getByRole('heading', { name: 'Add A Record To the Database' })).toBeVisible();
  await expect(page.locator('h1')).toContainText('Add A Record To the Database');
});

test('all products', {tag: ['@RunMe','@Smoke'] }, async ({ page }) => {

  await page.goto('https://www.edgewordstraining.co.uk/demo-site/');
  const newProducts = page.getByLabel('Recent Products');
  for (const prod of await newProducts.locator('h2:not(.section-title)').all()) { //gathers a collection of all() matching elements
    console.log(await prod.textContent()); //then loops over each individual matches logging the text
  }; //No need to await console, but you do need to await the locator. Or you will only get the "promise" of the text, not the actual text.

});


test('Locator Handler', async ({ page }) => {
  // Setup the handler.
  const cookieConsent = page.getByRole('heading', { name: 'Hej! You are in control of your cookies.' });
  await page.addLocatorHandler(
    cookieConsent, //Locator to watch out for
    async () => { //If spotted, what to do
      await page.getByRole('button', { name: 'Accept' }).click();
    }
    , //Optional arguments - can be omitted
    {
      times: 10, //How many times the locator may appear before the handler should stop handling the locator
      //By default Playwright will wait for the locator to no longer be visible before continuing with the test.
      noWaitAfter: false //this can be overridden however
    }
  );

  // Now write the test as usual. If at any time the cookie consent form is shown it will be accepted.
  await page.goto('https://www.ikea.com/');
  await page.getByRole('link', { name: "40 years of the IKEA meatball" }).click();
  await expect(page.getByRole('heading', { name: "40 years of having a ball" })).toBeVisible();

  //If you're confident the locator will no longer be found you can de-register the handler
  //await page.removeLocatorHandler(cookieConsent);
  //If the cookie consent form appears from here on it may cause issues with the test...
  await page.waitForTimeout(5000); //Big dumb wait before finishing the test
})