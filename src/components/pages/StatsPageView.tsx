"use client";

import { useEffect, useState } from "react";
import {
  isStatsAuthenticated,
  matchesAuthorCredentials,
  signInAsAuthor,
  signOutOfStats,
} from "@/lib/auth/author";
import { defaultLocale, type Locale } from "@/i18n/locales";
import { getMessages } from "@/i18n/messages";
import type { PageTitleDirectory } from "@/lib/analytics/page-titles";
import { StatsDashboard } from "@/components/analytics/StatsDashboard";
import { BrowserExclusionControl } from "@/components/analytics/BrowserExclusionControl";
import styles from "@/components/analytics/StatsDashboard.module.css";

interface StatsPageViewProps {
  locale?: Locale;
  pageTitles?: PageTitleDirectory;
}

export function StatsPageView({ locale = defaultLocale, pageTitles = {} }: StatsPageViewProps) {
  const { stats } = getMessages(locale).pages;
  const en = locale === "en";
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isStatsAuthenticated()) setAuthenticated(true);
  }, []);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (matchesAuthorCredentials(username, password)) {
      // Signing in here also unlocks the article annotation tools on this
      // browser, so the author never has to unlock them separately.
      signInAsAuthor();
      setAuthenticated(true);
      setError("");
    } else {
      setError(stats.invalidCredentials);
    }
  }

  function handleLogout() {
    signOutOfStats();
    setAuthenticated(false);
    setUsername("");
    setPassword("");
  }

  return (
    <main className={styles.shell}>
      <div className={styles.inner}>
        <StatsDashboard
          locale={locale}
          pageTitles={pageTitles}
          settingsAnchorId="stats-settings"
        />

        <details id="stats-settings" className={styles.settingsDetails}>
          <summary className={styles.settingsSummary}>
            <span>
              {en
                ? "Settings · Browser exclusion, data methodology & author tools"
                : "设置 · 排除本机访问、统计口径说明与作者批注工具"}
            </span>
            <span>▾</span>
          </summary>

          <div className={styles.settingsBody}>
            <BrowserExclusionControl locale={locale} />

            <div className={styles.settingBlock}>
              <h3 className={styles.settingTitle}>{stats.coverageTitle}</h3>
              <p className={styles.settingDesc}>{stats.coverageDescription}</p>
              <p className={styles.settingHint}>{stats.dataNote}</p>
            </div>

            <div className={styles.settingBlock}>
              <h3 className={styles.settingTitle}>{stats.authorToolsTitle}</h3>
              <p className={styles.settingDesc}>{stats.authorToolsDescription}</p>

              {authenticated ? (
                <div className={styles.settingRow}>
                  <p className={styles.settingDesc}>{stats.authorToolsUnlocked}</p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={styles.btnSecondary}
                  >
                    {stats.signOut}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleLogin} className={styles.authForm}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="stats-username">{stats.username}</label>
                    <input
                      id="stats-username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="stats-password">{stats.password}</label>
                    <input
                      id="stats-password"
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <button type="submit" className={styles.btnSecondary}>
                    {stats.signIn}
                  </button>
                  {error && (
                    <p role="alert" className={styles.notice}>
                      {error}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </details>
      </div>
    </main>
  );
}
