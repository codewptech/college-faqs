import assert from "node:assert/strict";

export async function pressKey(tab, key) {
  const codes = {
    Home: 36,
    End: 35,
    ArrowDown: 40,
    ArrowUp: 38,
    Enter: 13,
    Escape: 27,
    Tab: 9,
  };
  for (const type of ["keyDown", "keyUp"])
    await tab.send("Input.dispatchKeyEvent", {
      type,
      key,
      code: key,
      windowsVirtualKeyCode: codes[key],
      nativeVirtualKeyCode: codes[key],
      ...(key === "Enter" ? { text: "\r" } : {}),
    });
}

export async function pointerClick(tab, expression) {
  await tab.evaluate(
    `(${expression}).scrollIntoView({ block: 'center', behavior: 'instant' })`,
  );
  const measure = () =>
    tab.evaluate(`(() => {
    const element = ${expression};
    const rect = element.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, visible: rect.width > 0 && rect.height > 0 };
  })()`);
  let position = await measure();
  let stable = false;
  for (let attempt = 0; attempt < 20; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 25));
    const next = await measure();
    if (
      next.visible &&
      Math.abs(next.x - position.x) < 0.5 &&
      Math.abs(next.y - position.y) < 0.5
    ) {
      position = next;
      stable = true;
      break;
    }
    position = next;
  }
  assert.ok(stable, "Pointer target has a stable visible position");
  const target = await tab.evaluate(
    `(${expression}).contains(document.elementFromPoint(${position.x}, ${position.y}))`,
  );
  const ignoresPointer = await tab.evaluate(
    `(${expression}).matches(':disabled') && getComputedStyle(${expression}).pointerEvents === 'none'`,
  );
  assert.ok(target || ignoresPointer, "Enabled pointer target is not covered");
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"])
    await tab.send("Input.dispatchMouseEvent", {
      type,
      x: position.x,
      y: position.y,
      button: "left",
      clickCount: 1,
    });
}

export async function selectWithKeyboard(tab, selector, value) {
  const index = await tab.evaluate(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    element.scrollIntoView({ block: 'center', behavior: 'instant' });
    element.focus();
    return [...element.options].findIndex(option => option.value === ${JSON.stringify(value)});
  })()`);
  assert.ok(index >= 0, `Option ${value} exists`);
  await pressKey(tab, "Home");
  for (let option = 0; option < index; option++)
    await pressKey(tab, "ArrowDown");
  await pressKey(tab, "Tab");
  assert.equal(
    await tab.evaluate(
      `document.querySelector(${JSON.stringify(selector)}).value`,
    ),
    value,
  );
}
