const assert = require("node:assert/strict");

module.exports = async function openBusinessCaseMenu(page) {
  const header = page.locator("header.pv-header");
  const mobile = !(await header.locator(".pv-topnav").isVisible());
  const toggle = header.locator('[aria-controls="pv-mobile-menu"]');
  const openPanel = async name => {
    if (mobile) await toggle.click();
    const menu = header.locator(mobile ? "#pv-mobile-menu" : ".pv-topnav");
    assert.equal(await menu.getByRole("link", { name: "Business Case", exact: true }).count(), 0);
    if (mobile) await menu.locator("summary").filter({ hasText: name }).click();
    else await menu.getByRole("button", { name, exact: true }).click();
  };

  await openPanel("PV Circulator");
  const topics = header.locator(mobile ? "#pv-mobile-menu details[open]" : "#pv-company-panel .pv-company-topics");
  await topics.waitFor();
  assert.deepEqual(await topics.getByRole("link").allTextContents(), ["PV Circulator", "Upcycling", "EasyCycle"]);
  await (mobile ? toggle : header.locator(".pv-panel-close")).click();

  await openPanel("Company");
  await topics.waitFor();
  assert.deepEqual(await topics.getByRole("link").allTextContents(), ["About us", "Our Solution", "Business Case", "Investors"]);
  assert.ok(await topics.evaluate(node => node.scrollWidth <= node.clientWidth));
  if (!mobile) {
    await topics.getByRole("link", { name: "Our Solution", exact: true }).focus();
    const preview = header.locator(".pv-company-content");
    await preview.getByRole("heading", { name: "Our Solution", exact: true }).waitFor();
    assert.deepEqual(await preview.locator("p").evaluateAll(nodes => nodes.map(p => getComputedStyle(p).fontSize)), ["16px", "16px"]);
  }
  const link = topics.getByRole("link", { name: "Business Case", exact: true });
  const url = new URL(await link.getAttribute("href"), page.url());
  assert.equal(url.pathname, "/business-case/");
  const query = new URL(page.url()).searchParams;
  for (const key of ["market", "panelsPerMonth"]) {
    if (query.has(key)) assert.equal(url.searchParams.get(key), query.get(key));
  }
  await link.focus();
  if (!mobile) await header.locator(".pv-company-content").getByRole("heading", { name: "Business Case", exact: true }).waitFor();
  return link;
};
