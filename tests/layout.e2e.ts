import { expect, test, type Locator } from '@playwright/test';

// 视口坐标能发现滚动回弹。跨屏操作则比较文档坐标，排除主动滚动的影响。
const position = (item: Locator, documentPosition = false) => item.evaluate((el, inDocument) => {
  const { x, y } = el.getBoundingClientRect();
  return [Math.round(x), Math.round(y + (inDocument ? window.scrollY : 0))];
}, documentPosition);

for (const [width, height] of [[1440, 1000], [768, 1024], [390, 844], [320, 700]]) {
  test.describe(width + 'px', () => {
    test.use({ viewport: { width, height }, isMobile: width < 700, hasTouch: width < 700 });

    test('连续加减、清空重量和筛选时，控件保持在原位', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('link', { name: '食物速查' }).click();
      await expect(page).toHaveURL(/#foods$/);
      await expect.poll(async () => (await position(page.locator('#foods')))[1]).toBeLessThan(120);
      const plus = page.getByRole('button', { name: '增加 10 克' });
      const fruit = page.getByRole('button', { name: '水果' });
      const weight = page.locator('#weight-food');
      const table = page.locator('.food-table');
      const before = await position(fruit);
      const tableStart = await position(table);
      const box = (await plus.boundingBox())!;
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      for (let i = 0; i < 3; i++) {
        if (width < 700) await page.touchscreen.tap(x, y);
        else await page.mouse.click(x, y);
      }
      await expect(weight).toHaveValue('130');
      await page.getByRole('button', { name: '减少 10 克' }).click();
      await expect(weight).toHaveValue('120');
      await weight.fill('');
      await expect(page.getByRole('alert')).toContainText('9999');
      expect(await position(table)).toEqual(tableStart);
      await page.getByRole('button', { name: '重置', exact: true }).click();
      await fruit.click();
      expect(await position(fruit)).toEqual(before);
      await page.getByRole('searchbox').fill('苹果');
      await expect(page.locator('tbody tr')).toHaveCount(1);
      expect(await position(fruit)).toEqual(before);
    });

    test('输入校验与营养提醒不移动预览和提交按钮', async ({ page }) => {
      await page.goto('/calculator');
      const submit = page.getByRole('button', { name: '生成一周计划' });
      const age = page.locator('#age');
      const next = page.locator('#height');
      const buttonStart = await position(submit, true);
      const fieldStart = await position(next, true);
      await age.fill('');
      await age.blur();
      await expect(page.locator('#age-note')).toContainText('18');
      await expect(page.locator('.macro-ring strong')).toHaveText('—');
      expect(await position(next, true)).toEqual(fieldStart);
      expect(await position(submit, true)).toEqual(buttonStart);
      await age.fill('30');
      const carbs = page.locator('select[name=bodyType]');
      await carbs.selectOption('endomorph');
      await expect(page.locator('.cautions')).toBeVisible();
      expect(await position(submit, true)).toEqual(buttonStart);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const atBottom = await position(submit);
      await carbs.selectOption('mesomorph');
      await expect(page.locator('.cautions')).toHaveCount(0);
      expect(await position(submit)).toEqual(atBottom);
    });

    test('切换星期、份量和全天换算不挤动相邻卡片', async ({ page }) => {
      await page.goto('/result?example=1');
      const list = page.locator('.exchange-grid');
      const below = page.locator('.compare');
      const start = await position(list, true);
      const compareStart = await position(below, true);
      for (const name of ['25 g', '全天', '50 g']) {
        const portion = page.getByRole('button', { name, exact: true });
        await portion.click();
        await expect(portion).toHaveAttribute('aria-pressed', 'true');
        expect(await position(list, true)).toEqual(start);
        expect(await position(below, true)).toEqual(compareStart);
      }
      await page.getByRole('button', { name: '全天' }).click();
      await page.getByRole('button', { name: /周三/ }).click();
      await expect(page.locator('.exchange h2')).toContainText('周三');
      expect(await position(below, true)).toEqual(compareStart);
    });
  });
}
