"use client";

import { useEffect, useState } from "react";
import { FiShield } from "react-icons/fi";
import { analyticsConfig } from "@/config/analytics";
import type { Locale } from "@/i18n/locales";
import {
  ANALYTICS_EXCLUSION_KEY,
  exclusionAfterReport,
  readBrowserExclusion,
  saveBrowserExclusion,
  type BrowserExclusion,
} from "@/lib/analytics/browser-exclusion";
import styles from "./StatsDashboard.module.css";

const copy = {
  zh: {
    checking: "正在检查浏览器设置…",
    excluded: "已排除此浏览器的全站访问",
    unset: "统计页不计入访问，读取报表后自动排除此浏览器",
    included: "已手动恢复统计，统计页仍不计入",
    unavailable: "统计页不计入访问，无法确认本浏览器的全站排除设置",
    include: "恢复统计此浏览器",
    exclude: "排除此浏览器",
    settings: "管理",
    preview: "本地预览不采集，正式网站需单独设置。",
    hint: "排除仅对当前浏览器之后的访问生效。换设备、换浏览器或清除网站数据后，请重新连接报表或手动排除。手动恢复后，连接报表不会再次自动排除。",
    error: "无法保存或读取排除设置，请允许本站使用浏览器存储后重试。",
  },
  en: {
    checking: "Checking browser preferences…",
    excluded: "This browser is excluded sitewide",
    unset: "Stats pages are excluded. Reading a report excludes this browser sitewide.",
    included: "Counting visits again, except on stats pages",
    unavailable: "Stats pages are excluded. Sitewide exclusion could not be confirmed.",
    include: "Include again",
    exclude: "Exclude browser",
    settings: "Manage",
    preview: "Previews do not collect visits. Set this preference separately on the live site.",
    hint: "This applies only to future visits in this browser profile. Connect or exclude again on each device and after clearing site data. If you opt back in, reading reports will respect that choice.",
    error: "Could not save or read the setting. Allow site storage in this browser and try again.",
  },
};

export function BrowserExclusionControl({ locale, reportRead }: { locale: Locale; reportRead: boolean }) {
  const text = copy[locale];
  const [preference, setPreference] = useState<BrowserExclusion | "checking">("checking");
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    setPreview(window.location.hostname !== analyticsConfig.hostname);
    setPreference(reportRead ? exclusionAfterReport() : readBrowserExclusion());
    const sync = () => setPreference(readBrowserExclusion());
    const onStorage = (event: StorageEvent) => {
      if (event.key === ANALYTICS_EXCLUSION_KEY || event.key === null) sync();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", sync);
    };
  }, [reportRead]);

  const excluded = preference === "excluded";

  function toggle() {
    const saved = saveBrowserExclusion(!excluded);
    setPreference(saved ? readBrowserExclusion() : "unavailable");
  }

  return (
    <div className={styles.exclusion}>
      <details>
        <summary>
          <FiShield size={15} aria-hidden="true" />
          <span role="status" data-excluded={excluded}>{text[preference]}</span>
          <span className={styles.manage}>{text.settings}</span>
        </summary>
        <div className={styles.settingRow}>
          <p className={styles.settingHint}>{text.hint}</p>
          <button type="button" className={styles.btnSecondary} disabled={preference === "checking"} onClick={toggle}>
            {excluded ? text.include : text.exclude}
          </button>
        </div>
      </details>
      {preference === "unavailable" && <p role="alert" className={styles.notice}>{text.error}</p>}
      {preview && <span className={styles.preview}>{text.preview}</span>}
    </div>
  );
}
