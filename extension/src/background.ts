/**
 * Service worker. One job: on a click of the toolbar icon, inject the panel
 * into the top frame of that tab, in the isolated world. Nothing from the
 * page is read or passed on.
 */
import type { PanelResult } from "./panel-result";

const TITLE = "MetaScan";
const BLOCKED_TITLE = "MetaScan cannot run on this page";
const BLOCKED_BADGE = "n/a";

async function markBlocked(tabId: number): Promise<void> {
  await chrome.action.setBadgeText({ tabId, text: BLOCKED_BADGE });
  await chrome.action.setTitle({ tabId, title: BLOCKED_TITLE });
}

async function markReady(tabId: number): Promise<void> {
  await chrome.action.setBadgeText({ tabId, text: "" });
  await chrome.action.setTitle({ tabId, title: TITLE });
}

export async function onActionClick(tab: chrome.tabs.Tab): Promise<void> {
  const tabId = tab.id;
  if (tabId === undefined) return;
  try {
    const [frame] = await chrome.scripting.executeScript<[], Promise<PanelResult>>({
      target: { tabId, allFrames: false },
      files: ["panel.js"],
      world: "ISOLATED",
    });
    // Chrome ran the script, but the page has no place for a panel (XML, SVG).
    if (frame?.result === "failed") await markBlocked(tabId);
    else await markReady(tabId);
  } catch {
    // chrome://, the Web Store and similar pages refuse scripts.
    try {
      await markBlocked(tabId);
    } catch {
      // the tab is gone
    }
  }
}

chrome.action.onClicked.addListener((tab) => {
  void onActionClick(tab);
});
