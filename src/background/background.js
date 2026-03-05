chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "GET_COOKIES") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const url = tabs[0].url

      chrome.cookies.getAll({ url: url }, (cookies) => {
        sendResponse({ cookies })
      })
    })

    return true
  }
})