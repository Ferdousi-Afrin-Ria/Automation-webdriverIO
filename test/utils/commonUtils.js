import { exec } from 'child_process';
import { promisify } from 'util';
import SSH from 'simple-ssh';
import { createRequire } from 'module';

const execAsync = promisify(exec);
class commonutils {
  async doClick(element, timeout) {
    await element.waitForDisplayed({ timeout: timeout });
    await element.click();
  }

  loadJson(relativePath) {
    const require = createRequire(import.meta.url);
    try {
      return require(relativePath);
    } catch (err) {
      throw new Error(`Failed to load JSON from "${relativePath}": ${err.message}`);
    }
  }
  async doGetText(element, timeout = 10000) {
    await expect(element).toBeDisplayed({ timeout });   // waits + asserts
    return await element.getText();
  }
  async doInputText(element, value) {
    await element.setValue(value);
  }
  async getBack() {
    await driver.back();
  }
  async doWaitUntil(conditionFn, timeout, message) {
    await browser.waitUntil(async function () {
      return await conditionFn();
      // const res = await element.isDisplayed();
      // return res === true
    }, {
      timeout, timeoutMessage: message
    });
  }
  async doClearValue(element, timeout) {
    await element.isDisplayed({ timeout: timeout });
    await element.clearValue();
  }
  async doDisplayed(element, timeout) {
    return await element.isDisplayed({ timeout: timeout });
  }
  async doSelected(element, timeout) {
    return await element.isSelected({ timeout: timeout });
  }
  async doLongPress(element) {
    await browser.performActions([
      {
        type: "pointer",
        id: "finger1",
        parameters: { pointerType: "touch" },
        actions: [
          { type: "pointerMove", origin: element, duration: 0, x: 0, y: 0 },
          { type: "pointerDown", button: 0 },
          { type: "pause", duration: 700 },
          { type: "pointerUp", button: 0 }
        ]
      }
    ]);
  }
  async doLongSwap(element) {
    const source = element;
    const windowSize = await driver.getWindowSize();

    await browser.action('pointer', { parameters: { pointerType: 'touch' } })
      .move({ origin: source })
      .down()
      .pause(1000)
      .move({ x: 10, y: 0 }) // Slight move to trigger drag if needed
      .move({ x: -windowSize.width, y: 0 }) // Swipe left across the screen
      .up()
      .perform();
  }
  async dragAndDrop(sourceElement, targetElement) {
    const source = await $(sourceElement);
    const target = await $(targetElement);
    await browser.action('pointer', { parameters: { pointerType: 'touch' } })
      .move({ origin: source })  // Move to the source element
      .down()                    // Press and hold (touch)
      .move({ origin: target })  // Move to the target element
      .up()                      // Release the touch
      .perform();
  }

  async executeCommand(command) {
    try {
      console.log(`Executing command: ${command}`);
      const { stdout, stderr } = await execAsync(command);

      if (stderr) {
        console.error(`Command stderr: ${stderr}`);
      }

      return stdout;
    } catch (error) {
      console.error(`Error executing command: ${error.message}`);
      throw error;
    }
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async getResponseOfCommand(cmd, host, user, pass) {
    return new Promise((resolve, reject) => {
      const ssh = new SSH({
        host: host,
        user: user,
        pass: pass
      });

      let output = '';
      let error = '';

      ssh.exec(cmd, {
        out: function (stdout) {
          output += stdout;
        },
        err: function (stderr) {
          error += stderr;
        }
      }).start();

      // Set a timeout to disconnect after exactly 14 seconds
      setTimeout(() => {
        if (!ssh._ended) {
          console.log('Disconnecting SSH after 14 seconds...');
          ssh.end();
          resolve(output.trim());
        }
      }, 14000); // 14 seconds timeout

      // Handle any errors during execution
      ssh.on('error', (err) => {
        reject(new Error(`SSH Error: ${err.message}`));
      });
    });
  }
  async swipeLeft() {
    const { width, height } = await driver.getWindowSize();
    const anchor = height / 2;
    const startPoint = width * 0.9;
    const endPoint = width * 0.1;

    await browser.action('pointer', { parameters: { pointerType: 'touch' } })
      .move({ duration: 0, x: startPoint, y: anchor })
      .down({ button: 0 })
      .pause(100)
      .move({ duration: 600, x: endPoint, y: anchor })
      .up({ button: 0 })
      .perform();
  }

  /**
   * Swipe left using ADB input (use when Appium gesture injection fails on device).
   * Note: May fail with INJECT_EVENTS permission on some devices/Android versions.
   * @param {string} [deviceSerial] - Device UDID for adb -s (e.g. from driver.capabilities['appium:udid']).
   */
  async swipeLeftAdb(deviceSerial) {
    const { width, height } = await driver.getWindowSize();
    const centerY = Math.floor(height / 2);
    const startX = Math.floor(width * 0.85);
    const endX = Math.floor(width * 0.15);
    const durationMs = 350;
    const adbCmd = deviceSerial
      ? `adb -s ${deviceSerial} shell input swipe ${startX} ${centerY} ${endX} ${centerY} ${durationMs}`
      : `adb shell input swipe ${startX} ${centerY} ${endX} ${centerY} ${durationMs}`;
    await this.executeCommand(adbCmd);
  }

  /**
   * Swipe left by scrolling the given element (e.g. ViewPager).
   * Uses mobile: scrollGesture with elementId.
   * @param {string} resourceId - Full resource-id (e.g. 'com.brotecs.phoring:id/viewPager').
   */
  async swipeLeftOnElement(resourceId) {
    const element = await $(`android=new UiSelector().resourceId("${resourceId}")`);
    await driver.execute("mobile: scrollGesture", {
      elementId: element.elementId,
      direction: "left",
      percent: 0.8,
    });
  }

  /**
   * Try to go to next marketing slide: first swipe on ViewPager, on failure try tapping Next/Skip button.
   * @param {string} viewPagerId - Resource-id of the ViewPager.
   * @param {string[]} [nextButtonTexts] - Optional list of button texts to try (e.g. ["Next", "Skip", "Continue", "Get started"]).
   * @returns {Promise<'swipe'|'tap'|null>} - 'swipe' or 'tap' if successful, null if both failed.
   */
  async goToNextSlide(viewPagerId, nextButtonTexts = ["Continue and Agree", "Next", "Skip", "Continue", "Get started", "Get Started"]) {
    try {
      await this.swipeLeftOnElement(viewPagerId);
      return "swipe";
    } catch (e) {
      for (const text of nextButtonTexts) {
        try {
          const btn = await $(`android=new UiSelector().text("${text}")`);
          if (await btn.isDisplayed()) {
            await btn.click();
            return "tap";
          }
        } catch (_) { }
        try {
          const btn = await $(`android=new UiSelector().textContains("${text}")`);
          if (await btn.isDisplayed()) {
            await btn.click();
            return "tap";
          }
        } catch (_) { }
      }
    }
    return null;
  }
}

export default new commonutils();
