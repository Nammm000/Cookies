<template>
  <div class="wrapper">
    <h3>Cookie Tool</h3>

    <textarea v-model="cookieText" id="cookies-area"></textarea>

    <div class="buttons">
      <button @click="exportCookies">Export Cookies</button>
      <button @click="setCookies">Set Cookies</button>
      <button @click="removeCookies">Clear Cookies</button>
    </div>

    <p v-if="success" class="success">Success</p>
    <p v-if="error" class="error">Error</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"

const cookieText = ref("")
const success = ref(false)
const error = ref(false)
const isValidProtocol = ref(false)
const sitename = ref("")

function getCookies(url) {
  try {
    const parsed = new URL(url)
    const origin = parsed.origin

    chrome.cookies.getAll({ url: origin }, (cookies) => {
      if (!cookies || cookies.length === 0) {
        error.value = true
        return
      }

      let format = ""

      cookies.forEach((c) => {
        format += `${c.name}=${c.value};`
      })

      if (origin.includes("facebook")) format += "domain=.facebook.com"
      else if (origin.includes("twitter")) format += "domain=.twitter.com"
      else if (origin.includes("instagram")) format += "domain=.instagram.com"
      else if (origin.includes("youtube")) format += "domain=.youtube.com"
      else if (origin.includes("google")) format += "domain=.google.com"
      else {
        const match = origin.match(/[a-z0-9-]+\.[a-z]+$/)
        format += "domain=." + (match ? match[0] : parsed.hostname)
      }

      cookieText.value = format
      success.value = true
    })
  } catch (err) {
    console.error(err)
  }
}

function exportCookies() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    getCookies(tabs[0].url)
  })
}

function setCookies() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const url = new URL(tabs[0].url)
    const origin = url.origin

    const format = cookieText.value.replace(/\s/g, "")
    const cookies = format.split(";")

    const domain = cookies[cookies.length - 1].split("=")[1]

    cookies.slice(0, -1).forEach((item) => {
      const index = item.indexOf("=")
      if (index === -1) return

      const name = item.substring(0, index)
      const value = item.substring(index + 1)

      chrome.cookies.set({
        url: origin,
        name,
        value,
        domain
      })
    })

    chrome.tabs.reload(tabs[0].id)
    success.value = true
  })
}

function removeCookies() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const url = new URL(tabs[0].url)
    const origin = url.origin

    chrome.cookies.getAll({ url: origin }, (cookies) => {
      cookies.forEach((cookie) => {
        chrome.cookies.remove({
          url: origin + cookie.path,
          name: cookie.name
        })
      })
    })

    success.value = true
  })
}

onMounted(() => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    try {
      const parsed = new URL(tabs[0].url)

      isValidProtocol.value = ["http:", "https:"].includes(parsed.protocol)
      if (isValidProtocol.value) sitename.value = parsed.hostname
    } catch (err) {
      console.error(err)
    }
  })
})
</script>

<style>
.wrapper {
  width: 340px;
  padding: 10px;
}

textarea {
  width: 100%;
  height: 120px;
}

.buttons {
  margin-top: 10px;
  display: flex;
  gap: 5px;
}

button {
  flex: 1;
}

.success {
  color: green;
}

.error {
  color: red;
}
</style>