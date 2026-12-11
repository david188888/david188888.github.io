"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/locales";
import { readBrowserExclusion, saveBrowserExclusion } from "@/lib/analytics/browser-exclusion";
import styles from "./StatsDashboard.module.css";

export function BrowserExclusionControl({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const [excluded, setExcluded] = useState<boolean | null>(null);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    setExcluded(readBrowserExclusion());
    setChecked(true);
  }, []);

  function toggle() {
    if (excluded === null) return;
    setError(!saveBrowserExclusion(!excluded));
  }

  return (
    <div className={styles.settingBlock} aria-labelledby="browser-exclusion-title">
      <div className={styles.settingRow}>
        <div className={styles.settingCopy}>
          <div className={styles.settingTitleRow}>
            <h3 id="browser-exclusion-title" className={styles.settingTitle}>
              {en ? "Exclude your own visits" : "排除此浏览器的访问"}
            </h3>
            {checked && excluded !== null && (
              <span
                className={`${styles.statusPill} ${excluded ? styles.statusPillOk : styles.statusPillMuted}`}
              >
                {excluded ? (en ? "Excluded" : "已排除") : en ? "Counting" : "统计中"}
              </span>
            )}
          </div>
          <p className={styles.settingDesc} role="status">
            {!checked
              ? en
                ? "Checking this browser…"
                : "正在检查此浏览器…"
              : excluded === null
                ? en
                  ? "Cannot read this browser’s saved setting."
                  : "无法读取此浏览器的保存设置。"
                : excluded
                  ? en
                    ? "This browser is excluded from future analytics collection."
                    : "此浏览器已排除：后续访问不再发送统计。"
                  : en
                    ? "This browser is not excluded. Visits to the live site may be counted."
                    : "此浏览器尚未排除：访问正式网站可能计入统计。"}
          </p>
        </div>

        <button
          type="button"
          className={styles.btnSecondary}
          disabled={!checked || excluded === null}
          onClick={toggle}
        >
          {excluded
            ? en
              ? "Include again"
              : "恢复统计此浏览器"
            : en
              ? "Exclude browser"
              : "排除此浏览器"}
        </button>
      </div>

      <p className={styles.settingHint}>
        {en
          ? "Saving reloads this page and other open site tabs; reconnect Google afterward. Applies to this browser profile only; past visits cannot be removed."
          : "保存会刷新当前页面及其他已打开的本站标签页，之后需重新连接 Google。仅对当前浏览器配置生效，无法扣除历史访问。"}
      </p>

      {(error || (checked && excluded === null)) && (
        <p role="alert" className={styles.notice}>
          {en
            ? "The setting could not be saved or read. Allow site storage in your browser and reload; exclusion has not been confirmed."
            : "设置未能保存或读取。请允许浏览器保存本站数据后重新加载；目前无法确认已排除。"}
        </p>
      )}
    </div>
  );
}
