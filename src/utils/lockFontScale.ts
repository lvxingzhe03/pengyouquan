/**
 * Locks rendered font sizes against mobile OS / WeChat / Android WebView text scaling
 * (e.g., system "大字体 / 老年模式" or WeChat "字体大小" settings).
 *
 * Strategy:
 * 1. Enforce `-webkit-text-size-adjust: 100% !important` and `text-size-adjust: 100% !important`
 *    on `<html>` and `<body>` (overrides WeChat iOS injected body rules and Chrome font boosting).
 * 2. Call WeChat JSBridge `setFontSizeCallback` with `fontSize: 0` when running inside WeChat.
 * 3. Probe the actual computed font size of an isolated `100px` element. When Android WebView
 *    `setTextZoom` inflates CSS `px` font sizes (ratio !== 1), set `--fs-scale` to `1 / ratio`
 *    and wrap stylesheet `font-size: Xpx` rules into `calc(Xpx * var(--fs-scale, 1))` so every
 *    text element stays at its exact designed pixel size.
 */

const PROBE_BASE_PX = 100;
const PX_FONT_SIZE_RE = /^([0-9]*\.?[0-9]+)px$/i;
const FS_VAR_NAME = '--fs-scale';

function enforceTextSizeAdjust(): void {
  const targets = [document.documentElement, document.body];
  for (const el of targets) {
    if (!el) continue;
    el.style.setProperty('-webkit-text-size-adjust', '100%', 'important');
    el.style.setProperty('-moz-text-size-adjust', '100%', 'important');
    el.style.setProperty('-ms-text-size-adjust', '100%', 'important');
    el.style.setProperty('text-size-adjust', '100%', 'important');
  }
}

function measureWebViewFontScale(): number {
  const parent = document.body || document.documentElement;
  if (!parent) return 1;

  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  probe.textContent = '测';
  probe.style.cssText = [
    'position:fixed',
    'left:-9999px',
    'top:-9999px',
    'visibility:hidden',
    'pointer-events:none',
    'margin:0',
    'padding:0',
    'border:0',
    `font-size:${PROBE_BASE_PX}px !important`,
    'line-height:1 !important',
    '-webkit-text-size-adjust:100% !important',
    'text-size-adjust:100% !important',
  ].join(';');

  parent.appendChild(probe);
  const computed = window.getComputedStyle(probe).fontSize;
  parent.removeChild(probe);

  const measured = parseFloat(computed);
  if (!Number.isFinite(measured) || measured <= 0) return 1;

  const ratio = measured / PROBE_BASE_PX;
  return Math.min(Math.max(ratio, 0.5), 3);
}

function rewriteRuleList(rules: CSSRuleList): void {
  for (let i = 0; i < rules.length; i += 1) {
    const rule = rules[i];
    if (rule instanceof CSSStyleRule) {
      const style = rule.style;
      const rawValue = style.getPropertyValue('font-size').trim();
      if (!rawValue || rawValue.includes(`var(${FS_VAR_NAME}`)) continue;

      const match = PX_FONT_SIZE_RE.exec(rawValue);
      if (!match) continue;

      const px = parseFloat(match[1]);
      if (!Number.isFinite(px) || px <= 0) continue;

      const priority = style.getPropertyPriority('font-size');
      style.setProperty('font-size', `calc(${px}px * var(${FS_VAR_NAME}, 1))`, priority);
    } else if ('cssRules' in rule) {
      const group = rule as CSSGroupingRule;
      if (group.cssRules) {
        rewriteRuleList(group.cssRules);
      }
    }
  }
}

function compensateStylesheets(): void {
  const sheets = document.styleSheets;
  for (let i = 0; i < sheets.length; i += 1) {
    const sheet = sheets[i];
    try {
      const rules = sheet.cssRules;
      if (rules) {
        rewriteRuleList(rules);
      }
    } catch {
      // Ignore cross-origin stylesheets that block cssRules access
    }
  }
}

function applyFontScaleCompensation(): void {
  enforceTextSizeAdjust();
  const ratio = measureWebViewFontScale();

  if (Math.abs(ratio - 1) <= 0.02) {
    document.documentElement.style.setProperty(FS_VAR_NAME, '1');
    return;
  }

  const counterScale = (1 / ratio).toFixed(4);
  document.documentElement.style.setProperty(FS_VAR_NAME, counterScale);
  compensateStylesheets();
}

function lockWeChatFontSize(): void {
  const win = window as unknown as {
    WeixinJSBridge?: {
      invoke?: (name: string, args: Record<string, unknown>) => void;
      on?: (name: string, cb: () => void) => void;
    };
  };
  const bridge = win.WeixinJSBridge;
  if (!bridge) return;

  try {
    bridge.invoke?.('setFontSizeCallback', { fontSize: 0 });
    bridge.on?.('menu:setfont', () => {
      bridge.invoke?.('setFontSizeCallback', { fontSize: 0 });
      window.setTimeout(applyFontScaleCompensation, 50);
    });
  } catch {
    // Ignore outside WeChat WebView
  }
}

let initialized = false;

export function initFontScaleLock(): void {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  initialized = true;

  applyFontScaleCompensation();
  window.requestAnimationFrame(applyFontScaleCompensation);
  window.addEventListener('load', applyFontScaleCompensation, { once: true });
  window.addEventListener('resize', applyFontScaleCompensation, { passive: true });
  window.addEventListener('orientationchange', () => {
    window.setTimeout(applyFontScaleCompensation, 120);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      applyFontScaleCompensation();
    }
  });

  if (
    typeof (window as unknown as { WeixinJSBridge?: unknown }).WeixinJSBridge === 'object'
  ) {
    lockWeChatFontSize();
  } else {
    document.addEventListener(
      'WeixinJSBridgeReady',
      () => {
        lockWeChatFontSize();
        window.setTimeout(applyFontScaleCompensation, 60);
      },
      false
    );
  }
}
