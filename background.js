// Service Worker captures soft context updates or dynamic framework routing loops
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    chrome.storage.local.get(tab.url, (data) => {
      const savedConfig = data[tab.url];
      if (savedConfig) {
        chrome.scripting.executeScript({
          target: { tabId: tabId },
          func: (title, emoji) => {
            if (title) document.title = title;
            if (emoji) {
              const canvas = document.createElement('canvas');
              canvas.height = 64;
              canvas.width = 64;
              const ctx = canvas.getContext('2d');
              ctx.font = '56px serif';
              ctx.fillText(emoji, 4, 52);

              let link = document.querySelector("link[rel~='icon']");
              if (!link) {
                link = document.createElement('link');
                link.rel = 'icon';
                document.head.appendChild(link);
              }
              link.href = canvas.toDataURL();
            }
          },
          args: [savedConfig.title || '', savedConfig.emoji || '']
        });
      }
    });
  }
});