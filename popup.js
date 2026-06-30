document.addEventListener('DOMContentLoaded', () => {
  let selectedEmoji = '';
  const emojiButtons = document.querySelectorAll('.emoji-btn');

  // Handle Emoji Selection UI styling toggles
  emojiButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      emojiButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedEmoji = btn.getAttribute('data-emoji');
    });
  });

  // Handle Apply Changes Button Click Event
  document.getElementById('renameBtn').addEventListener('click', async () => {
    const newName = document.getElementById('tabName').value;
    
    // Grabs active window context information
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url) return;

    const targetUrl = tab.url;
    const updateData = {};

    if (newName) updateData.title = newName;
    if (selectedEmoji) updateData.emoji = selectedEmoji;

    if (newName || selectedEmoji) {
      chrome.storage.local.get(targetUrl, (result) => {
        const existing = result[targetUrl] || {};
        const updated = { ...existing, ...updateData };
        
        chrome.storage.local.set({ [targetUrl]: updated }, () => {
          // Immediately inject changes live onto the active page DOM
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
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
            args: [updated.title || '', updated.emoji || '']
          });
          window.close();
        });
      });
    }
  });
});