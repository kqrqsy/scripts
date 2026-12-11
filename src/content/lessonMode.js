// 説明カードを動かすときの mode
// ・カードに mode があればそれ
// ・Script Include 付きのカードは include（GlideAjax のクエストなら ajax）
// ・BR / Script Include のクエストのふつうのカードは、サーバー側スクリプトとして動かす
export function lessonModeOf(card, quest) {
  if (card.mode) return card.mode;
  if (card.includeCode) return quest.mode === 'ajax' ? 'ajax' : 'include';
  if (quest.mode === 'br' || quest.mode === 'include') return 'server';
  return quest.mode || 'js';
}
