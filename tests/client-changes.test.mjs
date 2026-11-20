import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { PrismaClient } from "@prisma/client";
import { context } from "./helpers/context.mjs";
import { openBrowserTab } from "./helpers/cdp.mjs";
import {
  pointerClick,
  pressKey,
  selectWithKeyboard,
} from "./helpers/interaction.mjs";

const evidence = join(dirname(process.env.TEST_CONTEXT), "visual");
const submitButton = "document.querySelector('form [type=submit]')";
const visibleDialog = "document.querySelector('dialog[open]')";

async function browser(t, width = 1366, height = 768) {
  const tab = await openBrowserTab(context.cdp);
  await tab.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  t.after(async () => {
    await tab.close();
    assert.deepEqual(tab.errors, [], "No uncaught application errors");
  });
  return tab;
}

async function fillFields(tab, fields) {
  await tab.evaluate(`(() => {
    for (const [name, value] of Object.entries(${JSON.stringify(fields)})) {
      const element = document.querySelector('form').elements.namedItem(name);
      element.value = value;
      element.dispatchEvent(new Event('input', { bubbles: true }));
    }
  })()`);
}

async function screenshot(tab, name) {
  await mkdir(evidence, { recursive: true });
  const capture = await tab.send("Page.captureScreenshot", { format: "png" });
  await writeFile(
    join(evidence, `${name}.png`),
    Buffer.from(capture.data, "base64"),
  );
}

for (const width of [1366, 390])
  test(
    `native Predictor selections survive validation, unrelated edits, row changes and persistence at ${width}px`,
    { timeout: 90_000 },
    async (t) => {
      const tab = await browser(t, width, width === 390 ? 844 : 768);
      const db = new PrismaClient({ datasourceUrl: context.database, log: [] });
      t.after(() => db.$disconnect());
      const nativeEvents = [];
      const failedScripts = [];
      let savedId;
      tab.on("Network.loadingFailed", (event) => {
        if (event.type === "Script") failedScripts.push(event.errorText);
      });
      tab.on("Network.responseReceived", async ({ response, requestId }) => {
        if (
          response.url === `${context.origin}/api/submissions` &&
          response.status === 201
        ) {
          const body = await tab.send("Network.getResponseBody", { requestId });
          savedId = JSON.parse(body.body).submission.id;
        }
      });
      await tab.navigate(`${context.origin}/programs/mba/college-predictor`);
      await tab.waitFor(
        "document.querySelector('#exam-name-1').matches(':enabled')",
      );
      await tab.evaluate(
        "window.selectionEvents=[];for(const type of ['input','change'])document.addEventListener(type,event=>{if(event.target instanceof HTMLSelectElement)selectionEvents.push({type,value:event.target.value,trusted:event.isTrusted});},true)",
      );
      await selectWithKeyboard(tab, "#exam-name-1", "cat");
      await selectWithKeyboard(tab, "#predictor-specialization", "finance");
      await pointerClick(tab, submitButton);
      assert.equal(
        await tab.evaluate("document.activeElement.id"),
        "predictor-name",
      );
      assert.equal(await tab.evaluate(`!!${visibleDialog}`), false);
      await fillFields(tab, {
        fullName: "SYNTHETIC Native Selection",
        phone: "9999999999",
        currentCity: "Synthetic City",
      });
      await pointerClick(tab, submitButton);
      assert.equal(
        await tab.evaluate("document.activeElement.id"),
        "exam-score-1",
      );
      assert.equal(
        await tab.evaluate("document.querySelector('#exam-name-1').value"),
        "cat",
      );
      assert.equal(
        await tab.evaluate(
          "document.querySelector('#predictor-specialization').value",
        ),
        "finance",
      );
      await fillFields(tab, { "exams[0][score]": "0" });
      const addButton =
        "[...document.querySelectorAll('button')].find(button=>button.textContent.includes('Add another exam'))";
      for (let row = 2; row <= 5; row++) {
        await pointerClick(tab, addButton);
        await tab.waitFor(
          `document.querySelectorAll('select[name$="[exam]"]').length===${row}`,
        );
        await selectWithKeyboard(
          tab,
          `#exam-name-${row}`,
          row === 5 ? "other" : "xat",
        );
        await fillFields(tab, { [`exams[${row - 1}][percentile]`]: "75" });
      }
      assert.equal(await tab.evaluate(`(${addButton}).disabled`), true);
      await tab.evaluate(`(${addButton}).click()`);
      assert.equal(
        await tab.evaluate(
          "document.querySelectorAll('select[name$=\"[exam]\"]').length",
        ),
        5,
      );
      await selectWithKeyboard(tab, "#predictor-specialization", "other");
      await pointerClick(tab, submitButton);
      assert.equal(
        await tab.evaluate("document.activeElement.id"),
        "exam-other-5",
      );
      await fillFields(tab, {
        "exams[4][otherExamName]": "Synthetic entrance exam",
      });
      await pointerClick(tab, submitButton);
      assert.equal(
        await tab.evaluate("document.activeElement.id"),
        "predictor-specialization-other",
      );
      await fillFields(tab, {
        otherSpecialization: "Synthetic specialization",
      });
      await pointerClick(
        tab,
        "document.querySelector('#exam-name-3').closest('fieldset').querySelector('button')",
      );
      assert.equal(
        await tab.evaluate("document.querySelector('#exam-name-5').name"),
        "exams[3][exam]",
      );
      await selectWithKeyboard(tab, "#exam-name-1", "xat");
      await selectWithKeyboard(tab, "#exam-name-1", "cat");
      await pointerClick(tab, submitButton);
      await tab.waitFor(`!!${visibleDialog}`);
      await tab.waitFor(
        "document.querySelector('form').getAttribute('aria-busy')==='false'",
      );
      for (let attempt = 0; !savedId && attempt < 40; attempt++)
        await new Promise((resolve) => setTimeout(resolve, 50));
      assert.ok(savedId, "Confirmation follows an actual saved submission");
      const [record] =
        await db.$queryRaw`SELECT details FROM mba_predictor WHERE id = ${savedId}::uuid`;
      assert.deepEqual(record.details.exams, [
        { exam: "cat", score: 0 },
        { exam: "xat", percentile: 75 },
        { exam: "xat", percentile: 75 },
        {
          exam: "other",
          otherExamName: "Synthetic entrance exam",
          percentile: 75,
        },
      ]);
      assert.equal(record.details.preferredSpecialization, "other");
      assert.equal(
        record.details.otherSpecialization,
        "Synthetic specialization",
      );
      nativeEvents.push(...(await tab.evaluate("selectionEvents")));
      assert.ok(
        nativeEvents.length > 10 &&
          nativeEvents.every((event) => event.trusted),
        "Selections use trusted native events, never select.value assignment",
      );
      assert.deepEqual(failedScripts, []);
      const suffix = width === 1366 ? "" : `-${width}`;
      await screenshot(tab, `predictor-native-selection-success${suffix}`);
      await writeFile(
        join(evidence, `native-selection-events${suffix}.json`),
        JSON.stringify(nativeEvents, null, 2),
      );
    },
  );

test(
  "affected layouts fit the requested viewports and expose labeled form inputs immediately",
  { timeout: 120_000 },
  async (t) => {
    const tab = await browser(t);
    const pages = {
      home: "/",
      about: "/about",
      mba: "/programs/mba",
      predictor: "/programs/mba/college-predictor",
      mentor: "/programs/mba/talk-to-mentor",
    };
    const measurements = [];
    for (const [width, height] of [
      [390, 844],
      [768, 1024],
      [1366, 768],
      [1440, 900],
    ]) {
      await tab.send("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: false,
      });
      for (const [name, route] of Object.entries(pages)) {
        await tab.navigate(context.origin + route);
        assert.equal(
          await tab.evaluate(
            "document.documentElement.scrollWidth <= innerWidth",
          ),
          true,
          `${name} ${width}: no horizontal overflow`,
        );
        if (["predictor", "mentor"].includes(name)) {
          await tab.waitFor(
            "document.querySelector('form input').matches(':enabled')",
          );
          if (width === 1366)
            assert.equal(
              await tab.evaluate(
                "(()=>{const input=document.querySelector('form input');const rect=input.getBoundingClientRect();return input.labels.length>0 && rect.top>=document.querySelector('header').getBoundingClientRect().bottom && rect.bottom<innerHeight})()",
              ),
              true,
              `${name}: labeled input is inside the initial desktop viewport`,
            );
        }
        measurements.push({
          name,
          width,
          height,
          firstInputTop: await tab.evaluate(
            "document.querySelector('form input')?.getBoundingClientRect().top ?? null",
          ),
        });
        if (name === "about") {
          const brandLineCount = await tab.evaluate(
            "(()=>{const heading=document.querySelector('h1');const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const node=walker.currentNode;const start=node.textContent.indexOf('collegefaqs.com');if(start>=0){const range=document.createRange();range.setStart(node,start);range.setEnd(node,start+'collegefaqs.com'.length);return range.getClientRects().length}}return 0})()",
          );
          assert.equal(
            brandLineCount,
            1,
            `About ${width}: the brand name remains on one line`,
          );
        }
        await screenshot(tab, `${name}-${width}x${height}`);
        if (name === "about" && width >= 768) {
          for (const section of ["principles-title", "support-title"]) {
            await tab.evaluate(
              `document.getElementById('${section}').scrollIntoView({block:'start',behavior:'instant'})`,
            );
            const cards = await tab.evaluate(
              `(()=>{const section=document.getElementById('${section}').closest('section');return [...section.querySelectorAll('li,article')].map(element=>element.getBoundingClientRect().toJSON())})()`,
            );
            assert.equal(cards.length, 4);
            assert.equal(cards[0].top, cards[1].top);
            assert.equal(cards[2].top, cards[3].top);
            assert.ok(cards[2].top > cards[0].top);
            if (width >= 1366)
              assert.ok(
                cards.every((rect) => rect.top >= 72 && rect.bottom <= height),
                "All four complete descriptions fit together below the header",
              );
            await screenshot(tab, `about-${section}-${width}x${height}`);
          }
        }
        if (name === "home" && width >= 1366) {
          await tab.evaluate(
            "document.getElementById('programs').scrollIntoView({block:'start',behavior:'instant'})",
          );
          const links = await tab.evaluate(
            "[...document.querySelectorAll('.program-card__link')].map(element=>element.getBoundingClientRect().bottom)",
          );
          assert.ok(
            Math.max(...links) - Math.min(...links) < 2,
            "Program CTAs align",
          );
          await screenshot(tab, `home-programs-${width}x${height}`);
        }
        if (name === "mba") {
          await tab.evaluate(
            "document.getElementById('mba-guidance-title').scrollIntoView({block:'start',behavior:'instant'})",
          );
          const guidance = await tab.evaluate(
            "(()=>{const section=document.getElementById('mba-guidance-title').closest('section');return {labels:[...section.querySelectorAll('li')].map(element=>element.textContent.trim()),links:[...section.querySelectorAll('a')].map(element=>element.getAttribute('href')),interactiveItems:section.querySelectorAll('li :is(button,a,input)').length}})()",
          );
          assert.deepEqual(guidance.labels, [
            "Enter Rank",
            "Confirm Category",
            "Confirm Budget",
            "Confirm City Choice",
            "Get Coupons",
            "Complete Application",
          ]);
          assert.deepEqual(guidance.links, [
            "/programs/mba/start-your-application",
          ]);
          assert.equal(guidance.interactiveItems, 0);
          await screenshot(tab, `mba-guidance-${width}x${height}`);
        }
      }
    }
    await writeFile(
      join(evidence, "viewport-measurements.json"),
      JSON.stringify(measurements, null, 2),
    );
  },
);

test(
  "sticky header, article anchors, desktop dropdowns and tool focus states remain usable",
  { timeout: 60_000 },
  async (t) => {
    const tab = await browser(t);
    await tab.navigate(context.origin + "/about");
    await pointerClick(
      tab,
      "document.querySelector('a[href=\"#principles-title\"]')",
    );
    await tab.waitFor("location.hash==='#principles-title'");
    await tab.waitFor(
      "Math.abs(document.querySelector('header').getBoundingClientRect().top)<1 && document.getElementById('principles-title').getBoundingClientRect().top>=document.querySelector('header').getBoundingClientRect().bottom",
    );
    const sidebarTop = await tab.evaluate(
      "document.querySelector('.content-on-this-page').getBoundingClientRect().top",
    );
    assert.ok(sidebarTop >= 72);
    const dropdown =
      "[...document.querySelectorAll('header button')].find(button=>button.textContent.includes('Programs'))";
    await tab.evaluate(`(${dropdown}).focus()`);
    await pressKey(tab, "Enter");
    await tab.waitFor(`(${dropdown}).getAttribute('aria-expanded')==='true'`);
    await pressKey(tab, "ArrowDown");
    assert.equal(
      await tab.evaluate("document.activeElement.getAttribute('href')"),
      "/programs/mba",
    );
    await pressKey(tab, "Escape");
    assert.equal(
      await tab.evaluate(`document.activeElement===(${dropdown})`),
      true,
    );
    await tab.navigate(context.origin + "/programs/mba");
    const tools = await tab.evaluate(
      "[...document.querySelectorAll('a.mba-tool-card')].map(element=>element.getAttribute('href'))",
    );
    assert.equal(tools.length, 6);
    for (const destination of tools) {
      const position = await tab.evaluate(
        `(()=>{const card=document.querySelector('a[href="${destination}"].mba-tool-card');card.scrollIntoView({block:'center',behavior:'instant'});const rect=card.getBoundingClientRect();return {x:rect.x+rect.width/2,y:rect.y+rect.height/2}})()`,
      );
      await tab.send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        ...position,
      });
      await tab.waitFor(
        `getComputedStyle(document.querySelector('a[href="${destination}"].mba-tool-card')).backgroundColor==='rgb(27, 29, 33)'`,
      );
      if (destination === tools[0])
        await screenshot(tab, "mba-tool-pointer-hover");
      await tab.evaluate(
        `document.querySelector('a[href="${destination}"].mba-tool-card').focus()`,
      );
      await tab.send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: 1,
        y: 1,
      });
      await tab.waitFor(
        "getComputedStyle(document.activeElement).backgroundColor==='rgb(27, 29, 33)'",
      );
      const colors = await tab.evaluate(
        `(()=>{const card=document.activeElement;return {background:getComputedStyle(card).backgroundColor,color:getComputedStyle(card).color,text:getComputedStyle(card.querySelector('p')).color,arrow:getComputedStyle(card.querySelector('.mba-tool-card__arrow')).color,focus:card.matches(':focus-visible'),outline:getComputedStyle(card).outlineStyle}})()`,
      );
      assert.equal(colors.background, "rgb(27, 29, 33)");
      assert.equal(colors.color, "rgb(255, 255, 255)");
      assert.equal(colors.arrow, colors.color);
      assert.equal(colors.focus, true);
      assert.notEqual(colors.outline, "none");
      if (destination === tools.at(-1))
        await screenshot(tab, "mba-tool-keyboard-focus");
      await pressKey(tab, "Tab");
    }
  },
);

test("mobile program dropdowns close on navigation and keep focus visible after Escape and resize", async (t) => {
  const tab = await browser(t, 390, 844);
  const trigger = "document.querySelector('.mobile-nav-trigger')";
  for (const width of [390, 768]) {
    await tab.send("Emulation.setDeviceMetricsOverride", {
      width,
      height: 1024,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await tab.navigate(context.origin + "/");
    await pointerClick(tab, trigger);
    await tab.waitFor(`(${trigger}).getAttribute('aria-expanded')==='true'`);
    await pointerClick(
      tab,
      "document.querySelector('#mobile-site-navigation button[aria-controls=mobile-nav-programs]')",
    );
    await pointerClick(
      tab,
      "document.querySelector('#mobile-nav-programs a[href=\"/programs/mba\"]')",
    );
    await tab.waitFor("location.pathname==='/programs/mba'");
    await tab.waitFor(`(${trigger}).getAttribute('aria-expanded')==='false'`);
    await pointerClick(tab, trigger);
    await pressKey(tab, "Escape");
    await tab.waitFor(`document.activeElement===(${trigger})`);
    await pointerClick(tab, trigger);
    await tab.send("Emulation.setDeviceMetricsOverride", {
      width: 1366,
      height: 768,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await tab.waitFor(
      "document.activeElement.matches('header .site-brand') && !document.body.classList.contains('nav-open')",
    );
  }
});

test(
  "approved About figures, hero source, WhatsApp contact and Predictor follow-up copy remain consistent",
  { timeout: 90_000 },
  async (t) => {
    const tab = await browser(t);
    for (const [width, height] of [
      [390, 844],
      [768, 1024],
      [1024, 768],
      [1366, 768],
      [1440, 900],
    ]) {
      await tab.send("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await tab.navigate(context.origin + "/about");
      const about = await tab.evaluate(`(() => {
      const page = document.querySelector('.about-page');
      const image = page.querySelector('.about-hero__visual img');
      return {
        text: page.textContent,
        statistics: [...page.querySelectorAll('dl > div')].filter(item => /Institutions|Students/.test(item.querySelector('dt').textContent)).map(item => item.querySelector('dd').textContent.trim()),
        hero: { src: image.src, width: image.width, height: image.height },
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    })()`);
      assert.equal((about.text.match(/1,000\+/g) ?? []).length, 4);
      assert.ok(
        !about.text.includes("1000 +") &&
          !about.text.includes("1,500+") &&
          !about.text.includes("500+"),
      );
      assert.deepEqual(about.statistics, ["1,000+", "1,000+"]);
      assert.equal(
        about.hero.src,
        "https://assets.collegefaqs.com/about-us/hero-image.png",
      );
      assert.ok(Math.abs(about.hero.width / about.hero.height - 4 / 3) < 0.01);
      assert.equal(about.overflow, false, `About/header fit at ${width}px`);
      const mobile = width < 1024;
      const trigger = "document.querySelector('.mobile-nav-trigger')";
      if (mobile) await pointerClick(tab, trigger);
      const contact = `document.querySelector('${mobile ? "#mobile-site-navigation" : ".site-nav"} a[href="https://wa.me/919934114786"]')`;
      await tab.waitFor(`(${contact}).getBoundingClientRect().width > 0`);
      const link = await tab.evaluate(`(() => {
      const link = ${contact};
      const rect = link.getBoundingClientRect();
      window.contactClicks = [];
      link.addEventListener('click', event => {
        window.contactClicks.push({ trusted: event.isTrusted, href: link.href });
        event.preventDefault();
      });
      return { text: link.innerText.split(String.fromCharCode(10)).map(part => part.trim()).filter(Boolean).join(' '), left: rect.left, right: rect.right };
    })()`);
      assert.equal(link.text, "WhatsApp");
      assert.ok(
        link.left >= 0 && link.right <= width,
        `Contact fits at ${width}px`,
      );
      if ([390, 1024, 1366].includes(width))
        await screenshot(tab, `whatsapp-${width}x${height}`);
      await pointerClick(tab, contact);
      if (mobile) {
        await tab.waitFor(
          `(${trigger}).getAttribute('aria-expanded')==='false'`,
        );
        await pointerClick(tab, trigger);
      }
      await pressKey(tab, "Tab");
      await tab.evaluate(`(${contact}).focus()`);
      assert.equal(
        await tab.evaluate(
          `(${contact}).matches(':focus-visible') && getComputedStyle(${contact}).outlineStyle !== 'none'`,
        ),
        true,
      );
      await pressKey(tab, "Enter");
      if (mobile)
        await tab.waitFor(
          `(${trigger}).getAttribute('aria-expanded')==='false'`,
        );
      assert.deepEqual(await tab.evaluate("window.contactClicks"), [
        { trusted: true, href: "https://wa.me/919934114786" },
        { trusted: true, href: "https://wa.me/919934114786" },
      ]);
    }
    await tab.navigate(context.origin + "/programs/mba/college-predictor");
    const explanation = await tab.evaluate(
      "document.querySelector('form .form-disclosure').textContent.replace(/\\s+/g, ' ').trim()",
    );
    assert.equal(
      explanation,
      "Fields marked * are required. Submitting this form sends your information to collegefaqs to generate your complete and personalized College Prediction report.",
    );
  },
);
