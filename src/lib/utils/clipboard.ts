export async function copyText(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch { /* 浏览器拒绝权限时尝试传统复制 */ }
  }
  const textarea = document.createElement('textarea');
  const focus = document.activeElement;
  textarea.value = text;
  textarea.style.cssText = 'position:fixed;left:-9999px;top:0';
  document.body.appendChild(textarea);
  try {
    textarea.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
    if (focus instanceof HTMLElement) focus.focus({ preventScroll: true });
  }
}
