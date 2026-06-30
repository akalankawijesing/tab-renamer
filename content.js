function applyCustomSettings() {
  const currentUrl = window.location.href;
  
  chrome.storage.local.get(currentUrl, (data) => {
    const savedConfig = data[currentUrl];
    if (savedConfig) {
      // Apply custom text titles
      if (savedConfig.title && document.title !== savedConfig.title) {
        document.title = savedConfig.title;
      }
      
      // Paint an emoji onto an isolated context canvas and cast it down as a Data URL
      if (savedConfig.emoji) {
        const canvas = document.createElement('canvas');
        canvas.height = 64;
        canvas.width = 64;
        const ctx = canvas.getContext('2d');
        ctx.font = '56px serif';
        ctx.fillText(savedConfig.emoji, 4, 52);

        let link = document.querySelector("link[rel~='icon']");
        if (!link) {
          link = document.createElement('link');
          link.rel = 'icon';
          document.head.appendChild(link);
        }
        if (link.href !== canvas.toDataURL()) {
          link.href = canvas.toDataURL();
        }
      }

      // Mutation Observer blocks SPA frameworks from wiping out modifications
      const observer = new MutationObserver(() => {
        if (savedConfig.title && document.title !== savedConfig.title) {
          document.title = savedConfig.title;
        }
      });
      const titleEl = document.querySelector('title');
      if (titleEl) {
        observer.observe(titleEl, { subtree: true, characterData: true, childList: true });
      }
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', applyCustomSettings);
} else {
  applyCustomSettings();
}