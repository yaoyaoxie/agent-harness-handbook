// Twikoo / 腾讯云开发 CloudBase 共享配置与兼容补丁。

// CloudBase 环境 ID（不是环境名称，也不是 HTTP 访问地址）。
// 注意：不要用 https://xxx.service.tcloudbase.com/twikoo 这种 HTTP 触发地址——
// CloudBase HTTP 网关会把请求包装成 { body, httpMethod, ... } 再传给函数，
// 而 Twikoo 云函数只认 SDK 直传的 event 格式，会导致所有请求都返回
// 「Twikoo 云函数运行正常，请参考…完成前端的配置」。
export const TWIKOO_ENV_ID = 'harness-forum-d8gq5gty47c89c481'
export const TWIKOO_SRC = (typeof window !== 'undefined' ? window.location.origin : '') + '/twikoo.all.min.js'

// twikoo 1.7.x 仍调用旧版 @cloudbase/js-sdk 的 auth.anonymousAuthProvider().signIn()，
// 但其打包的 SDK v4 已改名为 auth.signInAnonymously()。这里给 auth 对象桥接回旧 API，
// 否则 twikoo.init 直接抛 "anonymousAuthProvider is not a function"。
export function patchCloudbaseAuth() {
  // 已锁定 twikoo 1.7.24：其打包的 CloudBase SDK 自带 anonymousAuthProvider，无需桥接。
  // 注意切勿对 app.auth 做 .bind()——SDK v4 的 auth 是 Proxy 函数，取 .bind 会触发
  // "Did you mean: auth.init()?" 警告并返回 undefined，导致初始化崩溃。
}
