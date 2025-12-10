import { test, expect } from '@playwright/test';

//Local hooks apply to tests in this file
test.beforeEach(async({page})=>{
  await page.goto('https://www.google.com');
  console.log('Runs before each and every test in this file')
})

test.afterEach(async({page})=>{
  console.log('Runs after a/each test completes')
})

test.beforeAll(async({page})=>{
  await page.goto('https://www.bing.com');
  console.log('Runs once at start')
})

test.afterAll(async({page})=>{
  console.log('Runs once everything here has completed')
})


test('Waits', async ({ page }) => {
  //test.slow(); //Treble default test timeout
  test.setTimeout(10000); //This test has 10s (instead of config set or default 30s)
  //page.setDefaultTimeout(6000) //Default action timeout for this test only
  await page.goto('https://www.edgewordstraining.co.uk/webdriver2/');
  await page.getByRole('link', { name: 'Access Basic Examples Area' }).click();
  await page.getByRole('link', { name: 'Dynamic Content' }).click();

  

  await page.locator('#delay').click();
  await page.locator('#delay').fill('5');
  await page.getByRole('link', { name: 'Load Content' }).click();
  //await page.locator('#image-holder > img').click({timeout: 3000}); //Action timeout can be set per action
  // const loadingSpinner = page.locator('#spinner-holder > img');
  // await loadingSpinner.waitFor({state: 'hidden', timeout: 6000})
  await page.waitForSelector('#image-holder > img', { state: 'hidden', timeout: 6000 })
  await page.locator('#image-holder > img').click(); //Would normally pass, but low action timeout set in config file
  await page.getByRole('link', { name: 'Home' }).dblclick();
});

test("Waiting for a pop up window", async ({ page, context }) => {

  await page.goto("https://www.edgewordstraining.co.uk/webdriver2/docs/dynamicContent.html")

  //[a,b] = [10,20] - aray destructuring syntax will assign a=10 b=20
  //Below we discard the second promise return value - we only need the first which gets us a handle to the new page
  const [newSpawnedPage] = await Promise.all([ //When these two "future" actions complete return the new page fixture
    context.waitForEvent('page'),
    page.locator("#right-column > a[onclick='return popUpWindow();']").click()
  ])

  await page.waitForTimeout(2000); //Essentially a Thread.sleep(2000); - try to avoid this as other wait types can exit early if condition is met


  const closeBtn = newSpawnedPage.getByRole('link', { name: 'Close Window' })
  await closeBtn.click();

  await page.getByRole('link', { name: 'Load Content' }).click();

});

