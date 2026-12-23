/**
 * 入力イベントを監視し、値が変わったらコールバックを呼ぶ。
 * フォームの reset 時は値がリセットされた後に評価する。
 */
export function setupEventListener(
  formElement: HTMLElement,
  callback: () => void
): () => void {
  const handler = () => {
    callback();
  };

  let resetTimer: ReturnType<typeof setTimeout> | null = null;
  const resetHandler = () => {
    // reset イベントは値が戻る前に発火するため、次のタスクで評価する
    if (resetTimer) clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      resetTimer = null;
      callback();
    }, 0);
  };

  formElement.addEventListener('input', handler);
  formElement.addEventListener('change', handler);
  formElement.addEventListener('reset', resetHandler);

  return () => {
    formElement.removeEventListener('input', handler);
    formElement.removeEventListener('change', handler);
    formElement.removeEventListener('reset', resetHandler);
    if (resetTimer) clearTimeout(resetTimer);
  };
}

/**
 * DOM の変化（要素の追加/削除、ルール属性の変更）を監視する。
 * 同一タスク内の複数の変化はまとめて1回のコールバックにする。
 */
export function setupMutationObserver(
  formElement: HTMLElement,
  callback: () => void,
  attributeFilter: string[] = []
): MutationObserver {
  let scheduled = false;

  const observer = new MutationObserver((mutations) => {
    const shouldUpdate = mutations.some(mutation =>
      mutation.type === 'attributes' ||
      (mutation.type === 'childList' && (mutation.addedNodes.length > 0 || mutation.removedNodes.length > 0))
    );

    if (shouldUpdate && !scheduled) {
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        callback();
      });
    }
  });

  observer.observe(formElement, {
    childList: true,
    subtree: true,
    ...(attributeFilter.length > 0 ? { attributes: true, attributeFilter } : {})
  });

  return observer;
}
