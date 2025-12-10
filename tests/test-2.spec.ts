import { test, expect } from '@playwright/test';

test.describe('A test suite', () => {
  test.setTimeout(25000); //Tests in this describe have 25s to run

  test.describe('An inner test suite', () => {
    //You could put local hooks here for this suite only

    test('test', {tag: '@RunMe'} ,async ({ page }) => {
      const slowExpect = expect.configure({ timeout: 7000 }); //"Special" local to this test version of expect that can be used with a different default timeout

      await page.goto('https://www.edgewordstraining.co.uk/webdriver2/');

      await page.getByRole('link', { name: 'Access Basic Examples Area' }).click();
      await page.getByRole('link', { name: 'Forms' }).click();

      await expect.soft(page).toHaveURL(/forms\.htmlX$/, { timeout: 10000 }) //Custom timeout for this step

      await expect(page.locator('#right-column > h1')).toHaveText('Forms'); //Both locator and text content can be retried

      await page.locator('#textInput').click({ position: { x: 1, y: 1 }, button: 'left' });
      await page.locator('#textInput').dblclick(); //Convenience double click method, or use clickCount options object property
      await page.locator('#textInput').fill('Hello World');

      await slowExpect(page.locator('#textInput')).toHaveValue('Hello World'); //Potentially wait 7s as defined above


      /* Image validation */
      //Will fail on first run, but will generate the "golden" sample/reference image for future runs
      await expect(page.locator('#textInput')).toHaveScreenshot('textbox.png', { //The "golden sample" in github is a Firefox image that has been renamed and cropped to the same size as chromium produces - it should fail when the test runs with chromium
        threshold: 0.9, //Allowable colour variance 0-1
        maxDiffPixelRatio: 0.9, //Allowable different pixels 0-1
        //maxDiffPixels : 100 //Exact number of pixel allowed to differ
      }) //Will still fail regardless if the image sizes don't match


      await page.locator('#textInput').fill('Steve Powell');
      //await page.locator('#textInput').clear();
      await page.locator('#textInput').press('Control+a'); //Select all text in text box
      await page.locator('#textInput').press('Backspace'); //Delete text - like a real user
      await page.locator('#textInput').pressSequentially('Hello', { delay: 250 }); //Slow typing, and sends "real" keypresses like a user
      await page.locator('#textInput').pressSequentially(' World');
      await page.locator('#textArea').click();
      await page.locator('#textArea').fill('multiline\ntext\nbox');
      await page.locator('#checkbox').click(); //Toggle the state
      await page.locator('#checkbox').check(); //Force on
      await page.locator('#checkbox').uncheck(); //Force off
      await page.locator('#select').selectOption('Selection Two');
      await page.locator('#three').check();
      await page.locator('#two').check();

      await expect(page.locator('input[type=radio]')).toHaveCount(3); //Count the radio buttons

      await page.getByRole('link', { name: 'Submit' }).click();
      await slowExpect.soft(page.locator('#textInputValue')).toContainText('Hello WorldXXXX');
      await page.getByRole('link', { name: 'Home' }).focus();

      //ARIA Snapshots can be good for verifying coarse page structure/content without worrying about every single DOM element.
      await expect(page.locator('#right-column')).toMatchAriaSnapshot(`
    - heading "Forms" [level=1]
    - paragraph: This form has an id of theForm.
    - table:
      - rowgroup:
        - row "Text Input with id/name textInput * Hello World":
          - cell "Text Input with id/name textInput *"
          - cell "Hello World":
            - textbox: Hello World
        - row "Text Area with id/name textArea":
          - cell "Text Area with id/name textArea"
          - cell:
            - textbox
        - row "Checkbox with id/name checkbox":
          - cell "Checkbox with id/name checkbox"
          - cell:
            - checkbox
        - row "Select with id/name select Selection One":
          - cell "Select with id/name select"
          - cell "Selection One":
            - combobox:
              - option "Selection One" [selected]
              - option "Selection Two"
              - option "Selection Three"
        - row "Radio buttons with id/name radio One Two Three":
          - cell "Radio buttons with id/name radio"
          - cell "One Two Three":
            - radio [checked]
            - text: ""
            - radio
            - text: ""
            - radio
            - text: ""
        - row "Password input with id/name password":
          - cell "Password input with id/name password"
          - cell:
            - textbox
        - row "File selector with id/name file Choose File":
          - cell "File selector with id/name file"
          - cell "Choose File":
            - button "Choose File"
        - row "Submit Clear":
          - cell
          - cell "Submit Clear":
            - link "Submit":
              - /url: "#"
            - link "Clear":
              - /url: "#"
        - row "* Mandatory field.":
          - cell "* Mandatory field."
    `);

    });


    test('drag drop slider', async ({ page, browserName }) => {
      test.skip(browserName==='webkit', 'Dont run this on webkit');
      await page.goto('https://www.edgewordstraining.co.uk/webdriver2/docs/cssXPath.html')

      await page.locator('#apple').scrollIntoViewIfNeeded();
      //Dragging 'outside' of an element normally fails due to 'actionability' checks. force:true tells Playwright just to do the action skipping any checks.
      await page.dragAndDrop('#slider a', '#slider a', { targetPosition: { x: 100, y: 0 }, force: true }) //While this moves the gripper it wont change the size of the apple - this is due to the JS on the page that does the resizing not firing properly for large movements
      //So instead do lots of little jumps. Just make sure that you 'jump' far enough to get 'outside' the gripper each time
      // await page.dragAndDrop('#slider a', '#slider a', { targetPosition: { x: 20, y: 0 }, force: true })
      // await page.dragAndDrop('#slider a', '#slider a', { targetPosition: { x: 20, y: 0 }, force: true })
      // await page.dragAndDrop('#slider a', '#slider a', { targetPosition: { x: 20, y: 0 }, force: true })
      // await page.dragAndDrop('#slider a', '#slider a', { targetPosition: { x: 20, y: 0 }, force: true })

      //We should probably write a custom function for this 'lots of little jumps' drag and drop... e.g. 
      //   await customSmoothDrag(page, '#slider a', 200, 5); //ToDo: write this function. 200 is the distance to move, 5 is the number of "jumps"

      await page.dragAndDrop('#slider a', '#slider a', { targetPosition: { x: 100, y: 0 }, force: true, steps: 20 }) //But as of PW1.57 there's no need to do even that! Just define a number of steps to interpolate over.
    })

  })

  test('Capturing Text', async ({ page }) => {
    await page.goto("https://www.edgewordstraining.co.uk/webdriver2/docs/forms.html");
    await page.locator('#textInput').fill("Hello World");

    let textPromise = page.locator('#right-column').textContent();
    console.log("Without 'await'ing textContent() you get a 'promise' of the future text, not the actual text");
    console.log(textPromise);

    let rightColText = await page.locator('#right-column').textContent(); //Includes whitespace in HTML file

    console.log("The right column text is with textContent is: " + rightColText);

    rightColText = await page.locator('#right-column').innerText(); //Captures text after browser layout has happened (eliminating most whitespace)

    console.log("The right column text is with innertext is: " + rightColText);

    let textBoxText: string = await page.locator('#textInput').textContent() ?? ""; //TS: if textContent() returns null, retuen empty string "" instead
    console.log("The text box contains" + textBoxText); //blank as <input> has no inner text

    //Using generic $eval to get the browser to return the INPUT text
    //This will *not* retry or wait
    textBoxText = await page.$eval('#textInput', (el: HTMLInputElement) => el.value); //el is an in browser HTML element - not a Playwright object at all.
    console.log("The text box actually contains: " + textBoxText);

    await page.$eval('#textInput', elm => {
      console.log(typeof (elm)); //Writes to browser's console! Not NodeJS console.
    });

    await page.locator('#textInput').evaluate(elm => { //using locator().evaluate() the locator will be retried if no element found
      console.log(elm); //Also outputs to browser console.
    });

    expect(textBoxText).toBe("Hello World");
    await expect(page).toHaveTitle("Forms", { timeout: 5000 }) //Override global config with a custom expect timeout
  });

  test('Generic methods', { tag: ['@RunMe', '@Smoke'] }, async ({ page }) => {

    await page.goto("https://www.edgewordstraining.co.uk/webdriver2/docs/forms.html")

    const menuLinks = await page.$$eval('#menu a', (links) => links.map((link) => link.textContent))
    console.log(`There are ${menuLinks.length} links`)

    console.log("The link texts are:")

    for (const iterator of menuLinks) {
      console.log(iterator?.trim())
    }
    //$eval and $$eval DONT retry. If the locator doesnt find a matching element(s) then you get null.

    //Preferred - using retry-able Playwright locators
    const preferredLinks = await page.locator('#menu a').all();
    for (const elm of preferredLinks) {
      // const elmtext = await elm.textContent();
      // const elmtexttrimmed = elmtext?.trim(); //Combine these two steps below
      console.log(`${await elm.textContent().then(text => { return text?.trim() })}`)
    }
  });

});