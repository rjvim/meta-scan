/**
 * Service worker. One job: on a click of the toolbar icon, inject the panel
 * into the top frame of that tab, in the isolated world. Nothing from the
 * page is read or passed on.
 */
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
    await chrome.scripting.executeScript({
      target: { tabId, allFrames: false },
      files: ["panel.js"],
      world: "ISOLATED",
    });
    await markReady(tabId);
  } catch {
    // chrome://, the Web Store, a PDF viewer and similar pages refuse scripts.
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
