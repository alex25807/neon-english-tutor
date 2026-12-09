"use strict";

const { createHandler } = require("./handler");
const { createYdbStore } = require("./ydbStore");

const LOGIN_INFO_URL = "https://login.yandex.ru/info?format=json";

async function fetchLoginInfo(token) {
  const res = await fetch(LOGIN_INFO_URL, {
    headers: { Authorization: `OAuth ${token}` },
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (!data || (data.id == null && !data.login)) return null;
  return { id: String(data.id ?? data.login), login: data.login ? String(data.login) : "" };
}

const handler = createHandler({
  store: createYdbStore(),
  fetchLoginInfo,
});

module.exports.handler = handler;
